// Perfil de árbol, equipo de referencia y tropas de cada build. Los textos de las guías van en contenido.cjs.
// Las clases ya estudiadas a fondo tienen su propio archivo en clases/. Aquí quedan las que esperan su turno y ya siguen el camino de su clase.
const { E, mezcla, etapas, engarces } = require('./equipo.cjs'), bruja = require('./clases/bruja.cjs'), druida = require('./clases/druida.cjs'), cazadora = require('./clases/cazadora.cjs'), exploradora = require('./clases/exploradora.cjs'), hechicera = require('./clases/hechicera.cjs'), mercenario = require('./clases/mercenario.cjs'), guerrero = require('./clases/guerrero.cjs'), monje = require('./clases/monje.cjs');
const BESTIA = ['Feeding Frenzy II', 'Rage III', 'Rapid Attacks II', 'Heavy Swing', 'Minion Mastery'];
// Nadie empala en el zoo, así que Escisión no cobraría nada
const ENJAMBRE = ['Culling Strike II', "Uruk's Smelting", 'Rage III', 'Overabundance I', 'Brutality II'];
const zoo = e => (e === 'campana' ? ['oso', 'lobos', 'jabali', 'enjambre'] : ['oso', 'zekoa', 'lobazmeri', 'lobos', 'enjambre', 'carronero', 'jabali']).map(t => ({ t, sop: engarces(e, t === 'enjambre' ? ENJAMBRE : BESTIA, t) }));

module.exports = {
  E, etapas, mezcla, otras: { ...druida.otras, ...cazadora.otras, ...exploradora.otras, ...hechicera.otras, ...mercenario.otras, ...guerrero.otras, ...monje.otras },
  builds: {
    ...bruja.builds, ...druida.builds, ...cazadora.builds, ...exploradora.builds, ...hechicera.builds, ...mercenario.builds, ...guerrero.builds, ...monje.builds,
    'duelista-escudero': { clase: 'Duelist', obliga: [8791], vale: [31129], perfil: { fuerza: .5, g: 120, sg: 20, comp: 1, wEsp: .25, wVida: .3, wDef: .5, espiritu: 380 }, equipo: etapas('zoo', {}, () => []) }
  }
};
