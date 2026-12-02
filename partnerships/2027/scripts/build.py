#!/usr/bin/env python3
"""Build both private review formats from one canonical registry. No Vite invocation."""
import argparse, base64, copy, csv, hashlib, io, json, shutil
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
LAYOUTS={'cover','full-bleed','statement','split','sequence','festival-facts','programme','partnership','activation','commercial','closing'}
SECTION_IDS=['profile','history','opportunity','concept','narrative','alternatives','pitch','activations','contribution','operations','moodboard','assets','copy','notes','handoff','sources','approval','versions']

def load(path): return json.loads(path.read_text())
def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def safe_json(data): return json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')

def registry(path):
    base=path.resolve().parent; config=load(path)
    data={**config,'festival':load(base/config['festival']),'sources':load(base/config['sources']),'media':load(base/config['media']),'partners':[load(base/p) for p in config['partners']]}
    source_ids={s['id'] for s in data['sources']}
    common={s['id']:s for s in data['festival']['slides']}
    selected=data['media']['selected'];assets={a['id']:a for a in data['media']['assets']}
    assert len(data['partners'])==7
    assert len(assets)==len(data['media']['assets'])
    for p in data['partners']:
        assert [s['id'] for s in p['sections']]==SECTION_IDS, p['id']
        assert all(s in source_ids for s in p['sources'])
        slides=[]
        for s in p['deck']:
            if s.get('partnerCover'):
                s=dict(id='cover',title=p['concept'],body=p['subtitle'],layout='cover',image=p['image'],status='proposal',sources=p['sources'])
            elif 'festivalSlide' in s:s=copy.deepcopy(common[s['festivalSlide']])
            else:s=copy.deepcopy(s)
            assert s['layout'] in LAYOUTS
            assert s['title'] and not s['title'].endswith('.')
            assert all(i in source_ids for i in s['sources'])
            if s.get('image'): assert s['image'] in selected
            if s.get('image'):
                a=assets[selected[s['image']]]
                s['imageCaption']='V5 partner reference · rights pending' if a['mediaKind']=='external-partner-reference' else '2026 festival archive · context reference'
            s['partnerId']=p['id'];s['language']='en'
            slides.append(s)
        assert 10<=len(slides)<=12
        p['resolvedDeck']=slides
        if p['id']=='peugeot':
            locale=load(base/'locales/peugeot-it.json')
            assert len(locale['slides'])==len(slides)
            p['italianDeck']=[dict(copy.deepcopy(s),**t,language='it') for s,t in zip(slides,locale['slides'])]
    data['imageLookup']={alias:assets[id]['reviewImage'] for alias,id in selected.items()}
    return base,data

def external_data(data,p,lang='en'):
    """Explicit allowlist. Internal notes, history and commercial alternatives cannot leak."""
    slides=p.get('italianDeck') if lang=='it' else p['resolvedDeck']
    return dict(schemaVersion=1,version=data['version'],title=p['concept'],name=p['name'],id=p['id'],accent=p['accent'],language=lang,classification='Proposed presentation · review only · rights clearance pending',slides=[{k:s[k] for k in ['id','title','body','layout','image','imageCaption','status','language'] if k in s} for s in slides],imageLookup=data['imageLookup'])

def embed_images(obj,base,online):
    out=copy.deepcopy(obj)
    def uri(path):
        return '?file='+__import__('urllib.parse',fromlist=['quote']).quote(path,safe='') if online else 'data:image/webp;base64,'+base64.b64encode((base/path).read_bytes()).decode()
    if 'media' in out:
        for a in out['media']['assets']:
            a['thumbnail']=uri(a['availableDerivatives'][0]) if a['availableDerivatives'] else None
    out['imageLookup']={k:uri(v) for k,v in out['imageLookup'].items()}
    return out

def html(data,base,online=False,deck=False):
    css=(ROOT/'web/studio.css').read_text();js=(ROOT/'web/deck.js' if deck else ROOT/'web/studio.js').read_text()
    fonts=''
    for family,filename in [('ISFD Display','display.woff2'),('ISFD Sans','sans.woff2')]:
        path=base/'fonts'/filename
        if path.exists():
            src='?file=fonts%2F'+filename if online else 'data:font/woff2;base64,'+base64.b64encode(path.read_bytes()).decode()
            fonts+=f'@font-face{{font-family:"{family}";src:url("{src}") format("woff2");font-display:swap}}'
    content=embed_images(data,base,online)
    content['online']=online
    content['fontLicences']={p.name:p.read_text() for p in (base/'fonts').glob('*LICENSE.txt')}
    title='ISFD '+str(data.get('version',''))+' · '+data.get('title','Partnership Studio')
    return '<!doctype html><html lang="'+data.get('language','en')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+__import__('html').escape(title)+'</title><style>'+fonts+css+'</style></head><body><div id="app"></div><noscript>Enable JavaScript to navigate this offline review. Editable copy and visual PDFs are available in the private handoff package.</noscript><script id="registry" type="application/json">'+safe_json(content)+'</script><script>'+js+'</script></body></html>'

def build(path,out):
    base,data=registry(path)
    out.mkdir(parents=True,exist_ok=True)
    for folder in ['media','fonts','originals']:
        if (base/folder).exists():shutil.copytree(base/folder,out/folder,dirs_exist_ok=True)
    source=out/'source';source.mkdir(exist_ok=True)
    for p in base.rglob('*.json'):
        if p.name=='media-cache.json':continue
        target=source/p.relative_to(base);target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,target)
    (out/'studio.html').write_text(html(data,base,online=True))
    (out/'ISFD_2027_Partnership_Studio_V02.html').write_text(html(data,base))
    exports=out/'exports';exports.mkdir(exist_ok=True)
    for p in data['partners']:
        for lang in (['en','it'] if p['id']=='peugeot' else ['en']):
            clean=external_data(data,p,lang)
            (exports/(p['id']+'-'+lang+'.json')).write_text(json.dumps(clean,ensure_ascii=False,indent=2)+'\n')
            (exports/(p['id']+'-'+lang+'.html')).write_text(html(clean,base,deck=True))
    fields=['id','originalFilename','originalSourcePath','sourceUrl','credit','creditStatus','rightsStatus','originalDimensions','availableDerivatives','suggestedUsage','partnerRelevance','crop','sha256','sourceAliases','presentationCrops']
    with (exports/'media-provenance.csv').open('w',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=fields);writer.writeheader()
        for a in data['media']['assets']:writer.writerow({k:json.dumps(a.get(k),ensure_ascii=False) if isinstance(a.get(k),(list,dict)) else a.get(k) for k in fields})
    (exports/'resolved-decks.json').write_text(json.dumps({p['id']:{'en':p['resolvedDeck'],**({'it':p['italianDeck']} if 'italianDeck' in p else {})} for p in data['partners']},ensure_ascii=False,indent=2))
    make_manifest(out,data['version'])
    print(json.dumps({'version':data['version'],'partners':len(data['partners']),'slides':sum(len(p['resolvedDeck']) for p in data['partners']),'media':len(data['media']['assets']),'standaloneBytes':(out/'ISFD_2027_Partnership_Studio_V02.html').stat().st_size},indent=2))

def make_manifest(out,version):
    manifest={'schemaVersion':1,'version':version,'classification':'private','files':{str(p.relative_to(out)):{'bytes':p.stat().st_size,'sha256':sha(p)} for p in sorted(out.rglob('*')) if p.is_file() and p.name!='manifest.json'}}
    (out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
    return manifest

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--data',required=True,type=Path);parser.add_argument('--output',required=True,type=Path);args=parser.parse_args();build(args.data,args.output.resolve())
