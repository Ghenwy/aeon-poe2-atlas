'use strict';
// Research references, patch caveats and disconfirming observations in docs/fuentes-cartografia.md.
const PatternCatalog=(()=>{
  const {orient,opening,compass,across}=typeof module==='undefined'?Navigation:require('./navigation');
  const yes={yes:'Sí'};
  const flag=(key,label)=>[key,label,yes];
  const zones=[
    {
      id:'cemetery',act:1,name:'Cementerio de los eternos',goal:'Las dos entradas',
      source:'g1_7 · Definitiv Guide · Mobalytics · campo',
      questions:[flag('control','Veo un punto de control o un libro'),
        flag('tomb','Leo «Tumba de la consorte»'),flag('mausoleum','Leo «Mausoleo del pretor»')],
      hint:'Desde el transportador revisa los entrantes del borde. Busca también un recinto vallado en el interior. El orden de las tumbas cambia.',
      advice:s=>{
        if(s.tomb&&s.mausoleum)return 'Ambas entradas localizadas. Comprueba los dos fragmentos antes de volver a la puerta de Lachlann.';
        if(s.tomb)return 'Tumba localizada. Busca el rótulo del Mausoleo en los tramos sin explorar. No tiene por qué estar enfrente.';
        if(s.mausoleum)return 'Mausoleo localizado. Para la Tumba revisa también los recintos vallados interiores.';
        if(s.control)return 'Comprueba si hay un rótulo de entrada. Hay controles sin tumba y libros alejados de los accesos.';
      }
    },
    {
      id:'mausoleum',act:1,name:'Mausoleo del pretor',goal:'Draven',
      source:'g1_8 · Definitiv Guide · Mobalytics',
      origin:'desde la rueda',
      questions:[['entry','Desde la rueda de cuatro salidas, ¿dónde queda la entrada de la zona?',compass],opening],
      candidates:across,
      hint:'Localiza la sala circular y recuerda por dónde entraste. La posición de la tumba exterior no sirve aquí.',
      blocked:'Vuelve a la rueda. Explora las salidas laterales y comprueba el contorno de las salas.',
      advice:()=> 'Prueba el paso opuesto desde la rueda. Busca el contorno de la sala de Draven. Si no encaja, prueba un lateral.'
    },
    {
      id:'tomb',act:1,name:'Tumba de la consorte',goal:'Asinia',
      source:'g1_9 · Definitiv Guide · Mobalytics · campo',
      questions:[flag('nook','Distingo un entrante inicial'),flag('break','Veo un hueco en la pared lisa'),
        flag('twice','Veo dos rótulos del Cementerio')],
      hint:'Compara el corredor central con los laterales. La sala puede quedar en el interior.',
      advice:s=>s.twice?'Usa el transportador para distinguir la entrada. Si la misión pide regresar, comprueba el otro acceso al Cementerio.':
        s.break?'Comprueba el hueco antes de seguir el muro. Si no lleva a la sala, vuelve al corredor central.':
        s.nook&&'Explora primero el lado del entrante. Si el muro sigue liso y sin accesos, revisa las salas interiores.'
    },
    {
      id:'vastiri',act:2,name:'Alrededores del Vastiri',goal:'Cañón de acceso al jefe',
      source:'g2_1 · Mobalytics II · Definitiv Guide',
      questions:[['entry','¿Cómo sales del poblado?',{NE:'Arriba a la derecha',NO:'Arriba a la izquierda'}],
        ['edge','¿Hacia dónde se abre el borde del transportador?',{NE:'Arriba a la derecha',NO:'Arriba a la izquierda'}],
        opening],
      // Two independent questions about the first stretch, not a census of layouts.
      candidates:['NE','NO'].flatMap(pass=>[{entry:pass,pass},{edge:pass,pass}]),
      hint:'Compara el camino del poblado con el borde del transportador. Si discrepan, busca el cañón sin asumir un lado.',
      advice:s=>'Mantén la pared a tu '+(s.entry==='NE'?'derecha':'izquierda')+' al salir. Busca un recodo en ángulo recto de anchura regular. Si no aparece, revisa el otro lado.'
    },
    {
      id:'quarry',act:2,name:'Cantera Mawdun',goal:'Mina Mawdun',
      source:'g2_10_1 · Mobalytics II',
      questions:[flag('open','Ya crucé a la segunda explanada'),flag('bridge','Veo otro puente y un control')],
      hint:'Busca un puente que conecte dos espacios amplios. Si acaba en un callejón, retrocede.',
      advice:s=>s.open&&(s.bridge?'Comprueba el rótulo de la Mina al otro lado. Si falta, vuelve a la explanada.':
        'Busca el siguiente puente junto a un punto de control.')
    },
    {
      id:'titans',act:2,name:'Valle de los titanes',goal:'La gruta del titán',
      source:'g2_6 · Mobalytics II',
      questions:[flag('edge','Ya recorrí el borde exterior'),flag('seals','Activé los tres sellos')],
      hint:'Busca los tres sellos por el perímetro. El transportador y el medallón son referencias de otro objetivo.',
      advice:s=>s.seals?'Busca el acceso a la gruta. Si sigue cerrado, comprueba los sellos.':
        s.edge&&'Si falta un sello, recorre el borde interior del cañón inaccesible.'
    },
    {
      id:'marsh',act:3,name:'Ciénaga de arena',goal:'Campamento del zigurat',
      source:'g3_1 · Mobalytics III',...orient('la entrada','la entrada al campamento')
    },
    {
      id:'jungle',act:3,name:'Ruinas de la jungla',goal:'Yermo infestado',
      source:'g3_3 · Mobalytics III',...orient('el acceso desde el campamento','la salida al Yermo infestado')
    },
    {
      id:'kin',act:4,name:'Isla del clan',goal:'Madrigueras volcánicas',
      source:'g4_1_1 · Mobalytics IV',...orient('el muelle','las Madrigueras volcánicas')
    },
    {
      id:'warrens',act:4,name:'Madrigueras volcánicas',goal:'Sala del jefe',
      source:'g4_1_2 · Mobalytics IV',
      questions:[flag('dead','El túnel se corta')],
      hint:'Busca un túnel que avance hacia el extremo contrario a la entrada. Los recodos impiden fijar un rumbo recto.',
      advice:s=>s.dead&&'Regresa a la última bifurcación y prueba otra galería hacia el fondo.'
    },
    {
      id:'plaza',act:5,name:'Plaza de los patrones',goal:'Panteón eterno',
      source:'PoE2DB · RaidDEx V',
      questions:[['sign','¿Qué rótulo ves?',{arena:'La gran arena',pantheon:'Panteón eterno'}]],
      hint:'Desde Las cisternas busca la salida al Panteón. La arena es un desvío.',
      advice:s=>s.sign==='arena'?'Regresa a la plaza si quieres seguir la historia. Busca el otro acceso.':
        s.sign&&'Entra al Panteón. Busca el templo de Inocencia antes de continuar hacia las tumbas.'
    },
    {
      id:'pantheon',act:5,name:'Panteón eterno',goal:'Templo de Inocencia',
      source:'PoE2DB · RaidDEx V',
      questions:[flag('ring','Veo ocho estatuas en círculo'),flag('temple','Ya hablé con Inocencia')],
      hint:'Busca el templo. Un círculo de estatuas identifica un desvío opcional.',
      advice:s=>s.temple?'Comprueba el objetivo de misión y busca Las Tumbas Santificadas.':
        s.ring&&'El cofre del centro es opcional. Vuelve al camino del templo para continuar.'
    },
    {
      id:'expanse',act:6,name:'Terreno corrupto',goal:'El sueño de Oriana',
      source:'PoE2DB · PoE2 Forge VI',
      questions:['Doryani','Tavakai','Asala'].map(name=>flag(name,'Ya liberé a '+name)),
      hint:'Busca al Encapuchado junto al transportador central y revisa los accesos a los sueños.',
      advice:s=>{
        if(!Object.keys(s).length)return;
        const missing=['Doryani','Tavakai','Asala'].filter(name=>!s[name]);
        return missing.length?'Comprueba los rescates pendientes de confirmar aquí ('+missing.join(', ')+'). Tras cada sueño vuelve al Terreno corrupto.':
          'Vuelve al Encapuchado y comprueba si se abre el sueño de Oriana. Si sigue cerrado, revisa los diálogos de los rescates.';
      }
    },
    {
      id:'oriana',act:6,name:'El sueño de Oriana',goal:'Dominio de la bestia',
      source:'PoE2DB · PoE2 Forge VI',
      questions:[flag('free','Ya liberé a Oriana')],
      hint:'Busca a Oriana y completa el encuentro. La entrada del sueño no determina el camino interior.',
      advice:s=>s.free&&'Revisa el objetivo de misión y localiza el paso al Dominio de la bestia.'
    }
  ];
  return zones.map(zone=>({revision:1,disabled:false,...zone,
    questions:[...zone.questions,flag('reject','No coincide con mi mapa')]}));
})();
if(typeof module!=='undefined')module.exports=PatternCatalog;
