#!/usr/bin/env python3
"""Inventory originals without mutation; create private review derivatives and crop evidence."""
import argparse, hashlib, json, posixpath, re, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from PIL import Image, ImageOps

def sha(path):
    h=hashlib.sha256()
    with path.open('rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''): h.update(b)
    return h.hexdigest()

def run(root, private):
    media_dir=private/'media';media_dir.mkdir(exist_ok=True)
    cache_path=private/'media-cache.json'
    cache=json.loads(cache_path.read_text()) if cache_path.exists() else {}
    records={}; by_path={}
    files=sorted(p for p in root.rglob('*') if p.is_file() and not p.name.startswith('.') and p.suffix.lower() not in ['.zip'])
    files+=sorted(p for p in (private/'extracted').rglob('*') if p.is_file())
    for i,p in enumerate(files):
        key=str(p); stat=p.stat();signature=[stat.st_size,stat.st_mtime_ns]
        digest=cache[key]['sha256'] if key in cache and cache[key]['signature']==signature else sha(p)
        cache[key]={'signature':signature,'sha256':digest}
        asset_id='ISFD-'+digest[:16];by_path[key]=asset_id
        if asset_id in records:
            records[asset_id]['sourceAliases'].append(key);continue
        extracted=private/'extracted' in p.parents
        category='presentation-extract' if extracted else p.relative_to(root).parts[0]
        kind='documentary' if 'FESTIVAL-PHOTOS' in category else ('film-material' if 'FILM-POSTERS' in category else 'reference-unclassified')
        credit='Andrea Briscoli' if 'andreabriscoli' in key.lower() else None
        credit_status='source-directory attribution; confirm per file' if credit else 'unknown'
        r=dict(id=asset_id,originalFilename=p.name,originalSourcePath=key,sourceAliases=[],sourceUrl=None,sha256=digest,bytes=stat.st_size,category=category,mediaKind=kind,credit=credit,creditStatus=credit_status,rightsStatus='external-reuse-unverified',rightsEvidence='V8 attestation is scoped to the festival hostname; no broader clearance inferred',originalDimensions=None,availableDerivatives=[],suggestedUsage='Private reference; external use requires rights and credit review',partnerRelevance=[],crop={'mode':'original-preserved','focalPoint':None,'note':'No focal point inferred'},presentationCrops=[],selected=False)
        if p.suffix.lower() in ['.jpg','.jpeg','.png','.webp','.tif','.tiff']:
            try:
                with Image.open(p) as im:
                    r['originalDimensions']=list(im.size)
                    exif=im.getexif()
                    evidence=[str(exif.get(k,'')) for k in [315,33432] if exif.get(k)]
                    if evidence:r['credit']=' / '.join(evidence);r['creditStatus']='embedded metadata; confirm usage'
                    dest=media_dir/(asset_id+'-320.webp')
                    if not dest.exists():
                        im.draft('RGB',(320,240));im=ImageOps.exif_transpose(im);im.thumbnail((320,240));im.convert('RGB').save(dest,'WEBP',quality=65)
                    r['availableDerivatives'].append('media/'+dest.name)
            except Exception as e:r['inspectionError']=type(e).__name__
        records[asset_id]=r
        if i%50==0:print('Inventoried',i,'of',len(files),flush=True);cache_path.write_text(json.dumps(cache))
    ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
    for lang in ['EN','IT']:
        archive=private/'originals'/f'ISFD_2027_Keep_Rolling_V5_{lang}.pptx'
        with zipfile.ZipFile(archive) as z:
            for name in z.namelist():
                if not re.match(r'ppt/slides/slide\d+.xml$',name):continue
                relname=posixpath.dirname(name)+'/_rels/'+posixpath.basename(name)+'.rels'
                rels={r.attrib['Id']:r.attrib['Target'] for r in ET.fromstring(z.read(relname))} if relname in z.namelist() else {}
                for pic in ET.fromstring(z.read(name)).findall('.//p:pic',ns):
                    blip=pic.find('.//a:blip',ns)
                    if blip is None:continue
                    rid=blip.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed');target=rels.get(rid,'')
                    original=private/'extracted'/lang/posixpath.basename(target)
                    if str(original) not in by_path:continue
                    r=records[by_path[str(original)]];rect=pic.find('.//a:srcRect',ns)
                    r['presentationCrops'].append(dict(deck=archive.name,slide=posixpath.basename(name),cropPercent={k:int(v)/1000 for k,v in (rect.attrib.items() if rect is not None else [])},source='OOXML a:srcRect',originalBehindExtract='unlocated unless exact SHA match exists in sourceAliases'))
    selection={
      'audience':('8Y2A9037.jpg','2026 audience · festival archive','festival'),
      'screen':('8Y2A7884.jpg','2026 screening · festival archive','festival'),
      'conversation':('8Y2A9638.jpg','2026 filmmaker conversation · festival archive','festival'),
      'portrait':('_BRI2920.jpg','2026 filmmaker encounter · festival archive','festival'),
      'foyer':('8Y2A0145.jpg','2026 foyer gathering · hospitality context','hospitality'),
      'street':('8Y2A7776a.jpg','Independent cinema in Berlin · 2026 archive','festival'),
      'hospitality':('8Y2A0274.jpg','2026 social gathering · not a verified cannoli photograph','hospitality'),
      'sponsor-backdrop':('8Y2A1502.jpg','2026 sponsor backdrop · no INSURGENCE identification verified','festival'),
      'insurgence-logo':('Insurgence Logo temporaneo.png','Recovered temporary INSURGENCE logo · obtain current approved artwork','insurgence'),
      'peugeot3008':('image10.png','Peugeot 3008 reference extracted unchanged from V5 EN; upstream original and usage rights unverified','peugeot')
    }
    selected={}
    for alias,(name,caption,relevance) in selection.items():
        candidates=[r for r in records.values() if r['originalFilename']==name and r['mediaKind']!='presentation-extract']
        if not candidates:raise ValueError('Selected original missing: '+name)
        r=candidates[0];r['selected']=True;r['partnerRelevance'].append(relevance);r['caption']=caption
        if alias=='peugeot3008':r['mediaKind']='external-partner-reference'
        dest=media_dir/(r['id']+'-1600.webp')
        if not dest.exists():
            with Image.open(r['originalSourcePath']) as im:
                im.draft('RGB',(1600,1200));im=ImageOps.exif_transpose(im);im.thumbnail((1600,1200));im.convert('RGB').save(dest,'WEBP',quality=82)
        r['availableDerivatives'].append('media/'+dest.name)
        r['reviewImage']='media/'+dest.name
        selected[alias]=r['id']
    cache_path.write_text(json.dumps(cache))
    (private/'media.json').write_text(json.dumps(dict(schemaVersion=1,selected=selected,assets=list(records.values())),ensure_ascii=False,indent=2)+'\n')
    print('Recovered',len(records),'unique originals;',len(files)-len(records),'duplicate paths;',len(selected),'selected assets')

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--source-root',type=Path,required=True);p.add_argument('--private-dir',type=Path,required=True);a=p.parse_args();run(a.source_root.resolve(),a.private_dir.resolve())
