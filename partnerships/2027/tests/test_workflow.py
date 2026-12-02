import copy, hashlib, json, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from build import SECTION_IDS,external_data,registry
from apply_update import apply

class WorkflowTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.root=Path(self.tmp.name)
        self.config={'version':'0.0.1','festival':'festival.json','sources':'sources.json','media':'media.json','partners':['partners/p'+str(i)+'.json' for i in range(7)],'history':[]}
        self.write('studio.json',self.config);self.write('sources.json',[{'id':'source'}]);self.write('festival.json',{'slides':[]});self.write('media.json',{'selected':{},'assets':[]})
        for i in range(7):
            self.write('partners/p'+str(i)+'.json',{'id':'p'+str(i),'name':'Fixture','concept':'Review','subtitle':'Fixture','image':None,'accent':'#ffffff','status':{'externalRelease':'not-approved'},'sources':['source'],'sections':[{'id':k,'text':'draft'} for k in SECTION_IDS],'commercial':{'internalAlternatives':'PRIVATE-SENTINEL'},'deck':[{'partnerCover':True}]+[{'id':'s'+str(j),'title':'Draft','body':'Fixture','layout':'statement','status':'proposal','sources':['source']} for j in range(9)]})
    def tearDown(self):self.tmp.cleanup()
    def write(self,name,data):
        p=self.root/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(data));return p
    def patch(self,**changes):
        target=self.root/'partners/p0.json';content=json.loads(target.read_text());content.update(changes)
        return self.write('update-request.json',{'sourceVersion':'0.0.1','newVersion':'0.0.2','summary':'Fixture update','documents':[{'file':'partners/p0.json','expectedSha256':hashlib.sha256(target.read_bytes()).hexdigest(),'content':content}]})
    def test_curated_export_excludes_private_material(self):
        _,d=registry(self.root/'studio.json');export=external_data(d,d['partners'][0]);self.assertNotIn('PRIVATE-SENTINEL',json.dumps(export));self.assertNotIn('commercial',export);self.assertEqual(len(export['slides']),10)
    def test_stale_digest_is_refused_without_write(self):
        req=self.patch();d=json.loads(req.read_text());d['documents'][0]['expectedSha256']='0'*64;req.write_text(json.dumps(d));before=(self.root/'studio.json').read_bytes()
        with self.assertRaisesRegex(ValueError,'Stale document'):apply(self.root/'studio.json',req)
        self.assertEqual((self.root/'studio.json').read_bytes(),before)
    def test_editorial_update_cannot_approve_release(self):
        req=self.patch(status={'externalRelease':'approved'})
        with self.assertRaisesRegex(ValueError,'approval status'):apply(self.root/'studio.json',req)
    def test_valid_update_has_a_restorable_audit(self):
        req=self.patch(subtitle='Revised fixture');apply(self.root/'studio.json',req)
        self.assertEqual(json.loads((self.root/'studio.json').read_text())['version'],'0.0.2');self.assertTrue((self.root/'updates/v0.0.2/before/partners/p0.json').is_file());registry(self.root/'studio.json')

if __name__=='__main__':unittest.main()
