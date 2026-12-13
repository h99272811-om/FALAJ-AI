from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
from io import BytesIO
import sys, posixpath
from docx import Document
from pptx import Presentation

root=Path(sys.argv[1])
counts={'.docx':0,'.pptx':0,'.zip':0}
for f in sorted(root.iterdir()):
    if f.suffix not in counts: continue
    with ZipFile(f) as z:
        assert z.testzip() is None, f
        names=set(z.namelist())
        assert len(names)==len(z.namelist()), f
        for name in names:
            if name.endswith(('.xml','.rels')):
                node=ET.fromstring(z.read(name))
                if name.endswith('.rels'):
                    base=posixpath.dirname(posixpath.dirname(name)) if name!='_rels/.rels' else ''
                    for rel in node:
                        if rel.get('TargetMode')=='External': continue
                        target=rel.attrib['Target']
                        dest=target.lstrip('/') if target.startswith('/') else posixpath.normpath(posixpath.join(base,target))
                        assert dest in names,(f,name,dest)
        if f.suffix=='.zip':
            m=ET.fromstring(z.read('imsmanifest.xml'))
            ns={'i':'http://www.imsproject.org/xsd/imscp_rootv1p1p2'}
            resources=m.findall('.//i:resource',ns)
            assert resources and all(x.attrib['href'] in names for x in resources),f
            assert all(x.attrib['href'] in names for x in m.findall('.//i:file',ns)),f
    if f.suffix=='.docx':
        d=Document(f);assert len(d.paragraphs)>2,f
        d.add_paragraph('Acceptance edit / اختبار التحرير')
        out=BytesIO();d.save(out);out.seek(0)
        assert Document(out).paragraphs[-1].text=='Acceptance edit / اختبار التحرير'
    elif f.suffix=='.pptx':
        d=Presentation(f);assert len(d.slides)>1,f
        shape=d.slides[0].shapes[0];shape.text='Acceptance edit / اختبار التحرير'
        out=BytesIO();d.save(out);out.seek(0)
        assert Presentation(out).slides[0].shapes[0].text=='Acceptance edit / اختبار التحرير'
    counts[f.suffix]+=1
assert all(n==12 for n in counts.values()),counts
print('Independent package CRC, XML, relationship and Office parser round-trip checks passed:',counts)
