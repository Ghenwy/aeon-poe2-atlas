// Package only explicitly listed static resources. No local files or test logs.
import {cpSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {deflateSync,crc32} from 'node:zlib';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const native=process.argv.includes('--native');
const out=native?'dist':'site';
const tabLab=native&&process.argv.includes('--tab-lab');
const f9=tabLab&&process.argv.includes('--f9');
const windows=native?['hud.html','src/hud.css','src/hud.js','src/play.js']:[];
const extra=tabLab?['src/tab-map.js','src/tab-align.js','src/tab-wheel.js','src/tab-frontier.js','src/tab-trail.js',
  'src/tab-pattern-data.js','src/tab-pattern.js','src/tab-route.js','src/tab-explore.js','src/tab-panel.js']:[];
if(f9)extra.push('src/f9.js','src/quests.js');
// Reference maps prepared by tools/sheets.py. They never leave this computer.
const sheets=f9&&process.argv.includes('--sheets');
if(sheets)extra.push('src/tab-sheet.js','src/sheets-panel.js');
// The next passive, with the tree and the routes of the optimizer. On the web the optimizer has its own page.
const next=native?['guias/datos/atlas.js','guias/datos/arbol.js','optimizador/datos/arbol.js','optimizador/datos/ejercitos.js',
  ...['datos','registro','motor','plan'].map(f=>'optimizador/js/'+f+'.js')]:[];
if(native)windows.push('src/next.js','src/next-worker.js','src/next-panel.js','src/next.css');
// Lo común de AEON (../portal): estilos, letra, piezas de hierro y luz. Va dentro, en portal/, para que la carpeta funcione sola.
// Al publicar la web, componer-web.mjs quita esta copia y enlaza la de la raíz.
const comun=['css/aeon.css','js/aeon.js','js/talla.js','js/resumen.js',...['400-normal','400-italic','600-normal','gotisch'].map(f=>'fonts/grenze-'+f+'.woff2'),
  ...['losa','placa','marco','calavera','orbe','nodo_on','nodo_off'].map(f=>'img/ui/'+f+'.webp'),'img/pathfinder.jpg',
  ...native?[]:['js/escena.js','js/datos-escenas.js','img/ui/remate.webp','img/legion/nave_f.webp','img/legion/nave_h.webp','img/legion/llama.webp','img/ui/tema-jugar.webp','img/ventanas/companion.webp']];
rmSync(out,{recursive:true,force:true});
for(const name of comun)cpSync('../portal/'+name,out+'/portal/'+name);
for(const name of next)cpSync('../'+name,out+'/'+name);
for(const name of ['','/src']) mkdirSync(out+name,{recursive:true});
for (const name of ['index.html','lab.html','src/act1.js','src/campaign.js','src/landmarks.js','src/field.js','src/field-panel.js','src/guide.js','src/guide.css','src/lab.css','src/app.js','src/patterns.js','src/ford.js','src/engine.js','src/fixture.js',
  'src/progress.js','src/navigation.js','src/catalog.js','src/atlas-panel.js','src/itineraries.js','src/mission.js',
  'src/companion.js','src/companion.css','src/instrument.js',
  'src/areas.js','src/permanents.js','src/permanents-panel.js','src/permanents.css','src/journal.js','src/left.js','src/left-panel.js','src/mission.css',...windows,...extra]) {
  let data=readFileSync(name);
  if(/\.(?:html|css)$/.test(name))data=data.toString().replace(/((?:\.\.\/)*)\.\.\/portal\/(css|js|img)\//g,'$1portal/$2/');
  if (native && name.endsWith('.html')) data=data.toString().replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/i,'');
  // La aplicación comparte gráfica con el juego: la luz solo se mueve mientras miras la ventana, y va sin la portada en relieve.
  if(native&&name==='index.html')data=data.replace('<html lang="es">','<html lang="es" data-reposo="sin-foco">').replace('<script src="portal/js/escena.js"></script>','');
  if(native&&name==='index.html'){
    data=data.replace('<script src="src/guide.js">','<script src="src/play.js"></script><script src="src/guide.js">')
      .replace('    <aside>',readFileSync('src/next-panel.html','utf8')+'$&')
      .replace('</body>','<script src="src/next-panel.js"></script>\n</body>')
      .replace('</head>','<link rel="stylesheet" href="src/next.css">\n</head>');
  }
  if(f9&&name==='index.html'){
    data=data.replace('    <div class="playStatus">',readFileSync('src/f9.html','utf8')+'\n    <div class="playStatus">');
  }
  if(tabLab&&name==='index.html'){
    const scripts=['src/engine.js',...extra,...sheets?['sheets/sheets.js']:[]].map(src=>'<script src="'+src+'"></script>').join('');
    data=data.replace('<script src="src/guide.js">',scripts+'<script src="src/guide.js">');
  }
  writeFileSync(out+'/'+name,data);
}
if(sheets){
  cpSync('local/sheets/img',out+'/sheets',{recursive:true});
  cpSync('local/sheets/sheets.js',out+'/sheets/sheets.js');
}
if(native){
  // Small custom transparent 64x64 compass for the window resource.
  const n=64;
  const u32=i=>{const b=Buffer.alloc(4); b.writeUInt32BE(i);return b;};
  const chunk=(type,data)=>{
    const body=Buffer.concat([Buffer.from(type),data]);
    return Buffer.concat([u32(data.length),body,u32(crc32(body))]);
  };
  const raw=Buffer.alloc(n*(1+4*n));
  for(let j=0;j<n;j++) for(let i=0;i<n;i++){
    let x=i-31.5,y=j-31.5,r=Math.hypot(x,y);
    const color=r>31 ? 0 : r>28 ? 0xd3af6eff :
      Math.abs(x)*3+Math.abs(y)<25 ? y<0?0xffda90ff:0x60baacff:0x102226ff;
    raw.writeUInt32BE(color,j*(1+4*n)+1+4*i);
  }
  const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([u32(n),u32(n),Buffer.from([8,6,0,0,0])])),
    chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
  const head=Buffer.alloc(22);head.set([0,0,1,0,1,0,n,n,0,0,1,0,32,0]);
  head.writeUInt32LE(png.length,14);head.writeUInt32LE(22,18);
  mkdirSync('desktop/icons',{recursive:true});
  writeFileSync('desktop/icons/icon.ico',Buffer.concat([head,png]));
  writeFileSync('desktop/icons/icon.png',png);
}
