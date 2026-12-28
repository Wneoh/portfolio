const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
process.chdir(path.resolve(__dirname,'..'));
function destination(file){
  const out = path.join('dist/public',file);
  fs.mkdirSync(path.dirname(out),{recursive:true});
  return out;
}
async function build(){
  let html = fs.readFileSync('index.html','utf8');
  const assets = new Set(Array.from(html.matchAll(/(?:src|href)="\.\/(asset\/[^"]+)"/g),m=>m[1]));
  for(const file of assets){
    if(!file.startsWith('asset/img/work/') || !file.endsWith('.png')){
      fs.copyFileSync(file,destination(file));
      continue;
    }
    const webp = file.replace('.png','.webp');
    await sharp(file).webp({quality:91}).toFile(destination(webp));
    html = html.replaceAll(file,webp);
    const preview = webp.replace('.webp','-preview.webp');
    const split = html.indexOf('<dialog');
    if(html.slice(0,split).includes('src="./'+webp+'"')){
      await sharp(file).resize({width:680,withoutEnlargement:true}).webp({quality:84}).toFile(destination(preview));
      html = html.slice(0,split).replaceAll('src="./'+webp+'"','src="./'+preview+'"')+html.slice(split);
    }
  }
  fs.writeFileSync(destination('index.html'),html);
}
build().catch(error=>{ console.error(error); process.exitCode=1; });
