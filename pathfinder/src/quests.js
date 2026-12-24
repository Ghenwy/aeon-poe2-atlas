'use strict';
// What the list of missions on screen can prove, ES and EN. Under each mission,
// the opening of a task and the steps the game asks for before it shows that
// task. Naming a place proves nothing: "Entra al Mausoleo" appears as soon as
// its door is found, with both tombs still pending. Left out on purpose: tasks
// repeated before and after a boss, and rewards still to be collected.
const Quests=(()=>{
  const {key}=typeof module==='undefined'?Progress:require('./progress');
  const missions=[
    ['Secretos en la oscuridad','Secrets in the Dark',[
      ['Usa las estacas rúnicas','Use the Rune Spikes','obelisks'],
      ['Usa la última estaca rúnica','Use the Last Rune Spike','obelisks'],
      ['Reúnete con Una en Sierraclara','Meet Una in Clearfell','obelisks tree']]],
    ['Lamentos entre lápidas','Sorrow Among Stones',[
      ['Sigue a Lachlann','Follow Lachlann','asinia draven'],
      ['Acaba con el sufrimiento de Lachlann','End Lachlann\'s Suffering','asinia draven']]],
    ['Altares siniestros','Ominous Altars',[
      ['Derrota al Rey de las nieblas','Defeat the King in the Mists','altars'],
      ['Habla con Finn','Talk to Finn','altars king']]],
    ['El rastro de la corrupción','The Trail of Corruption',[
      ['Habla con Leitis','Talk to Leitis','executioner'],
      ['Habla con la desertora','Talk to the Defector','quarry rudja'],
      ['Obtén el Cuerno de Vastiri','Take the Horn of the Vastiri','seals bones tusk azarian essence grotto ruby'],
      ['Usa el Cuerno de Vastiri','Use the Horn of the Vastiri','seals bones tusk azarian essence grotto ruby horn'],
      ['Pelea para abrirte camino hasta el trono','Fight your way to the Throne','tor'],
      ['Habla con el Encapuchado en el santuario','Speak to the Hooded One in the Shrine','tor dread']]],
    ['La ciudad de los siete ríos','The City of Seven Waters',[
      ['Recoge la Esencia del agua','Pick up the Essence of Water','azarian']]],
    ['Un robo de marfil','A Theft of Ivory',[
      ['Obtén los Colmillos de mastodonte','Pick up the Mastodon Tusks','bones']]],
    ['Una corona de piedra','A Crown of Stone',[
      ['Busca el altar del Rito del fuego','Search for the Rite of Flame altar','seals'],
      ['Recoge el Rubí de fuego','Pick up the Flame Ruby','seals grotto'],
      ['Lleva el Rubí de fuego','Take the Flame Ruby','seals grotto ruby']]],
    ['Legado de los vaal','Legacy of the Vaal',[
      ['Recoge el Núcleo de alma grande','Pick up the Large Soul Core','chimera machines zicoatl'],
      ['Recoge el Ídolo de la puerta del templo','Pick up the Temple Door Idol','chimera machines zicoatl core matlan queen'],
      ['Entra en el portal del tiempo','Enter the Time Portal','chimera machines zicoatl core matlan queen kopec'],
      ['Rescata a Alva','Rescue Alva','chimera machines zicoatl core matlan queen kopec utzaal'],
      ['Habla con Doryani en el Campamento','Speak to Doryani in Ziggurat','chimera machines zicoatl core matlan queen kopec utzaal black']]],
    ['Venganza tribal','Tribal Vengeance',[
      ['Obtén la Lanza fantasmal de Ignagduk','Pick up Ignagduk\'s Ghastly Spear','witch3'],
      ['Habla con Servi','Talk to Servi','witch3']]],
    ['Medicina tribal','Tribal Medicine',[
      ['Recoge la Aleta de tiburón','Pick up the Shark Fin','shark'],
      ['Reúnete con Kaimana','Return to Kaimana','shark']]],
    ['Torneo de los ancestros','Trial of the Ancestors',[
      ['Localiza los Salones de los muertos','Locate the Halls of the Dead','eye'],
      ['Explora los Salones de los muertos','Explore the Halls of the Dead','eye']]],
    ['La búsqueda','The Search',[
      ['Accede a la Excavación','Enter the Excavation','arastas'],
      ['Accede al Lugar de excavación','Enter the Excavated Site','arastas excavation'],
      ['Accede al Corazón de la tribu','Enter the Heart of the Tribe','arastas excavation ngakanu']]],
    ['Restablecer el suministro','Restoring the Supply',[
      ['Acepta la recompensa de Elwynian','Take the Reward from Elwynian','nests'],
      ['Bebe el Vial misterioso','Drink the Mysterious Vial','nests']]],
    ['Querida Veronica','Dear Veronica',[
      ['Encuentra la Gran arena','Locate the Grand Arena','cedrus'],
      ['Acepta el libro de especialización','Take the Book of Specialisation','cedrus thrax']]],
    ['Placer y dolor','Pleasure and Pain',[
      ['Recoge el libro de especialización','Pick up the Book of Specialisation','den']]]
  ];
  // Text of the phrase, its mission and, for a task, the steps it proves.
  const known=missions.flatMap(([es,en,tasks],mission)=>[{text:es,mission},{text:en,mission},
    ...tasks.flatMap(([es,en,steps])=>[es,en].map(text=>({text,mission,steps:steps.split(' ').map(key)})))]);
  // Hits are pairs of line and phrase, from top to bottom. A task counts only
  // under its own mission.
  function proven(hits,status){
    const found=new Set();
    let under;
    for(const [,index] of hits){
      const {mission,steps}=known[index]||{};
      if(!steps)under=mission;
      else if(mission===under)for(const id of steps)if(!['done','skip','na'].includes(status[id]))found.add(id);
    }
    return [...found];
  }
  return {known,phrases:known.map(k=>k.text),proven};
})();
if(typeof module!=='undefined')module.exports=Quests;
