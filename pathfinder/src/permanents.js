'use strict';
// Every permanent reward of the campaign: what it is, where, how and what it
// gives. Checked against game 1.0.1. Sources and open doubts in docs/mejoras.md.
// Names in Spanish are the ones the game shows. No data of the player here.
const Permanents=(()=>{
  const patch='1.0.1';
  const points='+2 pasivas de set de armas';
  const use='Usa el libro de especialización con clic derecho.';
  const unsure='Las guías no coinciden en si se puede cambiar después. Elige como si no se pudiera.';
  // act, zone (scheme), area (code in Client.txt), id and what it gives.
  // needs: earlier tasks. claim: where it is collected if not in that area.
  // tree: node of GGG's own passive tree export that carries the reward.
  const list=[
    {act:1,zone:'clear',area:'G1_2',id:'beira',type:'resistance',value:10,gain:'+10 % de resistencia al hielo',tree:34570,
      source:'Beira, de la manada putrefacta',page:'Clearfell',boss:true,
      how:['Derrota a Beira en el claro del ritual.','Usa la Cabeza del Lobo de invierno con clic derecho.']},
    {act:1,zone:'hunt',area:'G1_11',id:'crow',type:'passive',value:2,gain:points,
      source:'El cuervo repicador',page:'Hunting_Grounds',boss:true,
      how:['Derrota al cuervo repicador tras la empalizada.',use]},
    {act:1,zone:'frey',area:'G1_12',id:'spirit',type:'spirit',value:30,gain:'+30 de espíritu',tree:46213,needs:['altars','king'],
      source:'El rey de las nieblas',page:'Freythorn',boss:true,side:true,
      how:['Purifica los tres altares de Villafrey.','Activa el gran altar y derrota al rey.','Rompe el cráneo con brotes de gemas con clic derecho.']},
    {act:1,zone:'farms',area:'G1_13_1',id:'lute',type:'passive',value:2,gain:points,
      source:'El laúd perdido',page:'Ogham_Farmlands',claim:{area:'G1_town',text:'Entrega el laúd a Una en el Campamento de Sierraclara'},
      how:['Recoge el laúd en la cabaña de Una.','Llévaselo a Una al campamento.',use]},
    {act:1,zone:'manor',area:'G1_15',id:'candle',type:'life',value:20,gain:'+20 de vida máxima',tree:17386,
      source:'Cirio, el Ritual viviente',page:'Ogham_Manor',boss:true,
      how:['Lee el salmo de la planta de entrada y derrota a Cirio.','Usa la esencia del ritual viviente con clic derecho.']},

    {act:2,zone:'keth',area:'G2_4_1',id:'kabala',type:'passive',value:2,gain:points,
      source:'Kabala, Reina constrictora',page:'Keth',boss:true,
      how:['Busca el foso de Kabala en Keth. No está en el camino a La ciudad perdida.','Derrótala y recoge el libro.',use]},
    {act:2,zone:'titans',area:'G2_6',id:'medallion',type:'charm',value:1,gain:'+1 espacio para viales y una mejora de viales',tree:22820,
      source:'Promesas antiguas',page:'Valley_of_the_Titans',swap:'Se puede cambiar volviendo al altar.',
      how:['Consigue la reliquia del clan de Kabala. La sueltan los monstruos de Keth.',
        'Consigue la reliquia del Clan del sol. La sueltan los saqueadores de La llanura de huesos.',
        'Coloca las dos en el altar del medallón y elige un clan.'],
      options:[['Clan de Kabala','Cargas de viales ganadas aumentadas un 30 %'],
        ['Clan del sol','Duración del efecto de los viales aumentada un 30 %']]},
    {act:2,zone:'deshar',area:'G2_8',id:'letter',type:'passive',value:2,gain:points,
      source:'El precio de la tradición',page:'Deshar',claim:{area:'G2_town',text:'Entrega la carta a Shambrin en la caravana'},
      how:['Registra la base de las torres de Deshar hasta encontrar un cadáver reciente.','Recoge la última carta.',
        'Dásela a Shambrin en la caravana, no a Zarka ni a Asala.',use]},
    {act:2,zone:'spires',area:'G2_9_2',id:'garukhan',type:'resistance',value:10,gain:'+10 % de resistencia al rayo',tree:49308,
      source:'Hermanas de Garukhan',page:'The_Spires_of_Deshar',
      how:['Busca el santuario de las Hermanas en Las torres de Deshar.','Actívalo. No deja ningún objeto.']},
    {act:2,zone:'sekhemas',area:'Sanctum_1_Foyer_1',id:'sekhemas',type:'ascendancy',value:2,gain:'Ascendencia y 2 puntos',needs:['balbala'],
      source:'Ascenso al poder',page:'Ascent_to_Power',boss:true,side:true,
      how:['Derrota a Balbala en El pasaje de la traidora y recoge su barya.','Viaja a la Prueba de las sekhemas con el Mapa del desierto.',
        'Completa la prueba y usa el Altar de ascendencia.']},

    {act:3,zone:'jungle',area:'G3_3',id:'silver',type:'passive',value:2,gain:points,
      source:'Puñoplateado poderoso',page:'Jungle_Ruins',boss:true,
      how:['Derrota a Puñoplateado en las Ruinas de la jungla.',use]},
    {act:3,zone:'venom',area:'G3_4',id:'venom',type:'choice',gain:'Un elixir a elegir entre tres',tree:52660,
      source:'Los muertos reptantes',page:'The_Venom_Crypts',side:true,swap:unsure,
      claim:{area:'G3_town',text:'Entrega el veneno a Servi en el Campamento del zigurat'},
      how:['Registra el cadáver de Las criptas venenosas y recoge su veneno.','Llévaselo a Servi, elige un elixir y bébelo.'],
      options:[['De piedra','Umbral de aturdimiento aumentado un 25 %'],
        ['Del velo','Umbral de los estados alterados elementales aumentado un 30 %'],
        ['De claridad','Regeneración de maná aumentada un 25 %']]},
    {act:3,zone:'machinery',area:'G3_6_1',id:'jaw',type:'resistance',value:10,gain:'+10 % de resistencia al fuego',tree:49123,
      source:'Quijada negra, el Remanente',page:'Jiquanis_Machinarium',boss:true,
      how:['Abre su sala con un núcleo de alma pequeño.','Derrota a Quijada negra.','Usa El núcleo de llamas con clic derecho.']},
    {act:3,zone:'azak',area:'G3_7',id:'ignagduk',type:'spirit',value:30,gain:'+30 de espíritu',tree:14354,needs:['witch3'],
      source:'Ignagduk, la Bruja del pantano',page:'The_Azak_Bog',boss:true,side:true,
      how:['Entra en El pantano de los azak desde Los canales de Matlan.','Derrota a Ignagduk.',
        'Rompe el cráneo con desechos de gemas con clic derecho.']},
    {act:3,zone:'chaos',area:'G3_10_Airlock',id:'chaos',type:'ascendancy',value:2,gain:'2 puntos de ascendencia',needs:['chimera'],
      source:'Las pruebas de Caos',page:'The_Trials_of_Chaos',boss:true,side:true,
      how:['Derrota a la Quimera de los Humedales y recoge el ultimátum inscrito.','Llévalo a El templo de Caos y colócalo en la ofrenda.',
        'Completa los desafíos del Maestro de pruebas.']},
    {act:3,zone:'aggorat',area:'G3_16',id:'aggorat',type:'passive',value:2,gain:points,
      source:'Sacrificio de sangre',page:'Aggorat',
      how:['Consigue un corazón sacrificial. Lo sueltan los goliats vaal de Utzaal y Aggorat.',
        'Recoge la daga sacrificial, junto al altar de Aggorat.','Coloca el corazón y sacrifícalo antes de entrar en Las cámaras negras.']},

    {act:4,zone:'kin',area:'G4_1_1',id:'blind',type:'resistance',value:10,gain:'+10 % de resistencia al rayo',verified:false,
      source:'La bestia ciega',page:'Isle_of_Kin',boss:true,
      doubt:'La ficha de la poción lo dice, pero GGG no incluye esta mejora en el árbol de la 1.0.1. Compara tu resistencia antes y después de beberla.',
      how:['Derrota a la Bestia ciega en la arena de la Isla del clan.','Bebe la poción de sulfito con clic derecho.']},
    {act:4,zone:'whakapanu',area:'G4_3_1',id:'lesson',type:'choice',gain:'Una lección de defensa a elegir entre dos',tree:61963,needs:['shark'],
      source:'Medicina tribal',page:'Whakapanu_Island',boss:true,swap:unsure,
      claim:{area:'G4_11_1a',text:'Entrega la aleta a Kaimana en Ngakanu o, si ya ha vuelto, en Marca del rey'},
      how:['Derrota al Gran Blanco en la Isla Whakapanu y recoge la aleta de tiburón.','Entrégasela a Kaimana y elige una lección.',
        'Usa la lección con clic derecho.'],
      options:[['De Kaom','Armadura, evasión y escudo de energía aumentados un 30 %'],
        ['De Rakiata','El 15 % de la armadura se aplica al daño elemental, desvío equivalente al 12 % de la evasión y la recarga del escudo empieza un 12 % antes']]},
    {act:4,zone:'journey',area:'G4_2_2',id:'tome',type:'passive',value:2,gain:points,needs:['hartlin','freya'],
      source:'Nieblas oscuras',page:'Dark_Mists',boss:true,side:true,claim:{area:'G4_town',text:'Habla con Tujen en Marca del rey'},
      how:['Derrota al capitán Hartlin en El final del viaje y recoge los lingotes de verisium.',
        'Llévaselos a Dannig, en Marca del rey, y vuelve con las estacas.','Libera a Freya y derrota a Omnifobia.',
        'Habla con Tujen en Marca del rey y usa el tomo envuelto en niebla.']},
    {act:4,zone:'eye',area:'G4_4_1',id:'navali',type:'mana',value:5,gain:'Maná máximo aumentado un 5 %',tree:9654,needs:['eye'],
      source:'Descanso de Navali',page:'Eye_of_Hinekora',side:true,
      how:['Libera a Matiki en las Madrigueras volcánicas para poder viajar al Ojo.','Supera las tres pruebas de temple.',
        'Entra en la sala silenciosa y presenta tus respetos ante Navali.']},
    {act:4,zone:'halls',area:'G4_4_2',id:'tawhoa',type:'choice',gain:'+5 de destreza o +5 % de resistencia al rayo',tree:30762,
      source:'Prueba de Tawhoa',page:'Halls_of_the_Dead',side:true,swap:unsure,
      how:['Completa la Prueba de Tawhoa y recoge el tatuaje en blanco.','Entrégalo en el Tótem de Hinekora, elige y úsalo.'],
      options:[['Destreza','+5 de destreza'],['Rayo','+5 % de resistencia al rayo']]},
    {act:4,zone:'halls',area:'G4_4_2',id:'tasalio',type:'choice',gain:'+5 de inteligencia o +5 % de resistencia al hielo',tree:61559,
      source:'Prueba de Tasalio',page:'Halls_of_the_Dead',side:true,swap:unsure,
      how:['Completa la Prueba de Tasalio y recoge el tatuaje en blanco.','Entrégalo en el Tótem de Hinekora, elige y úsalo.'],
      options:[['Inteligencia','+5 de inteligencia'],['Hielo','+5 % de resistencia al hielo']]},
    {act:4,zone:'halls',area:'G4_4_2',id:'ngamahu',type:'choice',gain:'+5 de fuerza o +5 % de resistencia al fuego',tree:7855,
      source:'Prueba de Ngamahu',page:'Halls_of_the_Dead',side:true,swap:unsure,
      how:['Completa la Prueba de Ngamahu y recoge el tatuaje en blanco.','Entrégalo en el Tótem de Hinekora, elige y úsalo.'],
      options:[['Fuerza','+5 de fuerza'],['Fuego','+5 % de resistencia al fuego']]},
    {act:4,zone:'halls',area:'G4_4_2',id:'yama',type:'passive',value:2,gain:points,
      source:'Torneo de los ancestros',page:'Trial_of_the_Ancestors',boss:true,side:true,
      claim:{area:'G4_4_3',text:'Entrega la moneda de plata a Navali en La prueba de los ancestros'},
      how:['Derrota a Yama el Blanco y recoge la moneda de plata.','Cruza el portal y dásela a Navali.','Usa el tatuaje de Hinekora con clic derecho.']},
    {act:4,zone:'prison',area:'G4_5_1',id:'justice',type:'choice',gain:'Recuperación de vida o de maná con frascos aumentada un 30 %',tree:64768,needs:['forael'],
      source:'Diosa de la justicia',page:'Abandoned_Prison',boss:true,swap:'Se puede cambiar volviendo a la estatua.',
      how:['Consigue la llave de la capilla. La sueltan los monstruos de la Prisión abandonada.','Derrota a Forael en la capilla.','Elige en la estatua.'],
      options:[['Vida','Recuperación de vida con frascos aumentada un 30 %'],['Maná','Recuperación de maná con frascos aumentada un 30 %']]},

    {act:5,zone:'cisterns',area:'G5_3_1',id:'supply',type:'life',value:5,gain:'Vida máxima aumentada un 5 %',tree:48343,needs:['nests'],
      source:'Restablecer el suministro',page:'Restoring_the_Supply',claim:{area:'G5_town',text:'Habla con Elwynian en El escondite'},
      how:['Destruye los nidos de cucarachas del molino de agua de Las cisternas.','Vuelve con Elwynian a El escondite.','Bebe el vial misterioso con clic derecho.']},
    {act:5,zone:'arena',area:'G5_6',id:'veronica',type:'passive',value:2,gain:points,needs:['thrax'],
      source:'Querida Veronica',page:'Dear_Veronica',boss:true,side:true,claim:{area:'G5_town',text:'Habla con Cedrus o con Elwynian en El escondite'},
      how:['Invoca a Cedrus en la Plaza de los patrones y habla con él.','Derrota a Thrax en La gran arena y recoge a Veronica.',
        'Habla con Cedrus en El escondite.',use]},
    {act:5,zone:'blight',area:'G5_8_2',id:'gemcrust',type:'spirit',value:40,gain:'+40 de espíritu',tree:55625,needs:['blight'],
      source:'Los infectados',page:'The_Blighted',boss:true,side:true,
      how:['Entra en la Cripta infestada desde Las Tumbas Santificadas.','Destruye el Corazón de la plaga y derrota a la Repugnancia de plaga.',
        'Rompe el cráneo con costra de gemas con clic derecho.']},
    {act:5,zone:'den',area:'G5_4',id:'armando',type:'passive',value:2,gain:points,needs:['den'],
      source:'Placer y dolor',page:'Pleasure_and_Pain',boss:true,side:true,
      how:['Entra en la Casa de placer desde Las haciendas derruidas o La bóveda subterránea.','Derrota a Armando en el Teatro de la carne.',use]},

    {act:6,zone:'oriana',area:'G6_5',id:'orianabook',type:'passive',value:2,gain:points,needs:['oriana'],
      source:'Oriana, la Fracturada',page:'Orianas_Dream',boss:true,
      how:['Libera a Asala, Doryani y Tavakai para abrir El sueño de Oriana.','Derrota a Oriana en la Iglesia de los fracturados.',
        'Espera a que caiga el libro antes de salir.',use]},
    {act:6,zone:'refuge',area:'G_Endgame_Town',id:'doryanibook',type:'passive',value:2,gain:points,needs:['nexus'],
      source:'Legado de los precursores',page:'Legacy_of_the_Precursors',boss:true,
      how:['Derrota a la Bestia en el Nexo de pesadilla.','Viaja a El refugio del zigurat y habla con Doryani.',use]}
  ];
  // What is left once the campaign is over. It has no zone of ours, so nothing
  // here counts in the totals or as left behind. act 7 only keeps it apart.
  const remnant=name=>['Busca en el Atlas una expedición de nivel 78 o más.','Abre un remanente de verisium de diez espacios. Es raro.',
    'Si ofrece la '+name+', elígela, derrota a las oleadas y úsala con clic derecho.'];
  const either='Elige entre la Prueba de las sekhemas y la Prueba de Caos. Con una basta.';
  const after=[
    {id:'ascend3',type:'ascendancy',value:2,gain:'+2 puntos de ascendencia, seis en total',source:'Tercera prueba',page:'Trial_of_the_Sekhemas',boss:true,
      how:[either,'En la primera, completa los tres pisos con una barya de genio de nivel 60 o más.',
        'En la segunda, completa un ultimátum inscrito de diez pruebas.']},
    {id:'ascend4',type:'ascendancy',value:2,gain:'+2 puntos de ascendencia, ocho en total',source:'Cuarta prueba',page:'Trial_of_the_Sekhemas',boss:true,needs:['ascend3'],
      how:[either,'En la primera, completa los cuatro pisos con una barya de genio de nivel 75 o más y derrota a Zarokh, el Temporal.',
        'En la segunda, completa un ultimátum inscrito de diez pruebas, abre la puerta final con los tres destinos y derrota al Maestro de pruebas.']},
    {id:'uhtred',type:'spirit',value:10,gain:'+10 de espíritu',tree:7753,source:'Bendición de Uhtred',page:'Uhtreds_Boon',how:remnant('Bendición de Uhtred')},
    {id:'vorana',type:'resistance',value:5,gain:'+5 % a todas las resistencias elementales',tree:44745,source:'Bendición de Vorana',page:'Voranas_Boon',how:remnant('Bendición de Vorana')},
    {id:'medved',type:'life',value:5,gain:'Vida y maná máximos aumentados un 5 %',tree:57906,source:'Bendición de Medved',page:'Medveds_Boon',how:remnant('Bendición de Medved'),
      why:'Vida y maná que no dependen del equipo.'},
    {id:'olroth',type:'passive',value:1,gain:'+1 pasiva de set de armas',source:'Bendición de Olroth',page:'Olroths_Boon',how:remnant('Bendición de Olroth'),
      why:'Un punto más para el árbol, aparte de los que dan los niveles.'},
    {id:'martyr',type:'passive',value:1,gain:'+1 pasiva',source:'El sitio del elegido',page:'Site_of_the_Chosen',
      why:'Un punto más para el árbol, aparte de los que dan los niveles.',
      how:['Comprueba en la clasificación que alguien de tu liga y modo se haya sacrificado al nivel 100. El 16-12-2026 solo había pasado en la liga normal con comercio.',
        'Llega en el Atlas a El sitio del elegido, al pie de La torre del origen.',
        'Toca la mota que flota en la sala de arriba. No aceptes el sacrificio: borra a tu personaje.']}
  ].map(p=>({act:7,...p}));
  const act1=typeof module==='undefined'?Act1:require('./act1');
  const key=id=>Object.hasOwn(act1.entries,id)?id:'mission.'+id;
  const why={
    spirit:'El espíritu decide cuántos esbirros, auras y habilidades persistentes mantienes.',
    passive:'Dos puntos más para el árbol, aparte de los que dan los niveles.',
    resistance:'Cada acto desde el II te resta otro 10 % de las tres resistencias elementales.',
    life:'Vida que no depende del equipo.',
    mana:'Maná que no depende del equipo.',
    charm:'Los viales se activan solos cuando hacen falta, y así llevas uno más.',
    choice:'Elige según tu build. Solo cuenta una opción a la vez.',
    ascendancy:'Abre tu ascendencia o la hace crecer.'
  };
  for(const p of [...list,...after])Object.assign(p,{key:key(p.id),needs:(p.needs||[]).map(key),verified:p.verified!==false,patch,why:p.why||why[p.type],
    options:(p.options||[]).map(([name,gain])=>({name,gain})),swap:p.swap||'',claim:p.claim||null,
    effort:{boss:!!p.boss,side:!!p.side},link:'https://poe2db.tw/sp/'+p.page});
  const closed=['done','skip','na'];
  const byAct=act=>list.filter(p=>p.act===act);
  const byZone=zone=>list.filter(p=>p.zone===zone);
  const pending=status=>list.filter(p=>!closed.includes(status[p.key]));
  // Only Spirit and passive points add up. The rest are different bonuses.
  function totals(status){
    const sum=(type,rows)=>rows.filter(p=>p.type===type).reduce((n,p)=>n+p.value,0);
    const got=list.filter(p=>status[p.key]==='done');
    return Object.fromEntries(['spirit','passive'].map(type=>[type,{got:sum(type,got),total:sum(type,list)}]));
  }
  return {list,after,key,byAct,byZone,pending,totals};
})();
if(typeof module!=='undefined')module.exports=Permanents;
