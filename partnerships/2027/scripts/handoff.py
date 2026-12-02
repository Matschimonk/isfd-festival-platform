#!/usr/bin/env python3
"""Produce editable copy and a designer-side InDesign assembly workflow."""
import argparse, csv, json, shutil
from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.oxml.ns import qn
from build import registry,external_data

def build(path,out):
    base,data=registry(path);dest=out/'designer';dest.mkdir(exist_ok=True)
    links=dest/'links';links.mkdir(exist_ok=True)
    assets={a['id']:a for a in data['media']['assets']}
    for a in assets.values():
        if a['selected']:
            shutil.copy2(a['originalSourcePath'],links/(a['id']+Path(a['originalFilename']).suffix))
    specs={'schemaVersion':1,'format':{'widthPt':960,'heightPt':540,'ratio':'16:9','marginsPt':40,'columns':12,'gutterPt':16},'typography':{'reviewDisplay':{'family':'Barlow Condensed','weight':'ExtraBold','headingPt':48,'coverPt':64},'reviewBody':{'family':'Inter','weight':'Regular','bodyPt':18,'captionPt':11},'futureDisplay':'RAWDRIVERS DIN — approved files and licence required','futureBody':'RAWDRIVERS Sans — approved files and licence required','fontBinariesIncluded':False},'colours':{'ink':'#151718','paper':'#f4f3ef','coral':'#f47f6e',**{p['id']:p['accent'] for p in data['partners']}},'grid':'12 columns, 40 pt margins, 16 pt gutters; photographs may extend to the page edge','layoutTypes':['cover','full-bleed','statement','split','sequence','festival-facts','programme','partnership','activation','commercial','closing'],'nativeValidation':{'indesignInstalled':False,'idmlValidated':False,'jsxExecuted':False,'required':'Open in InDesign, resolve fonts and links, inspect overset text and every image crop; only then save INDD or export IDML/PDF'}}
    (dest/'specifications.json').write_text(json.dumps(specs,ensure_ascii=False,indent=2))
    decks={}
    for p in data['partners']:
        for lang in ['en','it'] if p['id']=='peugeot' else ['en']:
            d=external_data(data,p,lang)
            for s in d['slides']:
                if s.get('image'):
                    a=assets[data['media']['selected'][s['image']]]
                    s['linkedImage']='links/'+a['id']+Path(a['originalFilename']).suffix
                    s['imageCredit']=a['credit'];s['imageCreditStatus']=a['creditStatus'];s['imagePermission']=a['rightsStatus'];s['focalPoint']=a['crop']['focalPoint']
            d.pop('imageLookup',None);decks[p['id']+'-'+lang]=d
    (dest/'decks.json').write_text(json.dumps(decks,ensure_ascii=False,indent=2))
    (dest/'content.jsxinc').write_text('var ISFD_DECKS = '+json.dumps(decks,ensure_ascii=True)+';\n')
    shutil.copy2(Path(__file__).resolve().parents[1]/'templates/assembly.jsx',dest/'assembly.jsx')
    shutil.copy2(Path(__file__).resolve().parents[1]/'docs/INDESIGN_IMPORT.md',dest/'IMPORT.md')
    shutil.copy2(out/'exports/media-provenance.csv',dest/'image-credits-and-provenance.csv')
    with (dest/'slide-copy.csv').open('w',newline='') as f:
        w=csv.writer(f);w.writerow(['deck','slide','layout','headline','body','image','credit','permission'])
        for key,d in decks.items():
            for i,s in enumerate(d['slides']):w.writerow([key,i+1,s['layout'],s['title'],s['body'],s.get('linkedImage'),s.get('imageCredit'),s.get('imagePermission')])
    doc=Document();section=doc.sections[0];section.top_margin=Inches(.8);section.bottom_margin=Inches(.8);section.left_margin=Inches(.9);section.right_margin=Inches(.9)
    for name in ['Normal','Title','Subtitle','Heading 1','Heading 2','Heading 3']:
        style=doc.styles[name];style.font.name='Arial';style.font.color.rgb=RGBColor(0,0,0)
    doc.styles['Normal'].font.size=Pt(11);doc.styles['Normal'].paragraph_format.space_after=Pt(8)
    doc.styles['Title'].font.size=Pt(27);doc.styles['Heading 1'].font.size=Pt(22);doc.styles['Heading 2'].font.size=Pt(14)
    doc.add_heading('ISFD 2027 partnership editorial copy',0)
    doc.add_paragraph('Slide by slide copy for eight proposed review presentations: seven English partnership pitches and the Italian Peugeot selection. Use the slide headings and body paragraphs as editable text in InDesign. The designer package links the selected originals and records their permission status. Dates and contribution frameworks remain proposals.')
    doc.add_paragraph('Version '+data['version']+' · 2 December 2026')
    doc.add_heading('Presentations',level=1)
    for key,d in decks.items():doc.add_paragraph(d['name']+' '+d['language'].upper()+' · '+str(len(d['slides']))+' slides')
    for key,d in decks.items():
        doc.add_page_break();doc.add_heading(d['name']+' '+d['language'].upper(),level=1)
        for i,s in enumerate(d['slides']):
            if len(d['slides'])==12 and i==6:
                doc.add_page_break();doc.add_heading(d['name']+' '+d['language'].upper()+' continued',level=1)
            doc.add_heading(str(i+1)+' '+s['title'].replace('\n',' '),level=2)
            for paragraph in s['body'].split('\n'):doc.add_paragraph(paragraph)
    for el in list(doc.styles.element.iter())+list(doc.element.iter()):
        if el.tag==qn('w:pBdr'):el.getparent().remove(el)
    doc.save(dest/'editorial-copy.docx')
    print('Designer content:',len(decks),'decks; native InDesign execution remains unvalidated')

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--data',required=True,type=Path);p.add_argument('--output',required=True,type=Path);a=p.parse_args();build(a.data,a.output)
