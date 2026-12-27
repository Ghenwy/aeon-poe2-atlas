'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const load=import('../tools/package.mjs');
const read=name=>readFileSync(join(__dirname,'../..',name),'utf8');

test('the download refuses the screen reader, the reference maps and the prices',async()=>{
  const {leftOut}=await load;
  const trial=['src/f9.js','src/quests.js','src/exits.js','src/tab-map.js','src/tab-pattern-data.js','sheets/sheets.js','sheets/G1_4.webp','src/sheets-panel.js','price.html','src/price.js','src/price-names.js','src/item.js'];
  assert.deepEqual(leftOut(trial),trial);
  assert.deepEqual(leftOut(['index.html','hud.html','src/guide.js','src/left.js','src/next.js','src/engine.js','src/permanents.js','portal/css/aeon.css','portal/fonts/grenze-gotisch.woff2']),[]);
});

test('the licences are those of the crates inside the program',async()=>{
  const {linked,notices}=await load;
  const dep=(pkg,kind=null)=>({pkg,dep_kinds:[{kind}]});
  const crate=(id,license)=>({id,name:id,version:'1.0.0',license,authors:['Pepa <pepa@example.com>'],repository:'https://example.com/'+id});
  const packages=[crate('aeon','MIT'),crate('ventana','MIT OR Apache-2.0'),crate('color','MIT'),crate('prueba','MIT'),crate('montaje','MIT'),crate('hoja','MPL-2.0')];
  const resolve={root:'aeon',nodes:[{id:'aeon',deps:[dep('ventana'),dep('prueba','dev'),dep('montaje','build')]},{id:'ventana',deps:[dep('color'),dep('hoja')]},{id:'color',deps:[dep('ventana')]},{id:'hoja',deps:[]},{id:'prueba',deps:[]},{id:'montaje',deps:[]}]};
  const inside=linked({packages,resolve});
  assert.deepEqual(inside.map(p=>p.id),['ventana','color','hoja']);
  const files={ventana:[{name:'LICENSE-APACHE',text:'Apache'},{name:'LICENSE-MIT',text:'Permiso  de\nPepa'}],color:[{name:'license',text:'Permiso de Pepa\n'}],hoja:[]};
  assert.deepEqual(notices(inside,p=>files[p.id]),[
    'ventana 1.0.0 (MIT OR Apache-2.0)\ncolor 1.0.0 (MIT)\n\nPermiso  de\nPepa',
    'Sin archivo de licencia en su paquete. Valen los textos de esa misma licencia que hay arriba.\n\nhoja 1.0.0 (MPL-2.0), Pepa']);
});

// Installing it for real is in installer.py.
test('the installer speaks Spanish, asks for no administrator and leads to the public repository',()=>{
  const {bundle}=JSON.parse(read('pathfinder/desktop/instalador.json')),pages=read('pathfinder/desktop/instalador.nsh');
  const repo='https://github.com/Ghenwy/aeon-poe2-atlas',address=repo.replace('https://','');
  assert.deepEqual(bundle.targets,['nsis']);
  assert.deepEqual(bundle.windows.nsis.languages,['Spanish']);
  assert.equal(bundle.windows.nsis.installMode,'currentUser');
  // In the list of installed applications, at the foot of every page, on the first one and on the last.
  assert.equal(bundle.homepage,repo);
  assert.ok(bundle.copyright.endsWith(address));
  assert.match(pages,/!define MUI_FINISHPAGE_LINK ".*GitHub"\r?\n *!define MUI_FINISHPAGE_LINK_LOCATION "\$\{HOMEPAGE\}"/);
  const welcome=pages.match(/MUI_WELCOMEPAGE_TEXT "(.+)"/)[1];
  for(const words of ['EN DESARROLLO','sin afiliación con Grinding Gear Games',address])assert.ok(welcome.includes(words),words);
});

// The web, GitHub and the file inside the ZIP tell the same story.
test('the download says how to open it, what it does not carry and who is not behind it',()=>{
  const script=read('pathfinder/tools/package.mjs'),page=read('pathfinder/index.html');
  const [zip,setup]=['ZIP','SETUP'].map(name=>script.match(new RegExp(name+"='([^']+)'"))[1]);
  // Both leave GitHub in the draft of the release, after being opened there.
  for(const name of [zip,setup])assert.match(read('.github/workflows/programa.yml'),new RegExp('gh release create .*'+name));
  for(const name of [zip,setup])assert.ok(page.includes('href="https://github.com/Ghenwy/aeon-poe2-atlas/releases/latest/download/'+name+'"'),name);
  assert.ok(page.includes('id="programa"')&&read('portal/index.html').includes('href="../pathfinder/index.html#programa"'));
  for(const name of ['pathfinder/index.html','pathfinder/desktop/LEEME.txt','pathfinder/desktop/version.md']){
    const text=read(name).replace(/\s+/g,' ');
    for(const words of ['La brújula y los precios están en pruebas y no vienen en','no va firmado','Más información','Ejecutar de todas formas',"isn't affiliated with or endorsed by"])assert.ok(text.includes(words),name+': '+words);
    assert.match(text,/en desarrollo/i);
  }
});
