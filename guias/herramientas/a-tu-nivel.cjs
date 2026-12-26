/* «A tu nivel»: el lector dice en qué nivel está y la guía le enseña solo lo de ahora. Junta cuentas que ya existen; la página las reparte con web/guia.js
   cifras: de 1 a 90, el punto de la ruta, tu vida y lo que protege la ropa de esa clase, blanca y buena. Vacía mientras el personaje no sigue esta ruta
   ejercito: la cuenta de «¿Vas bien?» en todos los niveles hasta mapas, y las de mapas y del final. objetos: por etapa, de más a menos daño, con el nivel desde el que se llevan */
const { NOMBRE, pasivas, defensas } = require('./defensa.cjs'), { subida, deEtapa } = require('./subida.cjs'), { builds } = require('./plan-calculo.cjs');
const HASTA = 90, ETAPAS = { campana: 1, mapas: 65, final: 87 }, SUBIENDO = Array.from({ length: ETAPAS.mapas - 1 }, (_, i) => i + 1), K = ['A', 'V', 'E'];
function aTuNivel(b, ropa) {
  const { cambio = {}, clase } = builds[b.id], monta = clase === 'Witch' ? 1 : cambio.nivel || 22, dia = cambio.deCero ? monta : 1, con = K.filter(k => ropa.includes(k));
  const cifras = Array.from({ length: HASTA }, (_, i) => { const n = i + 1; if (n < dia) return []; const [a, z] = [0, 1].map(q => defensas(b, n, ropa, q)); return [pasivas(b, n).length, a.vida, ...con.flatMap(k => [a[k], z[k]])].map(Math.round); });
  // Hasta el día en que montas el ejército vas con tu arma, y estas piezas no te sirven. La Cazadora sí necesita antes Amanecer envolvente
  const pieza = (f, e) => ({ n: Math.max(f.nivel || 1, ETAPAS[e], clase === 'Huntress' && f.en === 'Enfolding Dawn' ? 1 : monta), es: f.es, pierde: f.pierde });
  return {
    clase, dia, cifras, defensas: con.map(k => NOMBRE[k].toLowerCase()), ejercito: [...subida(b.id, b.ev.seq, SUBIENDO), deEtapa(b.id, b.ev, 'mapas', ETAPAS.mapas), deEtapa(b.id, b.ev, 'final', ETAPAS.final)], pasos: b.t.campana,
    objetos: Object.fromEntries(Object.keys(ETAPAS).map(e => [e, b.lista[e].filas.filter(f => f.clase !== 'engarce' && f.pierde && !f.lujo).map(f => pieza(f, e))]))
  };
}
module.exports = { aTuNivel };
