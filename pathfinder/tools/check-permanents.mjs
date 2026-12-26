// Compare src/permanents.js with the passive tree GGG publishes for a patch:
// node tools/check-permanents.mjs <data.json of poe2-skilltree-export>
// The tree says what each reward gives. It has no weapon set points or quests.
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const Permanents=createRequire(import.meta.url)('../src/permanents.js');
const {nodes}=JSON.parse(readFileSync(process.argv[2],'utf8'));
const numbers=texts=>[...new Set(texts.join(' ').match(/\d+/g)?.map(Number))].sort((a,b)=>a-b).join();
const problems=[],known=new Set();
for(const p of [...Permanents.list,...Permanents.after]){
  if(!p.tree){
    if(p.verified&&!['passive','ascendancy'].includes(p.type))problems.push(p.id+': sin nodo en el árbol');
    continue;
  }
  known.add(String(p.tree));
  const node=nodes[p.tree];
  if(!node){problems.push(p.id+': el nodo '+p.tree+' ya no existe');continue;}
  const official=node.isMultipleChoiceVariant?node.variantEffects.map(v=>numbers(v.stats)).sort():[numbers(node.stats)];
  // Every option of the altar also grants the slot, which the list tells once.
  const slot=p.type==='charm'?[String(p.value)]:[];
  const ours=p.options.length?p.options.map(o=>numbers([...slot,o.gain])).sort():[numbers([p.gain])];
  if(official.join('|')!==ours.join('|'))problems.push(p.id+': GGG da '+official.join(' o ')+' y la lista dice '+ours.join(' o '));
  if(!!p.options.length!==!!node.isMultipleChoiceVariant)problems.push(p.id+': no coincide si se puede elegir');
}
for(const [id,node] of Object.entries(nodes)){
  if(/^QuestFlagReward/.test(node.id)&&!known.has(id))problems.push('Falta en la lista: '+node.name+' · '+[...node.stats,...(node.variantEffects||[]).flatMap(v=>v.stats)].join(' / '));
}
console.log(problems.length?problems.join('\n'):known.size+' mejoras comprobadas con el árbol de GGG, sin diferencias.');
process.exitCode=problems.length?1:0;
