'use strict';
// Accept only complete RLE packets from AEON. Consume and clear both buffers
// even on rejection. Only a summary and a sparse outline can survive a call.
const OneMap=(()=>{
  function use(buffer,visit){
    if(!(buffer instanceof ArrayBuffer))throw Error('buffer');
    let mask;
    try{
      if(buffer.byteLength<8||buffer.byteLength%4||buffer.byteLength>2600000)throw Error('packet');
      const words=new Uint16Array(buffer),width=words[0],height=words[1];
      if(width<960||height<540||width>5120||height>2880||width*height>9000000)throw Error('size');
      mask=new Uint16Array(width*height);
      let offset=0;
      for(let i=2;i<words.length;i+=2){
        const count=words[i],bits=words[i+1];
        if(!count||bits>4096||offset+count>mask.length)throw Error('mask');
        if(bits)mask.fill(bits,offset,offset+count);
        offset+=count;
      }
      if(offset!==mask.length)throw Error('truncated');
      return visit({mask,width,height});
    }finally{
      mask?.fill(0);
      new Uint8Array(buffer).fill(0);
    }
  }
  function error(code){
    return ({
      empty:'Imagen negra',
      no_map:'No veo el mapa TAB',
      obscured:'Despeja el mapa',
      panel:'Aparta AEON del mapa',
      dc:'Monitor no accesible',
      window:'Ventana no disponible',
      copy:'No llegó la imagen',
      clip:'Recorte no disponible',
      foreground:'Activa PoE 2 y pulsa F9',
      disabled:'F9 desactivado',
      changed:'Cambió la ventana',
      size:'Tamaño no compatible',
      monitor:'Usa un solo monitor',
      late:'Pulsa F9 de nuevo',
      unused:'Lectura caducada',
      noisy:'Mapa poco legible'
    })[code]||'No se pudo leer TAB';
  }
  // Session totals only. Never keep per-press events, coordinates, scene names
  // or packets. One key has one outcome, even if its delivery was cancelled.
  function report(){
    const box=$('oneReport'),list=$('oneCounts');
    const counts=new Map();
    let total=0,arrows=0,turns=0,multiple=0;
    let shapes=0,ranked=0,avoided=0;
    $('oneReset').onclick=()=>{
      counts.clear();
      total=arrows=turns=multiple=0;
      shapes=ranked=avoided=0;
      box.open=false;
      box.hidden=true;
      list.replaceChildren();
      $('oneSummary').textContent='';
      $('oneTurns').textContent='';
      $('oneEvidence').textContent='';
    };
    const labels={
      route:'Ruta hacia una marca',probe:'Exploración',here:'Ya en el acceso',
      marker:'Marca sin ruta verificable',split:'Los caminos discrepan',noFrontier:'Sin paso común',
      noCross:'Cruz sin detectar',ambiguousCross:'Varias cruces posibles',noReference:'Sin control ni transportador',
      noWaypoint:'Regreso sin transportador visible',unclear:'Referencia insuficiente',
      conflict:'Referencias incompatibles',unaligned:'Contorno incompatible',
      disabled:'Sin cobertura activa',cancelled:'Cambio de vista o nueva lectura',
      failed:'Fallo de análisis'
    };
    return (outcome,refusal,ahead=0,evidence)=>{
      const label=refusal?'Sin lectura · '+error(refusal):labels[outcome]||'Otros casos sin rumbo';
      total++;
      if(outcome==='route'||outcome==='probe'){
        arrows++;
        if(ahead>0)turns++;
        if(ahead>1)multiple++;
      }
      counts.set(label,(counts.get(label)||0)+1);
      if(evidence?.shape)shapes++;
      if(evidence?.ranked)ranked++;
      if(evidence?.avoided)avoided++;
      $('oneEvidence').textContent='Forma compatible · '+shapes+' / Patrón usado para elegir · '+ranked+
        ' / Opción de vuelta descartada · '+avoided;
      box.hidden=false;
      $('oneSummary').textContent='F9 · '+arrows+' de '+total+' con flecha';
      $('oneTurns').textContent='Con giro posterior · '+turns+'  /  Con dos o más · '+multiple;
      list.replaceChildren(...Array.from(counts,([name,n])=>element('li',name+' · '+n)));
    };
  }
  return {use,error,report};
})();
if(typeof module!=='undefined')module.exports=OneMap;
