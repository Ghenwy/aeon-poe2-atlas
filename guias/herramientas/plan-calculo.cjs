// Perfil de árbol, equipo de referencia y tropas de cada build. Los textos de las guías van en contenido.cjs.
// Las clases ya estudiadas a fondo tienen su propio archivo en clases/. Aquí quedan las que esperan su turno y ya siguen el camino de su clase.
const { E, mezcla, etapas, porEtapa, engarces } = require('./equipo.cjs'), bruja = require('./clases/bruja.cjs'), druida = require('./clases/druida.cjs');
const BESTIA = ['Feeding Frenzy II', 'Rage III', 'Rapid Attacks II', 'Heavy Swing', 'Minion Mastery'];
// Nadie empala en el zoo, así que Escisión no cobraría nada
const ENJAMBRE = ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Overabundance I', 'Brutality II'];
// El arma viviente no puede morir, y por eso no admite Frenesí voraz. Con Sacrificio de oro pega solo fuego
const VIVIENTE = ['Rapid Attacks II', 'Elemental Armament II', 'Hulking Minions', 'Rage III', 'Culling Strike II'];
const zoo = e => (e === 'campana' ? ['oso', 'lobos', 'jabali', 'enjambre'] : ['oso', 'zekoa', 'lobazmeri', 'lobos', 'enjambre', 'carronero', 'jabali']).map(t => ({ t, sop: engarces(e, t === 'enjambre' ? ENJAMBRE : BESTIA, t) }));

module.exports = {
  E, etapas, mezcla, otras: druida.otras,
  builds: {
    ...bruja.builds, ...druida.builds,
    'cazadora-zoo': { clase: 'Huntress', wDef1: .2, perfil: { comp: 1, wVida: .3 }, obliga: [41861], equipo: etapas('zoo', e => ({ arma: e === 'campana' ? [] : [{ de: 'El equilibrio de la Mórrigan', n: e === 'final' ? 398 : 300, solo: 'comp' }], masEfi: [{ de: 'Relación de confianza', n: 1.3, solo: 'comp' }], efi: [{ de: 'Idolatría', n: e === 'final' ? 12 : 6 }], inc: [{ de: 'Idolatría', n: e === 'final' ? 60 : 30 }, ...(e === 'campana' ? [] : [{ de: 'Ofrenda de dolor', n: e === 'final' ? 95 : 60 }])], vel: e === 'campana' ? [] : [{ de: 'Ofrenda de dolor', n: e === 'final' ? 42 : 30 }] }), zoo) },
    'guerrero-herrero': { clase: 'Warrior', perfil: { comp: 1, fuerza: 1, wVida: .05, wRes: 0, wDef: .5 }, equipo: etapas('zoo', e => ({ arma: [{ de: 'arma propia', n: porEtapa(120, 330, 480)(e), solo: 'comp' }] }), e => [{ t: 'arma', sop: engarces(e, VIVIENTE, 'arma') }]) },
    'duelista-escudero': { clase: 'Duelist', obliga: [8791], vale: [31129], perfil: { fuerza: .5, g: 120, sg: 20, comp: 1, wEsp: .25, wVida: .3, wDef: .5, espiritu: 380 }, equipo: etapas('zoo', {}, () => []) }
  }
};
