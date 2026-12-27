// Cuánto daño de cada tipo recibe el enemigo según lo que le haga el ejército. Reglas del 1.0.1; las resistencias de jefe son las que usa Path of Building.
const TIPOS = ['fis', 'fue', 'fri', 'ray', 'cao'], ELEM = ['fue', 'fri', 'ray'];
/* andando: un monstruo raro de mapa, sin que toques nada. jefe: un jefe final, con todo lo que puedas usar.
   maldicion y exposicion: qué parte de su efecto aguantan, porque a raros y a jefes les afecta menos. remata: vida a la que muere con golpe de gracia */
const ESCENAS = { andando: { res: 0, maldicion: .7, uruk: 5, remata: 10 }, jefe: { res: 50, maldicion: .5, uruk: 20, remata: 5 } };
/* e: estado que mantiene el ejército. choque y señal: % de daño recibido; intimida: 10 %, o la parte del tiempo que lo esté; roto: armadura rota, 25 % de daño físico de golpes; uruk: daño físico permanente por romperla; quebradiza: esa armadura rota cuenta también para el hielo;
   expuesto: -30 % a resistencias elementales; debilidad y desesperacion: % que quita la maldición. critico: acumulaciones de debilidad crítica, un 1 % de crítico para todo el que le pega; se cuenta en ejercito.cjs.
   t: lo propio de la tropa. penetra no baja de 0; invierte le da la vuelta a la resistencia elemental */
function recibe(escena, e = {}, t = {}) {
  const k = ESCENAS[escena], comun = (e.choque || 0) + 10 * (e.intimida || 0) + (e.señal || 0);
  let res = k.res - k.maldicion * ((e.debilidad || 0) + (e.expuesto ? 30 : 0)); res = t.invierte ? -res : res > 0 ? Math.max(0, res - (t.penetra || 0)) : res;
  const ele = (1 + comun / 100) * (1 - res / 100);
  return { fis: 1 + (comun + (e.roto ? 25 : 0) + (e.uruk ? k.uruk : 0)) / 100, fue: ele, fri: e.roto && e.quebradiza ? ele * (1 + (comun + 25) / 100) / (1 + comun / 100) : ele, ray: ele, cao: (1 + comun / 100) * (1 + k.maldicion * (e.desesperacion || 0) / 100) };
}
// Vida que el ejército no tiene que quitar: la que remata el golpe de gracia y la que deja reservada Susurros de la carne
const remate = (escena, e) => 1 / (1 - (e.remata ? ESCENAS[escena].remata : 0) / 100 - (e.reservada || 0) / 100);
module.exports = { TIPOS, ELEM, ESCENAS, recibe, remate };
