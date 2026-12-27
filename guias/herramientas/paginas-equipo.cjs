// La lista de la compra en las páginas: qué objetos necesita un ejército en cada etapa. Los datos vienen de lista-equipo.cjs ya calculados.
// Las tarjetas usan las piezas comunes de AEON (portal/css/aeon.css): opciones, pieza, pierde, datos, mods, botin y etapas.
const { PRECIOS } = require('./objetos.cjs');
const h = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const y = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + (/^h?[ií]/i.test(l.at(-1)) ? ' e ' : ' y ') + l.at(-1), baja = s => s[0].toLowerCase() + s.slice(1), signo = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' %';
const ETAPA = { campana: ['Campaña', 'Hasta la zona 64.', ' Las cuentas son del nivel 45.'], mapas: ['Mapas', 'Desde la zona 65.', ' Las cuentas son del nivel 65.'], final: ['Final', 'Desde el nivel 85.', ' Las cuentas son con el ejército terminado.'] }, ATRIBUTO = { F: 'Fuerza', D: 'Destreza', I: 'Inteligencia' };

// Cómo lo enseña en el suelo el filtro de su clase. Una armadura, unos guantes o unas botas raras no llevan aviso propio
const CUALQUIERA = { Helm1: 'Cualquier casco', Amulet1: 'Cualquier amuleto' };
function etiqueta(f) {
  const pon = (clase, l) => l.map(x => `<span class="botin ${clase} chico">${h(x)}</span>`).join(' ');
  if (f.clase === 'unico') return pon('unico', [f.base.es]); const bases = (f.bases || []).map(b => b.es);
  return f.clase === 'joya' || (f.bases || []).some(b => / Wombgift$/.test(b.en)) ? pon('runa', bases) : bases.length ? pon('nivel', bases) : /^Cetro/.test(f.es) ? pon('nivel', ['Cualquier cetro']) : CUALQUIERA[f.inv] ? pon('nivel', [CUALQUIERA[f.inv]]) : '';
}
// Un engarce, dentro de la pieza que lo lleva
const engarce = f => `<span class="engarce"><b>${f.n > 1 ? f.n + ' × ' : ''}${h(f.es)}</b>${f.en ? ` <span class="en">${h(f.en)}</span>` : ''}<br>${h(f.efecto[0].toUpperCase() + f.efecto.slice(1))}. ${[f.pierde ? `${signo(-f.pierde)} si falta` : '', f.nivel > 1 ? `desde nivel ${f.nivel}` : '', f.precio ? f.precio.texto + (f.n > 1 ? ' la unidad' : '') : ''].filter(Boolean).map((s, i) => i ? s : s[0].toUpperCase() + s.slice(1)).join(' · ')}${f.clave ? `. ${h(f.clave)}` : f.lujo ? '. Un lujo: déjalo para lo último.' : ''}</span>`;
// Los huecos en los que una etapa no pide nada concreto
const HUECO = { Casco: 'el casco', Armadura: 'la armadura', Guantes: 'los guantes', Botas: 'las botas', Amuleto: 'el amuleto', Anillo: 'el otro anillo', Anillos: 'los anillos', Cinturón: 'el cinturón', 'Mano principal': 'la mano principal', 'Mano secundaria': 'la mano secundaria' };
function tarjeta(f, engarces) {
  const datos = [!f.es.startsWith(f.h) && ['Hueco', h(f.h)], f.nivel > 1 && ['Desde', `nivel ${f.nivel}${f.nivelVenta ? `. Casi todos los que se venden piden ${f.nivelVenta}` : ''}`], f.precio && ['Precio', h(f.precio.texto)], (f.otras || []).length && ['También vale', f.otras.map(o => h(o.es) + (o.v === undefined ? '' : ` (${o.v ? signo(o.v) : 'igual'})`)).join(', ')], engarces.length && ['Engarza', engarces.map(engarce).join(''), 1]].filter(Boolean), suelo = etiqueta(f), solo = !f.pierde && !datos.length && !(f.busca || []).length;
  return `<article class="pieza" style="--r:var(--${f.clase === 'joya' ? 'magico' : f.clase})">${suelo ? `<span>${suelo}</span>` : ''}
<h4>${h(f.es)}${f.en && f.en !== f.es ? ` <span class="en">${h(f.en)}</span>` : ''}</h4>
${f.pierde ? `<p class="pierde" style="--v:${f.pierde}%" title="Lo que pierde tu ejército si vas sin ella"><b>${signo(-f.pierde)}</b></p>\n` : ''}${f.clave ? `<p class="menor">${h(f.clave)}</p>\n` : ''}${datos.length ? `<dl class="datos">${datos.map(([t, d, ancho]) => `<div${ancho ? ' class="ancho"' : ''}><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
` : ''}${(f.busca || []).length ? `<ul class="mods">${f.busca.map(m => `<li>${h(m.t[0].toUpperCase() + m.t.slice(1))}<small>nivel de objeto ${m.o}</small></li>`).join('')}</ul>\n` : ''}${!f.t ? '' : solo ? `<p class="menor">${h(f.t)}</p>` : `<details><summary>Cómo se usa</summary><p class="menor">${h(f.t)}</p></details>`}${(f.bases || []).some(b => / Wombgift$/.test(b.en)) ? '<p class="menor"><a href="../manual.html#genesis">Cómo se consigue</a></p>' : ''}</article>`;
}
// Lo que falta por decir de una etapa: qué cambia más adelante, qué llevar en los demás huecos y cuánto suma todo
function pieDeEtapa({ filas, luego, resto, faltan, total }) {
  const lujos = filas.filter(f => f.lujo), atr = Object.entries(faltan || {}).filter(([, n]) => n).map(([k, n]) => `${n} de ${ATRIBUTO[k]}`), conPrecio = filas.filter(f => f.precio && !f.lujo), caros = total && total.div >= 1 && conPrecio.length > 1 ? conPrecio.filter(f => f.precio.div * (f.n || 1) >= total.div * .2) : [];
  return [
    luego.length && `Más adelante en esta etapa: ${y([...new Set(luego.map(x => x.nivel))].sort((a, b) => a - b).map(n => `desde el nivel ${n}, ${y(luego.filter(x => x.nivel === n).map(x => h(x.en ? x.es : baja(x.es))))}`))}.`,
    (resto.length || atr.length) && `${resto.length ? `En ${y(resto.map(x => HUECO[x]))}, resistencias y vida o escudo de energía.` : ''}${atr.length ? ` Entre todo lo que llevas tienen que salir ${y(atr)}, para las gemas y los objetos.` : ''}`.trim(),
    total && `Los únicos y los engarces de esta etapa sumaban ${total.texto} el ${PRECIOS.fecha}.${caros.length && caros.length < 4 ? ` Casi todo se va en ${y(caros.map(f => `${h(f.es)} (${f.precio.texto}${f.n > 1 ? ' la unidad' : ''})`))}.` : ''}${lujos.length ? ` Aparte van ${lujos.length > 1 ? 'los lujos' : 'un lujo'}, para lo último: ${y(lujos.map(f => `${h(f.es)} (${f.precio.texto}${f.pierde ? ` por un ${f.pierde} % de daño` : ', y no cambia tu daño'})`))}.` : ''} Una pieza rara no tiene precio fijo.`
  ].filter(Boolean).map(t => `<p class="nota">${t}</p>`).join('\n');
}
/* b: la build montada, con su lista. filtro: enlace al filtro de su clase. La etapa se elige con los botones, y web/guia.js la recuerda; sin JavaScript se ven las tres seguidas */
exports.equipoPorEtapa = (b, C, filtro) => {
  const t = b.t, panel = e => { const x = b.lista[e], principales = x.filas.filter(f => f.clase !== 'engarce'); return `<div data-panel="${e}"><p class="menor"><b>${ETAPA[e][0]}.</b> ${ETAPA[e][1]}${b.hay ? ETAPA[e][2] : ''}</p>
<div class="opciones">${principales.map(f => tarjeta(f, f.inv ? x.filas.filter(g => g.clase === 'engarce' && g.inv === f.inv) : [])).join('\n')}</div>
${pieDeEtapa(x)}</div>`; };
  return `<section class="bloque lista-equipo" id="${b.id}-objetos" data-equipo><h3>Qué objetos necesitas</h3>
<p>${b.hay ? 'Van en orden: lo primero es lo que más se nota. El porcentaje es el daño que le falta a tu ejército si vas sin esa pieza.' : 'Aquí no hay porcentajes: el daño depende de tu arma y de tus habilidades más que del ejército.'} El <a href="${h(filtro)}" download>filtro ${{ bruja: 'la Bruja', druida: 'el Druida', cazadora: 'la Cazadora', exploradora: 'la Exploradora', hechicera: 'la Hechicera', mercenario: 'el Mercenario', guerrero: 'el Guerrero', monje: 'el Monje', duelista: 'el Duelista' }[b.cl].replace(/^el /, 'del ').replace(/^la /, 'de la ')}</a> te lo señala en el suelo con estos mismos colores. Y con la build cargada, el juego te dice qué buscar en cada hueco del inventario según tu nivel. <a href="../manual.html#comprar">Dónde se compra</a></p>
<div class="etapas" role="group" aria-label="Etapa" hidden>${Object.keys(ETAPA).map((e, i) => `<button type="button" data-etapa="${e}" aria-pressed="${!i}">${ETAPA[e][0]}</button>`).join('')}</div>
${Object.keys(ETAPA).map(panel).join('\n')}
${t.escudero ? `<h4>Equipo del Escudero</h4><p>Lo que más llevan los 7.201 Caballeros de la clasificación.</p><table class="tabla apila"><thead><tr><th>Hueco</th><th>Objeto</th><th>Uso</th><th>Por qué</th></tr></thead><tbody>${t.escudero.map(r => `<tr>${r.map((x, i) => `<td${[' class="t"', '', ' class="n"', ''][i]}>${h(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>
` : ''}${b.hay ? `<p class="nota">La comparación con otras opciones de cada hueco está en <a href="../objetos.html">Objetos</a>.</p>` : ''}</section>`;
};
