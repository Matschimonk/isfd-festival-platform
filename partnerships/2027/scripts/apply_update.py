#!/usr/bin/env python3
"""Apply a scoped editorial document update with optimistic locking and a private audit."""
import argparse, copy, datetime, hashlib, json, os, re, shutil, tempfile
from pathlib import Path
from build import registry,load

def apply(path,update):
    base=path.resolve().parent; config=load(path); patch=load(update)
    if patch['sourceVersion']!=config['version']:raise ValueError('Stale source version')
    if not re.fullmatch(r'\d+\.\d+\.\d+',patch['newVersion']) or patch['newVersion']==config['version']:raise ValueError('Choose a new semantic version')
    allowed={config['festival'],config['sources'],*config['partners'],'locales/peugeot-it.json'}
    replacements={};before={}
    for edit in patch['documents']:
        name=edit['file']
        if name not in allowed or name in replacements:raise ValueError('Document outside the editorial update scope')
        target=base/name
        if target.is_symlink() or base not in target.resolve().parents:raise ValueError('Symlink or escaped source')
        raw=target.read_bytes()
        if hashlib.sha256(raw).hexdigest()!=edit['expectedSha256']:raise ValueError('Stale document digest: '+name)
        existing=json.loads(raw);incoming=edit['content']
        if name in config['partners']:
            if incoming['id']!=existing['id'] or incoming['status']!=existing['status']:raise ValueError('Editorial updates cannot change identity or approval status')
        before[name]=raw;replacements[name]=json.dumps(incoming,ensure_ascii=False,indent=2).encode()+b'\n'
    config['version']=patch['newVersion']
    now=datetime.datetime.now(datetime.timezone.utc).isoformat()
    config['history'].append({'version':patch['newVersion'],'date':now,'event':patch['summary'],'status':'draft'})
    replacements[path.name]=json.dumps(config,ensure_ascii=False,indent=2).encode()+b'\n';before[path.name]=path.read_bytes()
    # Validate a complete staged registry before any canonical write.
    with tempfile.TemporaryDirectory(prefix='isfd-editorial-') as tmp:
        stage=Path(tmp)
        for src in base.rglob('*.json'):
            if 'updates' in src.relative_to(base).parts or src.name=='media-cache.json':continue
            dest=stage/src.relative_to(base);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,dest)
        for name,raw in replacements.items():(stage/name).write_bytes(raw)
        registry(stage/path.name)
    audit=base/'updates'/('v'+patch['newVersion']);audit.mkdir(parents=True,exist_ok=False)
    for name,raw in before.items():
        dest=audit/'before'/name;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(raw)
    (audit/'request.json').write_bytes(update.read_bytes())
    changed=[]
    try:
        for name,raw in replacements.items():
            target=base/name;temp=target.with_name(target.name+'.pending');temp.write_bytes(raw);os.replace(temp,target);changed.append(name)
    except Exception:
        for name in changed:(base/name).write_bytes(before[name])
        raise
    (audit/'result.json').write_text(json.dumps({'appliedAt':now,'version':patch['newVersion'],'files':changed},indent=2)+'\n')
    print('Applied editorial update',patch['newVersion'],'to',len(changed),'documents. Rebuild only the Studio; public V8 is unaffected.')

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--data',required=True,type=Path);p.add_argument('--update',required=True,type=Path);a=p.parse_args();apply(a.data,a.update)
