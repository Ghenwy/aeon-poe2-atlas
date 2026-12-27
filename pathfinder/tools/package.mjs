// Builds the Windows download: an installer and a ZIP with the same program and the licences of what it carries.
//   node tools/package.mjs        leaves both in desktop/target/descarga/, with notas.md, the text of the release
// The same on GitHub (.github/workflows/programa.yml) and on any PC. No screen reader, reference maps or prices: see docs/escritorio.md.
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync,mkdirSync,readFileSync,readdirSync,realpathSync,rmSync,statSync,writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const APP=fileURLToPath(new URL('../',import.meta.url)),ROOT=join(APP,'..');
const MANIFEST=join(APP,'desktop/Cargo.toml'),OUT=join(APP,'desktop/target/descarga');
const ZIP='AEON-PathFinder-Windows.zip',EXE='AEON PathFinder.exe';
const SETUP='AEON-PathFinder-Instalador.exe',TAURI='@tauri-apps/cli@2.13.1';

// Local trials that nobody may download yet. prepare.mjs only adds them when asked.
export const leftOut=names=>names.filter(name=>/(?:^|\/)(?:sheets\/|sheets-|price|item\.js|tab-|f9\.|quests\.js|exits\.js)/.test(name));

// Crates compiled into the program. The ones that only help to build it stay out.
export function linked({packages,resolve:{nodes,root}}){
  const byId=new Map(nodes.map(node=>[node.id,node])),seen=new Set([root]);
  for(const id of seen)for(const dep of byId.get(id).deps)if(dep.dep_kinds.some(({kind})=>kind===null))seen.add(dep.pkg);
  return packages.filter(p=>p.id!==root&&seen.has(p.id));
}

// Each licence text once, under the crates that use it. With several to choose from, the MIT one is enough.
export function notices(crates,read=licences){
  const texts=new Map(),without=[];
  for(const p of crates){
    const files=read(p),mit=files.some(({name})=>/mit/i.test(name)),title=p.name+' '+p.version+' ('+p.license+')';
    if(!files.length)without.push(title+', '+(p.authors.map(a=>a.replace(/ *<.*>/,'')).join(', ')||p.repository));
    for(const {name,text} of files.filter(f=>!mit||!/apache/i.test(f.name))){
      const key=text.replace(/\s+/g,' ').trim();
      if(!texts.has(key))texts.set(key,{text:text.trim(),titles:[]});
      if(!texts.get(key).titles.includes(title))texts.get(key).titles.push(title);
    }
  }
  return [...[...texts.values()].map(({titles,text})=>titles.join('\n')+'\n\n'+text),
    ...without.length?['Sin archivo de licencia en su paquete. Valen los textos de esa misma licencia que hay arriba.\n\n'+without.join('\n')]:[]];
}
function licences(p){
  const dir=dirname(p.manifest_path);
  return readdirSync(dir,{withFileTypes:true}).filter(f=>f.isFile()&&/^(?:licen[cs]e|copying|copyright|notice|unlicense)/i.test(f.name))
    .map(({name})=>({name,text:readFileSync(join(dir,name),'utf8')}));
}

function run(command,args,options={}){
  const r=spawnSync(command,args,{cwd:APP,stdio:['ignore','inherit','inherit'],maxBuffer:1<<28,...options});
  if(r.error||r.status)throw new Error(command+' '+args[0]+': '+(r.error?.message??'código '+r.status));
  return r.stdout?.toString();
}

