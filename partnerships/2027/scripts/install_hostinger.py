#!/usr/bin/env python3
"""Scoped Hostinger installer. Run over pinned SSH; all writes stay in workspace domain."""
import hashlib,json,os,re,shutil,subprocess,sys,tarfile,tempfile
from pathlib import Path

HOME=Path('/home/u477399898')
DOMAIN=HOME/'domains/workspace.rawdrivers.org'
PUBLIC=DOMAIN/'public_html'
FESTIVAL=HOME/'domains/italyshortfilmdays2027.rawdrivers.org'
V84='ISFD-V84-20261201-b0ee3207b6ff'
HOME_SHA='e1a6ac2847353ce90134d67e710d5d27b47440069abc502fa0e6503d35f79457'
PACKAGE_SHA='04cdf4d04d6d7c2c19c984641b24b76b251278baa5f6ad41fc3f0cb4b91b4a44'
def sha(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
    return h.hexdigest()
def no_links(p):
    for part in [p,*p.parents]:
        if part.is_symlink():raise RuntimeError('Symlink in destination')
def inventory(root):
    result={}
    for p in root.rglob('*'):
        if p.is_symlink():raise RuntimeError('Symlink in scoped backup')
        if p.is_file():result[str(p.relative_to(root))]=sha(p)
    return result
def extract(tar,dest):
    for m in tar.getmembers():
        name=Path(m.name)
        if name.is_absolute() or '..' in name.parts or not(m.isfile() or m.isdir()):raise RuntimeError('Unsafe archive member')
    tar.extractall(dest)
def verify_v84():
    package=FESTIVAL/('.'+V84.lower())/'candidate.tar.gz'
    assert sha(package)==PACKAGE_SHA,'V8.4 package changed'
    assert sha(FESTIVAL/'public_html/index.html')==HOME_SHA,'V8.4 homepage changed'
    manifest=json.loads((package.parent/'release-manifest.json').read_text())
    assert len(manifest['files'])==448
    for name,row in manifest['files'].items():assert sha(FESTIVAL/'public_html'/name)==row['sha256'],'V8.4 file mismatch '+name
    return len(manifest['files'])

def test_gateway(gateway,stage):
    # Isolated fixture sessions never become real workspace owner sessions.
    with tempfile.TemporaryDirectory(prefix='gateway-fixture-',dir=stage) as tmp:
        root=Path(tmp);public=root/'domain/public_html';target=public/'isfd/2027/partnerships';target.mkdir(parents=True)
        shutil.copy2(gateway/'index.php',target/'index.php')
        store=public.parent/'isfd-partnership-studio';payload=store/'releases/ISFD-STUDIO-TEST';payload.mkdir(parents=True)
        (payload/'studio.html').write_text('fixture-payload')
        (payload/'source.json').write_text('{"fixture":true}')
        (store/'current.json').write_text('{"release":"ISFD-STUDIO-TEST"}')
        (payload/'manifest.json').write_text(json.dumps({'files':{p.name:{'bytes':p.stat().st_size} for p in payload.iterdir()}}))
        sessions=root/'sessions';sessions.mkdir()
        harness=r'''session_save_path($argv[1]);session_id('fixture'.bin2hex(random_bytes(12)));session_start();$_SESSION=['owner'=>$argv[3]==='owner','last'=>time()-($argv[3]==='expired'?28801:0)];session_write_close();$_SERVER['HTTPS']='on';$_SERVER['HTTP_HOST']=$argv[4];$_SERVER['REQUEST_METHOD']=$argv[5];if($argv[6]!=='default')$_GET['file']=$argv[6];register_shutdown_function(function(){fwrite(STDERR,'STATUS:'.(http_response_code()?:200));});require $argv[2];'''
        cases=[('owner','workspace.rawdrivers.org','GET','default',200,'fixture-payload'),('guest','workspace.rawdrivers.org','GET','source.json',401,'Sign in'),('expired','workspace.rawdrivers.org','GET','default',401,'Sign in'),('owner','other.example','GET','default',421,'Unknown host'),('owner','workspace.rawdrivers.org','GET','../../config.php',404,'File not found'),('owner','workspace.rawdrivers.org','POST','default',405,''),('owner','workspace.rawdrivers.org','HEAD','default',200,''),('owner','workspace.rawdrivers.org','GET','source.json',200,'{"fixture":true}')]
        for owner,host,method,file,code,content in cases:
            result=subprocess.run(['php','-r',harness,str(sessions),str(target/'index.php'),owner,host,method,file],capture_output=True,text=True,check=True)
            assert 'STATUS:'+str(code) in result.stderr,(method,file,result.stderr)
            if content:assert content in result.stdout
            elif method=='HEAD':assert result.stdout==''
        return len(cases)

def install(release_id,package_sha,source_commit):
    assert re.fullmatch(r'ISFD-STUDIO-[A-Za-z0-9-]+',release_id)
    assert re.fullmatch(r'[a-f0-9]{64}',package_sha)
    assert re.fullmatch(r'[a-f0-9]{40}',source_commit)
    no_links(PUBLIC);assert PUBLIC.resolve()==PUBLIC
    assert (PUBLIC/'index.php').is_file() and (PUBLIC/'config.php').is_file()
    verified=verify_v84()
    existing=inventory(PUBLIC)
    store=DOMAIN/'isfd-partnership-studio';no_links(store);store.mkdir(mode=0o700,exist_ok=True)
    stage=DOMAIN/('.stage-'+release_id);no_links(stage)
    package=stage/'package.tar.gz';assert sha(package)==package_sha
    extracted=stage/'extracted';assert not extracted.exists();extracted.mkdir(mode=0o700)
    with tarfile.open(package,'r:gz') as tar:
        for m in tar.getmembers():assert m.name.split('/')[0] in ['payload','gateway']
        extract(tar,extracted)
    payload=extracted/'payload';manifest=json.loads((payload/'manifest.json').read_text())
    meta=json.loads((payload/'release.json').read_text());assert meta['sourceCommit']==source_commit and meta['release']==release_id
    expected=manifest['files'];actual=inventory(payload)
    assert set(actual)==set(expected)|{'manifest.json'}
    for name,row in expected.items():assert actual[name]==row['sha256'] and (payload/name).stat().st_size==row['bytes']
    gateway=extracted/'gateway';assert set(inventory(gateway))=={'index.php','.htaccess'}
    subprocess.run(['php','-l',str(gateway/'index.php')],check=True)
    gateway_tests=test_gateway(gateway,stage)
    backups=store/'backups';backups.mkdir(mode=0o700,exist_ok=True);backup=backups/release_id;backup.mkdir(mode=0o700)
    archive=backup/'workspace-public-before.tar.gz'
    with tarfile.open(archive,'w:gz') as tar:tar.add(PUBLIC,arcname='public_html')
    # Actual restore rehearsal with a byte-for-byte comparison, not only archive listing.
    rehearsal=backup/'restoration-rehearsal';rehearsal.mkdir(mode=0o700)
    with tarfile.open(archive,'r:gz') as tar:extract(tar,rehearsal)
    assert inventory(rehearsal/'public_html')==existing,'Backup restore mismatch'
    (backup/'workspace-files-before.json').write_text(json.dumps(existing,indent=2))
    if (store/'current.json').exists():shutil.copy2(store/'current.json',backup/'previous-pointer.json')
    releases=store/'releases';releases.mkdir(mode=0o700,exist_ok=True)
    dest=releases/release_id;assert not dest.exists();os.rename(payload,dest)
    target=PUBLIC/'isfd/2027/partnerships';no_links(target)
    target.mkdir(parents=True,exist_ok=True)
    previous=inventory(target)
    assert set(previous)<= {'index.php','.htaccess'},'Unrecognised files at target'
    staged=[]
    try:
        for name in ['index.php','.htaccess']:
            new=target/(name+'.pending');shutil.copy2(gateway/name,new);os.chmod(new,0o644);os.replace(new,target/name);staged.append(name)
        pointer=store/'current.pending.json';pointer.write_text(json.dumps({'release':release_id,'sourceCommit':source_commit,'packageSha256':package_sha},indent=2)+'\n');os.chmod(pointer,0o600);os.replace(pointer,store/'current.json')
        for name,row in expected.items():assert sha(dest/name)==row['sha256']
        after=inventory(PUBLIC)
        assert {k:v for k,v in after.items() if not k.startswith('isfd/2027/partnerships/')}=={k:v for k,v in existing.items() if not k.startswith('isfd/2027/partnerships/')},'Workspace parent files changed'
        assert verify_v84()==verified
    except Exception:
        for name in staged:
            restored=rehearsal/'public_html/isfd/2027/partnerships'/name
            if restored.exists():shutil.copy2(restored,target/name)
            else:(target/name).unlink(missing_ok=True)
        if (backup/'previous-pointer.json').exists():shutil.copy2(backup/'previous-pointer.json',store/'current.json')
        else:(store/'current.json').unlink(missing_ok=True)
        raise
    result={'release':release_id,'sourceCommit':source_commit,'packageSha256':package_sha,'privateArchive':str(package),'backup':str(archive),'backupSha256':sha(archive),'restorationRehearsal':'passed','gatewayFixtureTestsPassed':gateway_tests,'payloadFilesVerified':len(expected),'festivalFilesUnchanged':verified,'workspaceParentFilesUnchanged':True,'publicGateway':str(target),'privatePayload':str(dest),'access':'existing workspace owner session required'}
    (backup/'install-result.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))

if __name__=='__main__':install(*sys.argv[1:])
