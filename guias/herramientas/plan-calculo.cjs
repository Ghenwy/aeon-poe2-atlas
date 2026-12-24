// Perfil de árbol, equipo de referencia y tropas de cada build. Los textos de las guías van en contenido.cjs.
const mu = k => 1 + .07 * k; // Congregación (Muster): 7 % más por cada tipo de no muerto permanente
const AUX = {
  bruto: 1.35 * mu(5) * 1.3 * 1.215 * 1.15, guardia: 1.35 * mu(5) * 1.28 * 1.15 * 1.3, espiritus: 1.35 * mu(5) * 1.25 * 1.2 * 1.1,
  enjambre: 1.3 * 1.215 * 1.15 * 1.1, osamenta: 1.35 * 1.3 * 1.215 * 1.15 * mu(5), tormenta: 1.35 * mu(5) * 1.25 * 1.3,
  comp: 1.35 * 1.3 * 1.215 * 1.15 * 1.1, genio: 1.3 * 1.3 * 1.25 * 1.25
};
// Equipo de referencia por etapa. n = valor medio del modificador; se explica en la página de método.
const E = {
  muertos: {
    campana: {
      nivel: [{ de: 'gema a nivel 14', n: -6 }, { de: 'Trenchtimbre', n: 1 }, { de: 'cetro', n: 2 }],
      espiritu: [{ de: 'misiones', n: 70 }, { de: 'cetro', n: 125 }], efi: [],
      inc: [{ de: 'cetro', n: 45 }, { de: 'Ofrenda de dolor', n: 45 }], vel: [{ de: 'Ofrenda de dolor', n: 26 }], cd: [{ de: 'asistencia', n: 20 }]
    },
    mapas: {
      nivel: [{ de: 'gema a nivel 18', n: -2 }, { de: 'Chober Chaber', n: 2 }, { de: 'cetro', n: 3 }, { de: 'casco', n: 1 }, { de: 'amuleto', n: 2 }],
      espiritu: [{ de: 'misiones', n: 110 }, { de: 'cetro', n: 145 }, { de: 'Chober Chaber', n: 50 }, { de: 'cuerpo', n: 45 }, { de: 'amuleto', n: 40 }],
      efi: [{ de: 'Huesos de Ullr', n: 22, solo: 'muertos' }], extra: [{ de: 'Runas de liderazgo', n: 10 }], inc: [{ de: 'cetro', n: 80 }, { de: 'ídolo', n: 40 }, { de: 'Ofrenda de dolor', n: 66 }],
      vel: [{ de: 'cetro', n: 11 }, { de: 'Ofrenda de dolor', n: 31 }], cd: [{ de: 'asistencia', n: 30 }]
    },
    final: {
      nivel: [{ de: 'Chober Chaber', n: 2 }, { de: 'cetro', n: 4 }, { de: 'casco', n: 2 }, { de: 'amuleto', n: 3 }, { de: 'cinturón', n: 2 }],
      espiritu: [{ de: 'misiones', n: 110 }, { de: 'cetro', n: 163 }, { de: 'Chober Chaber', n: 50 }, { de: 'cuerpo', n: 59 }, { de: 'amuleto', n: 48 }],
      efi: [{ de: 'Huesos de Ullr', n: 25, solo: 'muertos' }, { de: 'Ídolo de Ralakesh', n: 8 }, { de: 'cinturón', n: 8 }],
      inc: [{ de: 'cetro', n: 112 }, { de: 'ídolos', n: 80 }, { de: 'anillo', n: 30 }, { de: 'Ofrenda de dolor', n: 105 }],
      vel: [{ de: 'cetro', n: 15 }, { de: 'anillo', n: 9 }, { de: 'Ofrenda de dolor', n: 45 }], extra: [{ de: 'Evergrasping Ring', n: 20 }, { de: 'Runas de liderazgo', n: 10 }], cd: [{ de: 'asistencia', n: 30 }]
    }
  },
  zoo: {
    campana: { nivel: [{ de: 'gema a nivel 14', n: -6 }, { de: 'casco', n: 1 }], espiritu: [{ de: 'misiones', n: 70 }, { de: 'cetro', n: 125 }], inc: [{ de: 'cetro', n: 45 }], vel: [], arma: [] },
    mapas: {
      nivel: [{ de: 'gema a nivel 18', n: -2 }, { de: 'casco', n: 1 }, { de: 'amuleto', n: 2 }],
      espiritu: [{ de: 'misiones', n: 110 }, { de: "Sylvan's Effigy", n: 160 }, { de: 'cuerpo', n: 45 }, { de: 'amuleto', n: 40 }], efi: [],
      inc: [{ de: "Sylvan's Effigy (objetivo marcado)", n: 75 }], extra: [{ de: 'Ídolo del adulador', n: 20, solo: 'comp' }, { de: 'Runas de liderazgo', n: 17 }], vel: [], arma: []
    },
    final: {
      nivel: [{ de: 'casco', n: 2 }, { de: 'amuleto', n: 3 }, { de: 'cinturón', n: 2 }],
      espiritu: [{ de: 'misiones', n: 110 }, { de: "Sylvan's Effigy", n: 162 }, { de: 'cuerpo', n: 59 }, { de: 'amuleto', n: 48 }],
      efi: [{ de: 'cinturón', n: 8 }, { de: 'Ídolo de Ralakesh', n: 8 }],
      inc: [{ de: "Sylvan's Effigy (objetivo marcado)", n: 75 }, { de: 'Ídolo del primate', n: 40 }, { de: 'anillo', n: 30 }],
      vel: [{ de: 'anillo', n: 9 }], extra: [{ de: 'Evergrasping Ring', n: 20 }, { de: 'Ídolo del adulador', n: 20, solo: 'comp' }, { de: 'Runas de liderazgo', n: 17 }], arma: []
    }
  }
};
const mezcla = (a, x) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(x)])) o[k] = Array.isArray(a[k]) || Array.isArray(x[k]) ? [...(a[k] || []), ...(x[k] || [])] : x[k] ?? a[k]; return o; };
const etapas = (base, extra, plan) => Object.fromEntries(['campana', 'mapas', 'final'].map(e => [e, { ...mezcla(E[base][e], (typeof extra === 'function' ? extra(e) : extra) || {}), plan: plan(e) }]));
// ofrendas: 1 si la build mantiene dos ofrendas distintas. limBase y wLim: +1 al límite de temporales vale cerca de un 2 %
const P0 = { g: 330, sg: 65, eg: 41, lg: 48, cdg: 30, espiritu: 430, ofrendas: 1, fis: .5, wEsp: .75, limBase: 17, wLim: .34 }, UNA = { ...P0, ofrendas: 0 };
const hueste = e => [
  { t: 'enjambre', aux: AUX.enjambre }, { t: 'guerrero', n: 2, aux: AUX.bruto }, ...(e === 'campana' ? [] : [{ t: 'clerigo', n: 1 }]), { t: 'osamenta', aux: AUX.osamenta },
  ...(e === 'campana' ? [{ t: 'tirador', n: 'resto', aux: 2.4 }] : [{ t: 'tormenta', n: 2, aux: AUX.tormenta, ordenes: .5 }, { t: 'bruto', n: 1, aux: AUX.bruto }, { t: 'guardia', n: 'resto', aux: AUX.guardia }])
];
const conEspiritus = e => { const h = hueste(e); return [h[0], { t: 'espiritus', aux: AUX.espiritus }, ...h.slice(1)]; };
const CHOQUE = { de: 'electrocución de los magos', n: 1.2 }, porEtapa = (a, b, c) => e => e === 'campana' ? a : e === 'mapas' ? b : c;
const zoo = e => e === 'campana' ? [{ t: 'oso', aux: 2 }, { t: 'lobos', aux: 2.2 }, { t: 'jabali', aux: 2.2 }, { t: 'enjambre', aux: 1.6 }] : [{ t: 'oso', aux: AUX.comp }, { t: 'lobazmeri', aux: AUX.comp }, { t: 'lobos', aux: AUX.comp }, { t: 'zekoa', aux: AUX.comp }, { t: 'jabali', aux: AUX.comp }, { t: 'carronero', aux: AUX.comp }, { t: 'enjambre', aux: AUX.enjambre }, ...(e === 'final' ? [{ t: 'avispaB', aux: AUX.comp }] : []), { t: 'emboscador', aux: AUX.comp }];

