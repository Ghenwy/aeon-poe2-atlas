import {readdir,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
const base='https://ghenwy.github.io/aeon-poe2-pathfinder/';
const paths=(await readdir('site',{recursive:true,withFileTypes:true})).filter(f=>f.isFile());
for(const file of paths){
  const path=join(file.parentPath,file.name);
  const relative=path.slice(5).replaceAll('\\','/');
  const url=base+(relative==='index.html'?'':relative);
  const expected=await readFile(path);
  for(let n=0;n<4;n++){
    const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(20000)});
    const body=Buffer.from(await r.arrayBuffer());
    if(r.ok && body.equals(expected)){console.log('OK',url,body.length);break;}
    if(n===3)throw new Error('Diferencia en Pages: '+url+' HTTP '+r.status);
    await delay(5000);
  }
}
