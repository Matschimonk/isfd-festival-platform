#!/usr/bin/env python3
"""Finalize an inspected private release. Does not publish or change public V8."""
import argparse, hashlib, json, shutil, subprocess, tarfile, zipfile
from pathlib import Path
from build import make_manifest,load,registry

def finalize(data_path,out,release_id):
    base,data=registry(data_path);root=Path(__file__).resolve().parents[1]
    sha=subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip()
    originals={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (base/'originals').iterdir() if p.is_file()}
    meta={'release':release_id,'version':data['version'],'sourceCommit':sha,'origin':'https://workspace.rawdrivers.org/isfd/2027/partnerships/','classification':'owner-private creative review','originals':originals,'publicFestivalRelease':'ISFD-V84-20261201-b0ee3207b6ff','publicFestivalChanged':False,'nativeInDesignValidated':False,'partnerExternalReleaseApproved':False}
    (out/'release.json').write_text(json.dumps(meta,indent=2)+'\n')
    (out/'designer/release.json').write_text(json.dumps(meta,indent=2)+'\n')
    references=out/'designer/references';references.mkdir(exist_ok=True)
    for pdf in (out/'exports').glob('*.pdf'):shutil.copy2(pdf,references/pdf.name)
    assert len(list(references.glob('*.pdf')))==8,'Missing slide reference PDFs'
    with zipfile.ZipFile(out/'designer-handoff.zip','w',zipfile.ZIP_DEFLATED) as z:
        for p in sorted((out/'designer').rglob('*')):
            if p.is_file():
                assert p.suffix.lower() not in ['.otf','.ttf','.woff','.woff2'],'Font binary in designer package'
                z.write(p,'ISFD-2027-Designer-Handoff/'+str(p.relative_to(out/'designer')))
    with zipfile.ZipFile(out/'canonical-source.zip','w',zipfile.ZIP_DEFLATED) as z:
        for p in sorted((out/'source').rglob('*')):
            if p.is_file():z.write(p,'source/'+str(p.relative_to(out/'source')))
        z.write(out/'release.json','release.json')
    manifest=make_manifest(out,data['version'])
    package=out.parent/(release_id+'.tar.gz')
    with tarfile.open(package,'w:gz') as tar:
        tar.add(out,arcname='payload')
        tar.add(root/'hosting/index.php',arcname='gateway/index.php')
        tar.add(root/'hosting/.htaccess',arcname='gateway/.htaccess')
    digest=hashlib.sha256(package.read_bytes()).hexdigest()
    package.with_suffix('.gz.sha256').write_text(digest+'  '+package.name+'\n')
    print(json.dumps({'release':release_id,'sourceCommit':sha,'package':str(package.resolve()),'sha256':digest,'manifestFiles':len(manifest['files']),'standaloneSha256':hashlib.sha256((out/'ISFD_2027_Partnership_Studio_V02.html').read_bytes()).hexdigest()},indent=2))

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--data',required=True,type=Path);p.add_argument('--output',required=True,type=Path);p.add_argument('--release',required=True);a=p.parse_args();finalize(a.data,a.output.resolve(),a.release)
