// Equipo de referencia por etapa. n = valor medio del modificador; se explica en la página de método.
// electrocutado: parte del tiempo que un solo Mago de tormentas tiene electrocutado al enemigo. Dura 8 segundos, y la probabilidad es un 25 % por cada vez que su daño suma el umbral de un monstruo de ese nivel.
// extra: % del daño que se gana como otro tipo. Caos si no se dice; base 'fis' si solo cuenta el daño físico
const LIDERAZGO = { de: 'Runas de liderazgo', n: 20, como: 'ray', base: 'fis' };
const E = {
  muertos: {
    campana: {
      nivel: [{ de: 'gema a nivel 14', n: -6 }, { de: 'Trenchtimbre', n: 1 }, { de: 'cetro', n: 2 }],
      espiritu: [{ de: 'misiones', n: 70 }, { de: 'cetro', n: 125 }, { de: 'Runa de la floración', n: 28 }], efi: [],
      inc: [{ de: 'cetro', n: 45 }, { de: 'Ofrenda de dolor', n: 45 }], vel: [{ de: 'Ofrenda de dolor', n: 26 }]
    },
    mapas: {
      nivel: [{ de: 'gema a nivel 18', n: -2 }, { de: 'Chober Chaber', n: 2 }, { de: 'cetro', n: 3 }, { de: 'casco', n: 1 }, { de: 'amuleto', n: 2 }],
      espiritu: [{ de: 'misiones', n: 110 }, { de: 'cetro', n: 145 }, { de: 'Chober Chaber', n: 50 }, { de: 'cuerpo', n: 45 }, { de: 'amuleto', n: 40 }],
      electrocutado: .5, efi: [{ de: 'Huesos de Ullr', n: 22, solo: 'muertos' }], extra: [LIDERAZGO], inc: [{ de: 'cetro', n: 80 }, { de: 'ídolo', n: 40 }, { de: 'Ofrenda de dolor', n: 66 }],
      vel: [{ de: 'cetro', n: 11, solo: 'ataque' }, { de: 'Ofrenda de dolor', n: 31 }]
    },
    final: {
      nivel: [{ de: 'Chober Chaber', n: 2 }, { de: 'cetro', n: 4 }, { de: 'casco', n: 2 }, { de: 'amuleto', n: 3 }, { de: 'cinturón', n: 2 }],
      espiritu: [{ de: 'misiones', n: 110 }, { de: 'cetro', n: 163 }, { de: 'Chober Chaber', n: 50 }, { de: 'cuerpo', n: 59 }, { de: 'amuleto', n: 48 }],
      electrocutado: .7, efi: [{ de: 'Huesos de Ullr', n: 25, solo: 'muertos' }, { de: 'Ídolo de Ralakesh', n: 8 }, { de: 'cinturón', n: 8 }],
      inc: [{ de: 'cetro', n: 112 }, { de: 'ídolos', n: 80 }, { de: 'anillo', n: 30 }, { de: 'Ofrenda de dolor', n: 105 }],
      vel: [{ de: 'cetro', n: 15, solo: 'ataque' }, { de: 'anillo', n: 9 }, { de: 'Ofrenda de dolor', n: 45 }], extra: [{ de: 'Evergrasping Ring', n: 20 }, LIDERAZGO]
    }
  },
  zoo: {
    campana: { nivel: [{ de: 'gema a nivel 14', n: -6 }, { de: 'casco', n: 1 }], espiritu: [{ de: 'misiones', n: 70 }, { de: 'cetro', n: 125 }, { de: 'Runa de la floración', n: 28 }], inc: [{ de: 'cetro', n: 45 }], vel: [], arma: [] },
    mapas: {
      nivel: [{ de: 'gema a nivel 18', n: -2 }, { de: 'casco', n: 1 }, { de: 'amuleto', n: 2 }],
      espiritu: [{ de: 'misiones', n: 110 }, { de: "Sylvan's Effigy", n: 160 }, { de: 'cuerpo', n: 45 }, { de: 'amuleto', n: 40 }], efi: [],
      inc: [{ de: "Sylvan's Effigy (objetivo marcado)", n: 75 }, { de: 'Ídolo del primate', n: 40 }], extra: [LIDERAZGO], vel: [], arma: []
    },
    final: {
      nivel: [{ de: 'casco', n: 2 }, { de: 'amuleto', n: 3 }, { de: 'cinturón', n: 2 }],
      espiritu: [{ de: 'misiones', n: 110 }, { de: "Sylvan's Effigy", n: 162 }, { de: 'cuerpo', n: 59 }, { de: 'amuleto', n: 48 }],
      efi: [{ de: 'cinturón', n: 8 }, { de: 'Ídolo de Ralakesh', n: 8 }],
      inc: [{ de: "Sylvan's Effigy (objetivo marcado)", n: 75 }, { de: 'Ídolos del primate', n: 80 }, { de: 'anillo', n: 30 }],
      vel: [{ de: 'anillo', n: 9 }], extra: [{ de: 'Evergrasping Ring', n: 20 }, LIDERAZGO], arma: []
    }
  }
};
const ETAPAS = ['campana', 'mapas', 'final'];
// Las listas se suman; lo demás se sustituye
const mezcla = (a, x) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(x)])) o[k] = Array.isArray(a[k]) || Array.isArray(x[k]) ? [...(a[k] || []), ...(x[k] || [])] : x[k] ?? a[k]; return o; };
// Lo mismo sin lo que aportan esas piezas
const quita = (b, de) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, Array.isArray(v) && k !== 'plan' ? v.filter(x => !de.includes(x.de)) : v]));
const porEtapa = (a, b, c) => e => e === 'campana' ? a : e === 'mapas' ? b : c;
// Equipo de una build en cada etapa: el de referencia, lo que suma la ascendencia (extra) y las tropas (plan)
const etapas = (base, extra, plan) => Object.fromEntries(ETAPAS.map(e => [e, { ...mezcla(E[base][e], (typeof extra === 'function' ? extra(e) : extra) || {}), plan: plan(e) }]));
// Cada gema de asistencia ocupa un engarce: tres en campaña, cuatro en mapas y cinco al final
const engarces = (e, lista) => lista.slice(0, porEtapa(3, 4, 5)(e));
module.exports = { E, ETAPAS, mezcla, quita, porEtapa, etapas, engarces };
