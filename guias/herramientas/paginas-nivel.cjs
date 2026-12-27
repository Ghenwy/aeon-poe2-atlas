// Lo que una guía enseña nivel a nivel: la ficha «A tu nivel», que mueve web/guia.js, y la tabla «¿Vas bien?». Los datos vienen de a-tu-nivel.cjs y de subida.cjs
const { retrato } = require('./retratos.cjs'), { NIVELES } = require('./subida.cjs'), { captura } = require('./mejores-espectros.cjs');
const h = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* Mientras subes: el Espíritu y la tropa que tocan a cada nivel. Uno en el que no cambia nada no sale */
const CORTO = { misiones: 'jefes', cetro: 'cetro', 'Amanecer envolvente': 'Amanecer', 'Runa de la floración': 'runa', 'Flujo sagrado': 'viales vacíos', 'nodo del Estratega': 'ascendencia', 'Tributo a Utula': 'ascendencia', 'Voluntad de Beidat': 'ascendencia', 'nodo del Caminante': 'ascendencia', cuerpo: 'armadura', amuleto: 'amuleto', 'Efigie de Sylvan': 'Efigie', 'Chober Chaber': 'Chober', arbol: 'árbol' }, enumera = l => l.join(', ').replace(/, ([^,]*)$/, ' y $1');
// La Runa de la floración baja un punto cada dos niveles. Eso cuenta en los niveles de la tabla; en los demás no, o la ficha tendría el doble de filas para decir lo mismo
const firma = (f, runa) => f.filas.length ? [...f.fuentes.map(x => x.de + (runa || x.de !== 'Runa de la floración' ? x.n : '')), ...f.filas.map(x => ((x.grueso && !x.uno) || x.varios ? x.uds : '') + x.es)].join() : '';
const distintas = (l, sin = {}) => l.reduce((r, f) => { const ya = r.at(-1), runa = NIVELES.includes(f.nivel); return ya && firma(f, runa) === firma(ya, runa) && JSON.stringify(sin[f.nivel]) === JSON.stringify(sin[ya.nivel]) ? r : [...r, f]; }, []), deDonde = f => f.fuentes.map(x => `${CORTO[x.de]}&nbsp;${x.n}`).join(', ');
// Los dos Guerreros que regala el cetro solo se dicen cuando no hay nada más a tu lado
const tropa = f => {
  const con = f.filas.filter(x => !x.grueso && x.t !== 'guerrero' && x.t !== 'osamenta').map(x => (x.varios ? x.uds + ' ' : '') + x.es), cetro = f.filas.some(x => x.t === 'guerrero' && !x.grueso) ? 'los dos Guerreros del cetro' : '';
  return enumera(f.filas.filter(x => x.grueso).map(x => x.uno ? h(x.es) : `<b>${x.uds}</b> ${h(x.es)}`)) + (f.antes ? '<span>con tu arma de subir</span>' : con.length || cetro ? `<span>con ${h(enumera(con) || cetro)}</span>` : '');
};
// La cara de la tropa principal. La que solo hace el papel de otra no tiene: saldría con la de la buena
const cara = f => { const x = f.filas.find(x => x.grueso && !x.provisional); return x ? retrato(x.t, '../') : ''; };
/* Dónde está la criatura que toca y cómo se llega. Las que se tallan o las da la ascendencia no salen aquí
   sin: con quién seguir hasta tener la del pasado. A ella se llega por la historia y no por nivel, y quien ya pasó por allí sin capturarla la espera durante medio acto */
