#target indesign
#include "content.jsxinc"
/* Designer-side starting point. Not executed or validated by the foundation build.
   Keep this file and content.jsxinc together. No font files are embedded. */
(function () {
    var folder=File($.fileName).parent;
    var key=prompt("Choose deck: peugeot-en, peugeot-it, insurgence-en, branca-en, local-en, hospitality-en, institutions-en, media-en", "peugeot-en");
    if (!key) return;
    var data=ISFD_DECKS[key];
    if (!data) { alert("Unknown deck"); return; }
    var doc=app.documents.add();
    doc.viewPreferences.horizontalMeasurementUnits=MeasurementUnits.POINTS;
    doc.viewPreferences.verticalMeasurementUnits=MeasurementUnits.POINTS;
    doc.documentPreferences.properties={pageWidth:960,pageHeight:540,facingPages:false,pagesPerDocument:data.slides.length};
    doc.marginPreferences.properties={top:40,bottom:40,left:40,right:40,columnCount:12,columnGutter:16};
    function rgb(hex){return [parseInt(hex.substr(1,2),16),parseInt(hex.substr(3,2),16),parseInt(hex.substr(5,2),16)];}
    function colour(name,hex){return doc.colors.add({name:name,model:ColorModel.PROCESS,space:ColorSpace.RGB,colorValue:rgb(hex)});}
    var ink=colour('ISFD Ink','#151718'),paper=colour('ISFD Paper','#f4f3ef'),accent=colour('Partner Accent',data.accent);
    function font(name,fallback){try{var f=app.fonts.itemByName(name);if(f.isValid)return f;}catch(e){}return app.fonts.itemByName(fallback);}
    var display=font('Barlow Condensed\tExtraBold','Arial\tBold'),body=font('Inter\tRegular','Arial\tRegular');
    var heading=doc.paragraphStyles.add({name:'ISFD Heading',appliedFont:display,pointSize:48,leading:47,fillColor:ink,spaceAfter:18});
    var cover=doc.paragraphStyles.add({name:'ISFD Cover',basedOn:heading,pointSize:64,leading:62,fillColor:accent});
    var copy=doc.paragraphStyles.add({name:'ISFD Body',appliedFont:body,pointSize:18,leading:26,fillColor:ink});
    var caption=doc.paragraphStyles.add({name:'ISFD Caption',appliedFont:body,pointSize:11,leading:14,fillColor:ink});
    var lightHeading=doc.paragraphStyles.add({name:'ISFD Heading Light',basedOn:heading,fillColor:paper});
    var lightBody=doc.paragraphStyles.add({name:'ISFD Body Light',basedOn:copy,fillColor:paper});
    doc.characterStyles.add({name:'ISFD Emphasis',fontStyle:'Bold'});
    doc.characterStyles.add({name:'ISFD Partner Accent',fillColor:accent});
    var photoStyle=doc.objectStyles.add({name:'ISFD Linked Photograph'});
    var textStyle=doc.objectStyles.add({name:'ISFD Editable Text'});
    var parent=doc.masterSpreads.item(0);parent.baseName='ISFD';
    var pt=parent.pages.item(0).textFrames.add({geometricBounds:[18,40,36,920]});
    pt.contents='ITALY SHORT FILM DAYS BERLIN / 2027';pt.parentStory.appliedParagraphStyle=caption;
    function frame(page,bounds,text,style){var f=page.textFrames.add({geometricBounds:bounds});f.appliedObjectStyle=textStyle;f.contents=text;f.parentStory.appliedParagraphStyle=style;return f;}
    var warnings=[];
    for(var i=0;i<data.slides.length;i++) {
        var s=data.slides[i],page=doc.pages[i];page.appliedMaster=parent;
        var dark=s.layout==='cover'||s.layout==='closing'||s.layout==='full-bleed';
        var split=s.layout==='split'||s.layout==='festival-facts'||s.layout==='partnership';
        var narrow=s.layout==='activation'||s.layout==='sequence';
        var bg=page.rectangles.add({geometricBounds:[0,0,540,960],fillColor:dark?ink:(s.layout==='commercial'?accent:paper),strokeWeight:0});bg.sendToBack();
        if(s.linkedImage){var imageFile=File(folder.fsName+'/'+s.linkedImage);if(imageFile.exists){var rect=page.rectangles.add({geometricBounds:[0,split?500:(narrow?625:0),540,960],strokeWeight:0});rect.appliedObjectStyle=photoStyle;rect.place(imageFile);rect.fit(FitOptions.FILL_PROPORTIONALLY);rect.fit(FitOptions.CENTER_CONTENT);if(dark||(!split&&!narrow)){rect.transparencySettings.blendingSettings.opacity=dark?35:18;}}else warnings.push('Missing image: '+s.linkedImage);}
        var right=split?450:(narrow?580:870);
        var h=frame(page,[82,40,dark?290:265,right],s.title.replace(/\n/g,'\r'),s.layout==='cover'?cover:(dark?lightHeading:heading));
        var b=frame(page,[dark?310:285,40,475,right],s.body.replace(/\n/g,'\r'),dark?lightBody:copy);
        frame(page,[507,40,530,900],data.name+' / '+(i+1)+' / PROPOSED REVIEW',caption);
        if(h.overflows||b.overflows)warnings.push('Overset text on slide '+(i+1));
    }
    alert('Editable draft assembled. Check all links, fonts, text overflow and image crops. Resolve rights and credits before final external export. No INDD or IDML has been saved automatically.\r'+warnings.join('\r'));
})();