function main(){
  const version=readFileSync(MANIFEST,'utf8').match(/^version = "(.+)"$/m)[1],tag='pathfinder-v'+version;
  if(process.env.GITHUB_REF_TYPE==='tag'&&process.env.GITHUB_REF_NAME!==tag)throw new Error('La etiqueta es '+process.env.GITHUB_REF_NAME+' y el programa dice '+version);

  run(process.execPath,['tools/prepare.mjs','--native']);
  const extra=leftOut(readdirSync(join(APP,'dist'),{recursive:true}).map(f=>f.replaceAll('\\','/')));
  if(extra.length)throw new Error('Esto no se reparte todavía: '+extra.join(', '));

  // Rust writes the folders of the PC that compiles into the program. They get a neutral name instead.
  const home=(name,folder)=>resolve(process.env[name]||join(homedir(),folder));
  const folders={aeon:resolve(ROOT),cargo:home('CARGO_HOME','.cargo'),rustup:home('RUSTUP_HOME','.rustup')};
  const env={...process.env,CARGO_ENCODED_RUSTFLAGS:Object.entries(folders).map(([name,from])=>'--remap-path-prefix='+from+'='+name).join('\x1f')};
  run('cargo',['build','--release','--locked','--manifest-path',MANIFEST],{env});
  const metadata=JSON.parse(run('cargo',['metadata','--locked','--format-version','1','--filter-platform','x86_64-pc-windows-msvc','--manifest-path',MANIFEST],{stdio:['ignore','pipe','inherit']}));

  rmSync(OUT,{recursive:true,force:true});
  mkdirSync(join(OUT,'zip'),{recursive:true});
  copyFileSync(join(APP,'desktop/target/release/aeon-pathfinder.exe'),join(OUT,'zip',EXE));
  run(process.execPath,[join(ROOT,'herramientas/revisar.mjs'),'--programa',join(OUT,'zip',EXE)]);
  const text=(name,body)=>writeFileSync(join(OUT,'zip',name),body.replace(/\r?\n/g,'\r\n'));
  const fill=(name,values)=>readFileSync(join(APP,'desktop',name),'utf8').replace(/\{(\w+)\}/g,(_,key)=>values[key]);
  text('LEEME.txt',fill('LEEME.txt',{version}));
  const rule='\n\n'+'='.repeat(78)+'\n\n';
  text('LICENCIAS.txt',['AEON PathFinder '+version+'\n\n'+readFileSync(join(ROOT,'LICENSE'),'utf8').trim(),
    readFileSync(join(ROOT,'AVISOS-DE-TERCEROS.md'),'utf8').trim(),
    'Grenze y Grenze Gotisch\n\n'+readFileSync(join(ROOT,'portal/fonts/OFL-grenze.txt'),'utf8').trim(),
    'Componentes de Rust. El código de cada uno está en https://crates.io/crates/ seguido de su nombre.\nLa biblioteca estándar es de The Rust Project Developers, con licencia MIT o Apache 2.0.',
    ...notices(linked(metadata))].join(rule)+'\n');

  // The tar of Windows writes ZIP files. The one of Git, which can come first in the path, does not.
  run(join(process.env.SystemRoot,'System32/tar.exe'),['-a','-c','-f',join(OUT,ZIP),'-C',join(OUT,'zip'),EXE,'LEEME.txt','LICENCIAS.txt']);

  // The program that has just been compiled, untouched, inside an installer. Tauri fetches NSIS and checks its hash.
  // Cargo reads TAURI_CONFIG by itself. The installer has to be told, so that a trial never deletes the player's folder.
  const built=join(APP,'desktop/target/release/bundle/nsis'),configs=['instalador.json'];
  if(process.env.TAURI_CONFIG){
    writeFileSync(join(OUT,'ensayo.json'),process.env.TAURI_CONFIG);
    configs.push('target/descarga/ensayo.json');
  }
  rmSync(built,{recursive:true,force:true});
  run('cmd',['/c','npx','--yes',TAURI,'bundle','--ci','--no-sign','--no-binary-patching',...configs.flatMap(file=>['--config',file])],{cwd:join(APP,'desktop')});
  copyFileSync(join(built,readdirSync(built).find(name=>name.endsWith('-setup.exe'))),join(OUT,SETUP));

  const sha=name=>createHash('sha256').update(readFileSync(join(OUT,name))).digest('hex');
  writeFileSync(join(OUT,'notas.md'),fill('version.md',{version,tag,zip:ZIP,shaZip:sha(ZIP),setup:SETUP,shaSetup:sha(SETUP)}));
  for(const name of [SETUP,ZIP])console.log('PathFinder '+version+' · '+(statSync(join(OUT,name)).size/1048576).toFixed(1)+' MB · SHA-256 '+sha(name)+'\n'+join('pathfinder/desktop/target/descarga',name));
}

if(process.argv[1]&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url))main();
