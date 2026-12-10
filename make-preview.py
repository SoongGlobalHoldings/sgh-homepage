from pathlib import Path
from base64 import b64encode
import mimetypes,sys
d=Path(__file__).parent/'docs'
html=(d/'index.html').read_text()
css=(d/'styles.css').read_text()
copy=(d/'content.js').read_text()
ui=(d/'app.js').read_text()
modules={name:(d/'orbital'/name).read_text() for name in ['vendor/three.core.min.js','vendor/three.module.min.js','vendor/HDRLoader.js','model.js','photo-studio.js','main.js']}
import json,posixpath
bundle="(async()=>{const sources="+json.dumps(modules)+";const urls={};for(const [name,source] of Object.entries(sources)){const code=source.replace(/(from\\s*|import\\s*)(['\"])(\\.\\/[^'\"]+)\\2/g,(all,p,q,path)=>{const key=(name.includes('/')?name.slice(0,name.lastIndexOf('/')+1):'')+path.slice(2);return p+q+(urls[key]||path)+q;});urls[name]=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));}await import(urls['main.js']);})().catch(console.error);"
license=(d/'orbital/vendor/THREE-LICENSE.txt').read_text()
font_licenses='\n'.join((d/'assets/fonts'/name).read_text() for name in ('OPEN-SANS-LICENSE.txt','APACHE-2.0.txt'))
for f in (d/'assets').rglob('*'):
 if not f.is_file() or f.suffix not in ('.svg','.webp','.woff'):
  continue
 path=f.relative_to(d).as_posix()
 mime={'.woff':'font/woff','.svg':'image/svg+xml','.webp':'image/webp'}[f.suffix]
 data='data:'+mime+';base64,'+b64encode(f.read_bytes()).decode()
 html=html.replace(path+'?v=2',data).replace(path,data);copy=copy.replace(path,data);css=css.replace(path,data)
html=html.replace('<link rel="stylesheet" href="styles.css">','<style>\n'+css+'\n</style>')
for s in ('<script defer src="content.js"></script>','<script defer src="app.js"></script>','<script type="module" src="orbital/main.js"></script>'):
 assert s in html
 html=html.replace(s,'')
embedded='<script type="application/octet-stream" id="sgh-photo-hdr">'+b64encode((d/'orbital/studio/studio_small_09_1k.hdr').read_bytes()).decode()+'</script>'
scripts=embedded+'\n'+'\n'.join('<script>\n'+s.replace('</script','<\\/script')+'\n</script>' for s in (copy,ui,bundle))
html=html.replace('</body>','<!-- Third-party licenses:\n'+(license+'\n'+font_licenses).replace('--','—')+'\n-->\n'+scripts+'\n</body>')
Path(sys.argv[2]).write_text(html)
