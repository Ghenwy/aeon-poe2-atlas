'use strict';
// Manual hypotheses from community observations. No player coordinates or confidence percentages.
const Landmarks=(()=>{
  const cues={
    wood:{
      question:'¿Qué referencia has encontrado?',
      choices:[
        ['Río',null,'Busca El valle rojo siguiendo el curso del río. Si ya tienes las púas, busca las raíces iluminadas.'],
        ['Raíces luminosas',null,'Sigue las raíces hacia el árbol de las almas. Haz antes el desvío por El valle rojo.'],
        ['Setas naranjas',null,'La entrada al Enredo sombrío suele estar cerca. Comprueba que has liberado al encapuchado.']
      ]
    },
    tangle:{
      question:'¿Por qué borde entraste?',
      choices:[
        ['Inferior','N','Busca hacia el borde superior, en dirección al cementerio. Prioriza las galerías que se abren.'],
        ['Superior','S','Explora el borde inferior en dirección al cementerio. Si la galería se cierra, revisa el otro ramal.']
      ]
    },
    hunt:{
      question:'¿Qué ves en los Terrenos de caza?',
      choices:[
        ['Huellas de sangre',null,'Sigue el rastro hasta la empalizada para encontrar al cuervo repicador.'],
        ['Poste con señales',null,'Indica el camino a las granjas de Ogham. ¿Te queda pendiente el espíritu de Villafrey?'],
        ['Ritual central',null,'Explora al otro lado del ritual para buscar el desvío a Villafrey.']
      ]
    },
    farms:{
      question:'¿En qué esquina está la entrada?',
      choices:[
        ['Noreste','SO','Explora el muro opuesto para buscar el pueblo. Antes de salir, comprueba la casa de Una junto a los carros.'],
        ['Sureste','NO','Busca el pueblo en la pared opuesta a tu entrada. Si la salida no aparece, sigue la pared hacia abajo.']
      ]
    },
    walls:{
      question:'¿Qué ocurre al explorar el suroeste?',
      choices:[
        ['El camino continúa','NE','Sigue la curva de las murallas y revisa el tramo norte o noreste para entrar en la mansión.'],
        ['Hay un callejón sin salida','NO','Prueba la variante reflejada. Busca el acceso a la mansión en el muro noroeste.']
      ]
    }
  };
  function recommend(zone,index){
    const item=cues[zone]?.choices[index];
    if(!item || !Number.isInteger(index))return null;
    const [cue,direction,detail]=item;
    return {cue,direction,detail};
  }
  return {cues,recommend};
})();
if(typeof module!=='undefined')module.exports=Landmarks;