module.exports = {
  AUX, E, etapas, mezcla,
  builds: {
    'bruja-tormenta': { clase: 'Witch', perfil: { ...UNA }, equipo: etapas('muertos', e => ({ espiritu: [{ de: 'Voluntad de Beidat', n: porEtapa(40, 72, 80)(e) }], mas: [CHOQUE] }), conEspiritus) },
    'bruja-liche': { clase: 'Witch', perfil: { ...P0 }, equipo: etapas('muertos', e => ({ extra: [{ de: 'Poder profano', n: porEtapa(30, 40, 48)(e) }], mas: [CHOQUE] }), hueste) },
    'hechicera-genios': { clase: 'Sorceress', perfil: { ...P0, auto: .55, ord: .45, tipos: 6, gc: 120, hechizo: 1 }, equipo: etapas('muertos', {}, e => [...conEspiritus(e), { t: 'ruzhan', aux: AUX.genio, usaOrdenes: 1 }, { t: 'kelari', aux: AUX.genio, usaOrdenes: 1 }, ...(e === 'campana' ? [] : [{ t: 'navira', aux: AUX.genio, usaOrdenes: 1 }])]) },
    'cazadora-zoo': { clase: 'Huntress', wDef1: .2, perfil: { g: 230, sg: 21, eg: 30, lg: 20, comp: 1, wEsp: .7, wVida: .3, espiritu: 380 }, obliga: [41861], equipo: etapas('zoo', e => ({ arma: e === 'campana' ? [] : [{ de: 'El equilibrio de la Mórrigan', n: e === 'final' ? 398 : 300, solo: 'comp' }], masEfi: [{ de: 'Relación de confianza', n: 1.3, solo: 'comp' }], efi: [{ de: 'Idolatría', n: e === 'final' ? 12 : 6 }], inc: [{ de: 'Idolatría', n: e === 'final' ? 60 : 30 }, ...(e === 'campana' ? [] : [{ de: 'Ofrenda de dolor', n: e === 'final' ? 95 : 60 }])], vel: e === 'campana' ? [] : [{ de: 'Ofrenda de dolor', n: e === 'final' ? 42 : 30 }] }), zoo) },
    'exploradora-senda': { clase: 'Ranger', op: { raices: ['Sorceress'] }, N2: 116, perfil: { ...P0 }, equipo: etapas('muertos', { mas: [CHOQUE] }, conEspiritus) },
    'guerrero-titan': { clase: 'Warrior', op: { titan: 1 }, perfil: { ...UNA }, equipo: etapas('muertos', { mas: [CHOQUE] }, conEspiritus) },
    'guerrero-herrero': { clase: 'Warrior', perfil: { g: 200, sg: 30, comp: 1, fuerza: 1, wEsp: .05, wVida: .05, wRes: 0, wDef: .5, espiritu: 300 }, equipo: etapas('zoo', e => ({ arma: [{ de: 'arma propia', n: porEtapa(120, 330, 480)(e), solo: 'comp' }] }), () => [{ t: 'arma', aux: AUX.comp }]) },
    'monje-remanentes': { clase: 'Monk', perfil: { ...P0 }, equipo: etapas('muertos', e => ({ extra: [{ de: 'llamas púrpuras', n: porEtapa(35, 80, 100)(e) }], mas: [CHOQUE] }), conEspiritus) },
    'mercenario-estratega': { clase: 'Mercenary', wDef1: .12, perfil: { g: 260, sg: 40, eg: 16, comp: .5, wEsp: .6, espiritu: 400 }, equipo: etapas('muertos', e => ({ arma: [{ de: 'Mira cómo lo hago yo', n: porEtapa(45, 130, 166)(e) }], inc: [{ de: 'ascendencia', n: 20 }], pctEspiritu: [{ de: 'ascendencia', n: 8 }] }), () => [{ t: 'enjambre', aux: AUX.enjambre, reserva: .5 }, { t: 'espiritus', aux: AUX.espiritus, reserva: .5 }, { t: 'lobos', aux: AUX.comp }, { t: 'guerrero', n: 2, aux: AUX.bruto }, { t: 'osamenta', aux: AUX.osamenta }, { t: 'guardia', n: 'resto', aux: AUX.guardia }]) },
    'mercenario-gemita': { clase: 'Mercenary', wDef1: .12, perfil: { ...P0, wEsp: .4, limBase: 20, wLim: .55, wArea: .3 }, equipo: etapas('muertos', { limite: [{ de: 'anillo', n: 1 }], nivel: [{ de: 'Gemas implantadas', n: 2 }] }, e => [{ t: 'osamenta', aux: AUX.osamenta * 1.1, uso: .8 }, { t: 'zombi', aux: AUX.osamenta }, ...conEspiritus(e).filter(x => x.t !== 'osamenta')]) },
    'druida-oraculo': { clase: 'Druid', op: { oraculo: 1 }, N2: 112, perfil: { ...UNA, auto: .7, ord: .3, tipos: 6, gc: 60, ele: .3 }, equipo: etapas('muertos', { mas: [CHOQUE] }, e => conEspiritus(e).map(x => x.t === 'tormenta' ? { ...x, n: 3, ordenes: 1 } : x)) },
    'druida-chaman': { clase: 'Druid', maji: 1, perfil: { ...UNA }, equipo: etapas('muertos', e => ({ espiritu: [{ de: 'Flujo sagrado', n: porEtapa(80, 120, 120)(e) }], mas: [CHOQUE], ...(e === 'campana' ? {} : { extra: [{ de: 'Ídolo del adulador', n: 20 }], inc: [{ de: 'Ídolo del adulador en lugar de uno del primate', n: -40 }, { de: 'Runas de liderazgo', n: 40 }] }) }), conEspiritus) },
    'duelista-escudero': { clase: 'Duelist', obliga: [8791], vale: [31129], perfil: { fuerza: .5, g: 120, sg: 20, comp: 1, wEsp: .25, wVida: .3, wDef: .5, espiritu: 380 }, equipo: etapas('zoo', {}, () => []) },
    'sombra-barrera': { clase: 'Shadow', perfil: { ...P0, wLim: .27 }, equipo: etapas('muertos', { mas: [CHOQUE] }, e => [{ t: 'barrera', uds: porEtapa(6, 12, 16)(e), aux: AUX.genio }, ...conEspiritus(e)]) }
  }
};
