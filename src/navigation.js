'use strict';
// A heading is a screen-relative first step reported open by the player.
// Never infer passability or character position from a destination.
const Navigation=(()=>{
  const compass={N:'↑',NE:'↗',E:'→',SE:'↘',S:'↓',SO:'↙',O:'←',NO:'↖'};
  const sides=Object.keys(compass);
  const opposite=side=>sides[(sides.indexOf(side)+4)%8];
  const across=sides.map(entry=>({entry,pass:opposite(entry)}));
  const labels={N:'arriba',NE:'arriba a la derecha',E:'a la derecha',SE:'abajo a la derecha',
    S:'abajo',SO:'abajo a la izquierda',O:'a la izquierda',NO:'arriba a la izquierda'};
  const opening=['open','¿Hay paso?',{yesOpen:'Sí, está abierto',no:'Está cerrado'}];
  function orient(anchor,exit){
    return {
      questions:[
        ['entry','¿En qué borde queda '+anchor+'?',compass],
        opening
      ],
      candidates:across,
      hint:'Busca el borde opuesto. Si el paso se corta, vuelve al último cruce y revisa el contorno.',
      advice:()=> 'Prueba solo el primer tramo abierto. Al llegar al borde lejano, recórrelo en busca de '+exit+'.'
    };
  }
  function evaluate(zone,observations={}){
    const stop=(state,text)=>({state,text,arrow:null,count:0});
    if(!zone||zone.disabled)return stop('unsupported','Sin patrón activo. Continúa en modo manual.');
    const {questions,candidates=[],hint,advice}=zone;
    const entries=Object.entries(observations).filter(([,v])=>v!=='');
    if(entries.some(([key,v])=>!questions.some(([id,,values])=>id===key&&typeof v==='string'&&Object.hasOwn(values,v)))){
      return stop('invalid','Referencia desconocida. Reinicia las pistas.');
    }
    const seen=Object.fromEntries(entries);
    if(seen.reject)return stop('rejected','Pista descartada. Revisa otra salida o reinicia las referencias.');
    const remaining=candidates.filter(c=>entries.every(([key,v])=>!Object.hasOwn(c,key)||c[key]===v));
    if(candidates.length&&!remaining.length){
      return stop('conflict','El paso y la entrada no encajan. Comprueba el borde de entrada o explora otro cruce.');
    }
    const steps=new Set(remaining.map(c=>c.pass));
    if(steps.size>1&&seen.entry&&seen.edge){
      return stop('conflict','Las referencias apuntan a lados distintos. Busca el recodo del cañón sin elegir una pared por adelantado.');
    }
    const side=steps.size===1&&remaining[0].pass;
    const prompt=side?'¿Ves un paso abierto '+labels[side]+' '+(zone.origin||'desde la entrada')+'?':null;
    if(side&&seen.open==='no'){
      const text=zone.blocked||'Tramo cerrado. Vuelve al último cruce y comprueba otra salida.';
      return {...stop('conflict',text),prompt};
    }
    const arrow=side&&seen.entry&&seen.open==='yesOpen'?compass[side]:null;
    const text=advice(seen)||hint;
    return {state:arrow?'trial':'manual',text:arrow||!candidates.length?text:hint,arrow,count:remaining.length,prompt};
  }
  return {orient,evaluate,compass,opening,across};
})();
if(typeof module!=='undefined')module.exports=Navigation;
