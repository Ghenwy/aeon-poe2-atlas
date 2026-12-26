// Atlas editorial del recorrido base. No contiene coordenadas del cliente.
// Referencias y condiciones de uso en docs/atlas.md.
'use strict';
const Act1 = (() => {
  const zones = [
    ['bank','La orilla del río','The Riverbank','Sigue la orilla hasta la entrada del campamento.', 'town'],
    ['town','Campamento de Sierraclara','Clearfell Encampment','Habla con los personajes que tengan misiones al regresar. La ruta de aquí parte a pie.', 'clear'],
    ['clear','Sierraclara','Clearfell','Busca el claro del ritual. Los cánticos pueden ayudarte a localizar a Beira.', 'wood','mud'],
    ['mud','Lodazal','Mud Burrow','Ramal sin salida. Regresa a Sierraclara al terminar.', 'clear'],
    ['wood','El bosque singular','The Grelwood','El río sirve de referencia para localizar el valle rojo. Busca raíces luminosas para orientarte hacia el árbol y setas naranjas para el enredo.', 'red','tangle'],
    ['red','El valle rojo','The Red Vale','Haz una vuelta por el perímetro. Si falta un obelisco, revisa el interior junto al río.', 'wood'],
    ['tangle','El enredo sombrío','The Grim Tangle','Prueba el lado opuesto al de entrada. Las galerías que se ensanchan suelen indicar el avance.', 'cemetery'],
    ['cemetery','Cementerio de los eternos','Cemetery of the Eternals','Explora los dos laterales. El orden de las tumbas puede variar entre instancias.', 'hunt','tomb','mausoleum'],
    ['tomb','Tumba de la consorte','Tomb of the Consort','Explora primero los corredores centrales hacia el fondo. Vuelve al cementerio con el fragmento.', 'cemetery'],
    ['mausoleum','Mausoleo del pretor','Mausoleum of the Praetor','Busca la rueda del suelo. Prueba a continuar desde la entrada atravesando esa referencia.', 'cemetery'],
    ['hunt','Terrenos de caza','Hunting Grounds','Las huellas de sangre pueden llevar al cuervo. Las señales del camino apuntan a las granjas. Para Villafrey explora más allá del ritual central.', 'farms','frey'],
    ['frey','Villafrey','Freythorn','Si encuentras primero el gran altar, fíjate en los remolinos oscuros que sugieren dónde quedan rituales.', 'hunt'],
    ['farms','Tierras de cultivo de Ogham','Ogham Farmlands','Busca carros que cierren el camino cerca de la casa de Una. Revisa la caja en el interior.', 'village'],
    ['village','Pueblo de Ogham','Ogham Village','Localiza la señal del yunque para encontrar el paso estrecho hacia el taller.', 'walls'],
    ['walls','Las murallas de la mansión','The Manor Ramparts','Busca las escaleras del patíbulo en el borde de la zona.', 'manor'],
    ['manor','Mansión de Ogham','Ogham Manor','Antes de bajar a buscar al conde, revisa la primera planta y lee el salmo.', null]
  ].map(([id,es,en,clue,next,...branches])=>({id,es,en,clue,next,branches}));
  const types={spirit:'Espíritu',passive:'Pasivas',bonus:'Vida y resistencias',story:'Campaña',boss:'Jefes opcionales',side:'Secundarias',poi:'Hallazgos'};
  const goals=[
    ['miller','bank','story','El molinero hinchado','Derrota al jefe que custodia el paso al campamento.'],
    ['renly','town','story','Habla con Renly','Recoge la primera recompensa de campaña.'],
    ['beira','clear','bonus','Beira, de la manada putrefacta','Usa el objeto que deja Beira y comprueba la resistencia en tu personaje.','+10 % de resistencia al hielo'],
    ['stash','clear','poi','Campamento misterioso','Busca una hoguera y abre el alijo abandonado.'],
    ['devourer','mud','side','El devorador','Completa el encargo de limpiar el lodazal y vuelve al campamento para cobrarlo.'],
    ['witch','wood','boss','Areagne, la Bruja olvidada','Revisa también el caldero dentro de la cabaña.'],
    ['bramble','wood','boss','El Horror de espinas','Busca el círculo de zarzas. La entrada se cierra durante el encuentro.'],
    ['obelisks','red','story','Los tres obeliscos y el rey del óxido','Recupera las tres piezas y consigue las púas rúnicas de Renly antes de volver al árbol.'],
    ['tree','wood','story','El árbol de las almas','Usa las tres púas en los sellos del árbol. Libera al encapuchado y pide ayuda a Una para las raíces.',null,['obelisks']],
    ['ervig','tangle','boss','Ervig, el Druida putrefacto','Encuentro opcional en las galerías.'],
    ['asinia','tomb','story','Asinia, la consorte del pretor','Recoge su fragmento de llave.'],
    ['draven','mausoleum','story','Draven, el Pretor eterno','Recoge el otro fragmento de llave.'],
    ['gate','cemetery','story','La puerta y Lachlann','Reúne ambas piezas, abre la puerta y derrota a Lachlann. Entrega el anillo en el campamento.',null,['asinia','draven']],
    ['crow','hunt','passive','El cuervo repicador','Busca una empalizada. Usa el libro de especialización tras el combate.','+2 pasivas de set de armas'],
    ['treant','hunt','poi','Ritual driádico','Revisa los árboles del perímetro para encontrar el ritual.'],
    ['altars','frey','story','Tres altares de ritual','Purifica los tres altares menores antes de volver al principal.'],
    ['spirit','frey','spirit','El rey de las nieblas','Activa el gran altar, derrota al rey y consume el cráneo. Confirma la mejora en la ficha del personaje.','+30 de espíritu',['altars']],
    ['lute','farms','passive','El laúd de Una','Recupera el laúd de la cabaña y entrégaselo a Una en el campamento.','+2 pasivas de set de armas'],
    ['smith','village','side','Las herramientas de Renly','Recoge las herramientas del taller y entrégalas para desbloquear el banco de reciclaje.'],
    ['executioner','village','story','El verdugo','Tras derrotarlo, sube al cadalso y acciona la palanca.'],
    ['gallows','walls','poi','El patíbulo','Inspecciona la horca en lo alto de las escaleras.'],
    ['candle','manor','bonus','Cirio, el Ritual viviente','Lee el salmo de la planta de entrada y comprueba la bonificación después del combate.','+20 de vida máxima'],
    ['count','manor','story','El conde Geonor','Desciende a la arena. Vuelve al campamento y habla con el encapuchado.']
  ].map(([id,zone,type,title,detail,reward,requires=[]])=>({id,zone,type,title,detail,reward,requires}));
  const atlas=Object.fromEntries(zones.map(z=>[z.id,z]));
  const entries=Object.fromEntries(goals.map(g=>[g.id,g]));
  const critical=goals.filter(g=>g.reward).sort((a,b)=>Number(b.id==='spirit')-Number(a.id==='spirit'));
  return {zones,types,goals,atlas,entries,critical};
})();
if(typeof module!=='undefined') module.exports=Act1;
