/* Lo propio de cada clase en los presupuestos: lo que solo ella cobra, lo que un ejército suyo no puede dejar de llevar y sus pasos para farmear. Las cuentas son de presupuesto.cjs.
   mano: lo que va en la mano principal, si no es el Timbre. Con un cuarto dato, forjada esas veces. baratas y delCetro: huecos de más. fijas: [hueco, qué, para qué, a quién]
   sueltas: lo que hace falta y no se compra, porque vale cualquiera. sin: cómo queda el ejército si no lo lleva. sigue: las dos armas que vienen después, la segunda forja y la definitiva
   pasos: los de la rareza, si no valen los de todos. caras: lo que compite en la bolsa grande. sinCorrer: sus botas ya llevan otro engarce */
const { conVial } = require('./lista-equipo.cjs'), { mezcla, quita } = require('./equipo.cjs');
// La rareza media de lo mejor que puede traer una pieza desde nivel de objeto 47: un 17,5 % de prefijo, solo en casco, amuleto y anillos, y un 16,5 % de sufijo. Aurseize trae de 40 a 50
const PREFIJO = 17.5, SUFIJO = 16.5, AURSEIZE = 45;
const TALISMAN = { h: 'Segundo set de armas', es: 'Un talismán cualquiera', t: 'Con él saltas con Acometida', sin: q => ({ ...q, plan: q.plan.filter(g => g.t !== 'acometida'), enemigo: { ...q.enemigo, jefe: { ...q.enemigo.jefe, señal: 0 } } }) };

// Lo que solo cobra el Chamán: un hueco de vial vacío, y el efecto chamánico de runas e ídolos. A la Runa de la floración le quedan unos 15 de Espíritu en los primeros mapas
const Druid = {
  baratas: [[['Engarce del mazo', 'Rune of Liberation', { espiritu: 40 }]], [['Engarce de la armadura', 'Rune of the Blossom', { espiritu: 15, efi: 5 }]]], delCetro: [['Engarce del cetro', 'Idol of the Sycophant', { extra: 20 }]],
  sueltas: [TALISMAN, { h: 'Cualquiera', es: 'Cinturón con tres huecos de vial', t: 'Déjalos vacíos', sin: q => conVial(q, 3) }]
};

/* El arma de la Cazadora la pegan sus compañeros: el Equilibrio de Mórrigan les presta un 60 % de su daño medio, con calidad. De los 223 de Corriente traicionera, 178 son de frío. A esos no los suben ni la armadura rota ni el empalamiento, y rinden la mitad.
   Con los Dedos de árbol puestos no caben otros guantes: quien quiera los de la rareza deja la maza por la lanza, que tiene un solo engarce */
const ANILLOS = ['anillo de crítico', 'anillo'], MORRIGAN = 'Equilibrio de Mórrigan', presta = n => ({ arma: { n: .6 * n, solo: 'comp' } }), LANZA = 365;
const Huntress = {
  mano: [['Mano principal', 'Trenchtimbre', { nivel: 1, ...presta(43) }], ['Mano principal', 'Riptide', presta(45 + 178 / 2)], ['Mano principal', "Tyranny's Grip", presta(155), 1], ['Mano principal', "Tyranny's Grip", presta(LANZA), 2]],
  sigue: [['Mano principal', "Tyranny's Grip", presta(LANZA), 2], ['Mano principal', ['Marohi Erqi', 'Treefingers'], presta(752)]], fijas: [['Mano secundaria', "Sylvan's Effigy", 'Sin ella no caben tantas clases de compañero', 'lobazmeri']], sueltas: [TALISMAN], sinCorrer: 1,
  pasos: [
    ['Nada de rareza', '', 0], ['Casco, amuleto y botas', 'Los dos modificadores de rareza en los dos primeros, y uno en las botas.', 2 * (PREFIJO + SUFIJO) + SUFIJO], ['Y un anillo', 'En el sitio de uno de los del Génesis.', PREFIJO + SUFIJO, 'anillo'], ['Y el otro anillo', 'En el sitio del segundo.', PREFIJO + SUFIJO, 'anillo de crítico'],
    ['Y los guantes', 'Aurseize, en el sitio de los Dedos de árbol. Sin ellos no puedes con la maza: en su lugar, Garras de la tiranía forjada dos veces.', AURSEIZE, MORRIGAN, q => ({ ...mezcla(quita(q, ['Runas de liderazgo']), { arma: [{ de: MORRIGAN, ...presta(LANZA).arma }], extra: [{ de: 'Runas de liderazgo', n: 10, como: 'ray', base: 'fis' }] }), enemigo: { ...q.enemigo, siempre: { ...q.enemigo.siempre, choque: 16 } } })]
  ],
  caras: [
    { es: 'Dos anillos del Génesis casi perfectos', d: 'De nivel de objeto 82, con lo más alto en daño, probabilidad de crítico y daño crítico.', pon: q => mezcla(quita(q, ANILLOS), { inc: ANILLOS.map(de => ({ de, n: 30 })), crit: ANILLOS.map(de => ({ de, n: 48 })), danoCrit: ANILLOS.map(de => ({ de, n: 33 })) }) },
    { es: 'Majestad grabada', d: 'En los guantes. Da Fervor a tus compañeros contra lo que señales. Ya cuenta en el ejército final de la guía.', en: ['Carved Majesty'], de: 'Majestad grabada, al señalado', pon: q => mezcla(q, { vel: [{ de: 'Majestad grabada, al señalado', n: 20, solo: 'comp', mano: 1 }] }) }
  ]
};
// La Exploradora lleva los dos anillos del Génesis, así que los de la rareza ocupan su sitio. Los de la bolsa grande juntan los tres sufijos de esbirros
const Ranger = {
  sueltas: [TALISMAN],
  pasos: [
    ['Nada de rareza', '', 0], ['Guantes, casco y amuleto', 'Los guantes, Aurseize. En los otros dos, los dos modificadores de rareza.', AURSEIZE + 2 * (PREFIJO + SUFIJO), 'guantes'], ['Y un anillo', 'En el sitio del de probabilidad de crítico.', PREFIJO + SUFIJO, 'anillo de crítico'],
    ['Y el otro anillo', 'En el sitio del de daño crítico.', PREFIJO + SUFIJO, 'anillo'], ['Y las botas', 'Unas rápidas, en el sitio de los Huesos de Ullr.', SUFIJO, 'Huesos de Ullr']
  ],
  caras: [{ es: 'Dos anillos del Génesis casi perfectos', d: 'De nivel de objeto 82, los dos con daño, velocidad, probabilidad de crítico y daño crítico.', pon: q => mezcla(quita(q, ANILLOS), { inc: ANILLOS.map(de => ({ de, n: 30 })), vel: ANILLOS.map(de => ({ de, n: 9 })), crit: ANILLOS.map(de => ({ de, n: 48 })), danoCrit: ANILLOS.map(de => ({ de, n: 33 })) }) }]
};
module.exports = { PREFIJO, SUFIJO, AURSEIZE, DE_CLASE: { Druid, Huntress, Ranger } };