const donde = (f, sin) => f.antes ? '' : f.filas.filter(x => x.grueso).map(x => captura(x.provisional ? x.en : x.t)).filter(Boolean).map((c, i, l) => `<p class="menor">Dónde se ${c.doma ? 'doma' : 'captura'}${l.length > 1 ? ` ${h(c.es)}` : ''}: <b>${h(c.sitio)}</b>. ${c.camino ? h(c.camino.es) + ' ' : ''}${c.ficha ? `<a href="../espectros.html#${c.ficha}">Cuál es${c.camino?.vuelta ? ' y cómo volver' : ''}</a>` : 'Solo hasta que llegues a la tuya.'}</p>${c.camino?.vuelta && sin ? `<p class="menor"><b>¿Aún no has podido?</b> Sigue con tus ${h(sin.es)}: a este nivel te caben ${sin.uds}.${sin.sop.length ? ` En su gema, ${enumera(sin.sop.map(x => `<b data-en="${h(x.en)}">${h(x.es)}</b>`))}.` : ''}</p>` : ''}`).join('');
function niveles(b) {
  const filas = distintas(b.subida), gigante = b.ruta.findIndex(p => p.en === 'Gigantic Following') + 1;
  return `<h4>¿Vas bien? Tu ejército, nivel a nivel</h4>
<p>Lo que te cabe en campaña si sigues la ruta con el equipo de esta guía. ¿Llevas menos? Mira qué Espíritu te falta. Si tu nivel no sale, vale la línea de antes.</p>
<table class="cuentas niveles"><thead><tr><th scope="col">Nivel</th><th scope="col">Espíritu</th><th scope="col">Tu ejército</th></tr></thead><tbody>${filas.map(f => `<tr><th scope="row">${f.nivel}</th><td><b>${f.espiritu}</b><span>${deDonde(f)}</span></td><td>${tropa(f)}</td></tr>`).join('')}</tbody></table>${gigante ? `
<p class="nota">En el punto ${gigante}${gigante > b.ev.N1 ? ', ya en mapas,' : ''} está Seguimiento gigantesco: tus esbirros crecen y pegan más, pero cada uno reserva más. Ese día te caben menos.</p>` : ''}`;
}
// Cuántas asistencias caben y hasta de qué nivel caen sin tallar. Lo mismo que TRAMOS, en equipo.cjs
const CABEN = [['1-15', 'Caben dos asistencias por gema, talladas de una de nivel 1.'], ['16-24', 'Caben dos asistencias por gema, de hasta nivel 2.'], ['25-32', 'Caben tres por gema, de hasta nivel 2. El tercer hueco lo abre un Orbe de joyero menor.'], ['33-44', 'Caben tres por gema, de hasta nivel 3.'], ['45-54', 'Caben cuatro por gema, de hasta nivel 4. El cuarto hueco lo abre un Orbe de joyero superior.'], ['55-64', 'Caben cuatro por gema, de hasta nivel 5.'], ['65-90', 'Caben cinco por gema. El quinto hueco lo abre un Orbe de joyero perfecto.']];
const nombreEn = (x, e) => `<${e} data-va="${x.va}" data-en="${h(x.en)}">${h(x.es)}</${e}>`;
// Las dos listas largas van plegadas: la ficha es lo primero que ves de tu ejército, y con ellas abiertas ocupaba tres pantallas y media de móvil
const engarces = (gemas, id) => `<details class="ancho"><summary>Tus gemas, con las asistencias que caben ya</summary><ul class="engarces">${gemas.map(g => `<li data-va="${g.va}"><b data-en="${h(g.en)}">${h(g.es)}</b>${g.sop.map(x => nombreEn(x, 'span')).join('')}</li>`).join('')}</ul><p class="menor">${CABEN.map(([va, t]) => `<span data-va="${va}">${t}</span>`).join('')} Van por orden: si te faltan huecos, pon las primeras. <a href="#${id}-gemas">Qué hace cada una y con qué se talla</a></p></details>`;
/* Sale solo con JavaScript: sin él, está todo en la tabla de arriba y en «Cómo se juega» */
function aTuNivel(b) {
  if (!b.nivel) return ''; const { clase, dia, cifras, defensas, ejercito, salen, sinCruzar, gemas, pasos, objetos } = b.nivel, primera = ejercito.find(f => f.filas.length);
  const filas = distintas(ejercito, sinCruzar);
  const fila = f => f.filas.length ? `${cara(f)}<p>${tropa(f)}</p>${donde(f, sinCruzar[f.nivel])}<p class="menor">${f.espiritu ? `<b>${f.espiritu}</b> de Espíritu: ${deDonde(f)}` : 'No gastan Espíritu'}. Desde el nivel ${f.nivel}.</p>` : `<p>Hasta el nivel ${primera.nivel} peleas tú. Entonces ${/^\S+s /.test(primera.filas[0].es) ? 'llegan los' : 'llega'} ${h(primera.filas[0].es)}.</p>`;
  return `<section class="bloque a-tu-nivel" id="${b.id}-nivel" data-clase="${clase}" data-dia="${dia}" data-puntos="${b.ruta.length}" data-defensas="${h(defensas.join('|'))}" data-cifras="${h(JSON.stringify(cifras))}" hidden><h3>A tu nivel</h3>
<div class="losa"><div class="paso"><button type="button" class="redondo" data-p="-1" aria-label="Un nivel menos">‹</button><label>Nivel <output>1</output><input type="range" min="1" max="${cifras.length}" value="1"></label><button type="button" class="redondo" data-p="1" aria-label="Un nivel más">›</button></div>
<p class="menor origen"></p>
<div class="ahora-mismo"><div><h4>Qué toca</h4><ol class="toca">${pasos.map(x => `<li data-n="${x.n}">${h(x.t)}${/(primera|segunda|tercera|cuarta) ascendencia/i.test(x.t) ? ` <a href="../manual.html#pruebas">Dónde se hace la prueba</a>` : /\bcompra /i.test(x.t) ? ' <a href="../manual.html#comprar">Dónde se compra</a>' : /forja tu ropa/i.test(x.t) ? ' <a href="#forja">Cómo se hace</a>' : /captura un Fanático/i.test(x.t) ? ' <a href="../espectros.html#fanatico-de-la-chispa">Cuál es y cómo se llega</a>' : ''}</li>`).join('')}</ol></div>
<div><h4>Tu ejército</h4>${filas.map(f => `<div class="tropa-de" data-n="${f.nivel}">${fila(f)}</div>`).join('')}
<details data-va="${primera.nivel}-${cifras.length}"><summary>Cómo sale cada uno</summary><ul class="salen">${salen.map(x => `<li data-va="${x.va}">${h(x.es)}</li>`).join('')}</ul></details></div>
<div><h4>Tú</h4><p class="tu"></p><button type="button" class="enlace" data-ver>Verlo en el árbol</button></div>
<div><h4>Qué llevar</h4>${Object.entries(objetos).map(([e, l]) => `<ul class="llevar" data-etapa="${e}">${l.map(o => `<li data-n="${o.n}">${h(o.es)} <small>−${o.pierde}&nbsp;%</small></li>`).join('')}</ul>`).join('')}<p class="menor">Lo que pierde tu ejército sin cada pieza. <a href="#${b.id}-objetos">Todos los objetos</a></p></div>
${engarces(gemas, b.id)}</div></div></section>`;
}
module.exports = { niveles, aTuNivel, enumera };
