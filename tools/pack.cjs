// Offline, single-file edition. No build step is needed for web hosting.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file));
function uri(name) {
  const type = name.endsWith('.woff2') ? 'font/woff2' : 'image/'+name.split('.').pop();
  return 'data:'+type+';base64,'+read(name).toString('base64');
}
const images = Object.fromEntries(['logo','sky','hero','idle','king','fall','dead','scan'].map(name=>
  [name, uri('assets/'+name+(name==='scan'?'.png':'.webp'))]));
let html=read('index.html').toString()
  .replaceAll('assets/icon.png',()=>uri('assets/icon.png'))
  .replace('assets/duck.woff2',()=>uri('assets/duck.woff2'))
  .replace('assets/logo.webp',()=>images.logo)
  .replace(/<script src="(src\/[^"?]+)(?:\?[^"]*)?"><\/script>/g,(_,name)=>'<script>\n'+read(name)+'\n</script>')
  .replace("a.src='assets/'+name+(name==='scan'?'.png':'.webp');",()=> 'a.src=('+JSON.stringify(images)+')[name];')
  .replace('</body>',()=> '<!--\n'+read('assets/SmileySans-LICENSE.txt')+'\n-->\n</body>');
fs.writeFileSync(process.argv[2]||path.join(root,'../炒股鸭.html'),html);
