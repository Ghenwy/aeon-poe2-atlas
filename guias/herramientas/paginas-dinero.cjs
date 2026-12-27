// «Con cuánto dinero»: qué comprar con cada bolsa, en la guía de cada ejército, y cuál elegir según lo que tengas, en la de su clase. Las cuentas son de presupuesto.cjs.
const { PRECIOS, unico, engarce, precio } = require('./objetos.cjs'), { BOLSA, enDivinos } = require('./presupuesto.cjs');
const h = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = n => String(n < 10 ? Math.round(n * 10) / 10 : Math.round(n)).replace('.', ','), pc = n => `${Math.round(n)}\u00a0%`, seg = n => `${n.toFixed(1).replace('.', ',')}\u00a0s`, y = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + (/^h?[ií]/i.test(l.at(-1)) ? ' e ' : ' y ') + l.at(-1);
const es = en => { try { return unico(en).es; } catch { return engarce(en).es; } }, tabla = (cabeza, filas) => `<table class="cuentas defensas"><thead><tr><td></td>${cabeza.map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${filas.map(([n, d, ...v]) => `<tr><th scope="row">${n}${d ? `<span>${h(d)}</span>` : ''}</th>${v.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
// En la tabla no caben «orbes»
const RARA = 'sin precio', corto = x => enDivinos(x).texto.replace(/orbes? (?:de )?/, '');

// Cada bolsa contesta a una pregunta distinta, así que se ve una cada vez
const BOTONES = { inicio: `${BOLSA.inicio} exaltados`, rareza: 'Para farmear', cara: '20 divinos' };
function dinero(b) {
  const { inicio: i, farmeo: f, cara: c } = b.dinero, ultimo = f.at(-1), penultimo = f.at(-2), fuera = b.ev.exigencia && b.ev.mejoras.find(x => x.en === "Pale Sovereign's Demand"), cara = i.piezas.find(x => x.ex > i.ex / 2);
  return `<section class="bloque" id="${b.id}-dinero" data-dinero><p>Precios del ${PRECIOS.fecha}. Las piezas raras no tienen un precio publicado: van aparte, y se dice.</p>
<div class="etapas" role="group" aria-label="Con cuánto dinero" hidden>${Object.entries(BOTONES).map(([k, n]) => `<button type="button" data-etapa="${k}">${n}</button>`).join('')}</div>
<div data-panel="inicio"><h3>Con ${BOLSA.inicio} exaltados, la build entera</h3><p>Para empezar los mapas. Estas piezas sumaban ${num(i.ex)} orbes exaltados. En lo demás, las raras que ya tengas: el cetro de +2 a esbirros con el que acabas la campaña, y resistencias. Van por lo que más se nota.${cara ? ` ¿No llegas? Deja para el final la pieza más cara, ${h(es(cara.en))}: cuesta más que todo lo demás junto.` : ''}</p>
${tabla(['Exaltados', 'Sin ella pierdes'], i.piezas.map(x => [h(x.es || es(x.en)), x.t ? `${x.h}. ${x.t}.` : x.h, x.ex ? num(x.ex) : '·', x.pierde ? pc(x.pierde) : '·']))}
<p>Así, recién llegado a mapas, sin ungir el amuleto y sin la cuarta ascendencia, un grupo de doce monstruos te dura ${seg(i.cae)}. El ejército hace un ${pc(i.parte * 100)} de lo que hará con el equipo de «Mapas» de esta guía, que es lo siguiente que hay que comprar.</p>${b.ev.variantes.zombis ? `
<p class="nota">Lo que más sube por lo que cuesta no está en la tabla, porque cambia el ejército: diez zombis de la Mano de lágrimas negras, por ${precio('Hand of Weeping Black').texto}. <a href="#nucleo">Cómo se llevan</a>.</p>` : ''}</div>
<div data-panel="rareza"><h3>Para farmear: cuánta rareza cabe</h3><p>Con el ejército terminado. Cada fila suma a la de arriba. Los guantes Aurseize costaban ${precio('Aurseize').texto}; lo demás son raras, con la tirada media de los mejores modificadores.</p>
${tabla(['Rareza', 'Daño que te queda', 'Un grupo cae en'], f.map(x => [h(x.t), x.d, pc(x.rareza), pc(x.queda * 100), seg(x.cae)]))}
<p>Hasta el ${pc(penultimo.rareza)}, cada grupo te dura casi lo mismo: ${seg(Math.max(.1, penultimo.cae - f[0].cae))} más, como mucho. Las botas, según a qué vayas. Ese último paso te quita otro ${pc((penultimo.queda - ultimo.queda) / penultimo.queda * 100)} del daño, y a cambio corres: unas raras dan hasta un 35\u00a0% de velocidad de movimiento, y los Huesos de Ullr, de un 5 a un 15.</p>
<p class="nota">¿Vas todavía con el equipo de ${BOLSA.inicio} exaltados? Fusión de huesos ya trae de un 12 a un 20\u00a0% de rareza, y los guantes Aurseize suman de un 40 a un 50 sin quitarte daño.</p></div>
<div data-panel="cara"><h3>La cara: 20 divinos, 60 de caos y 100 exaltados</h3><p>Parte del ejército final de la guía. ${y(c.partida.map(x => h(x.n > 1 ? `${x.n} ${x.es.replace(/^Ídolo/, 'Ídolos')}` : x.es)))} sumaban ${enDivinos(c.de0).texto}. Encima va esto, y cada fila cuenta lo que gana sobre la anterior:</p>
${tabla(['Costaba', 'Ganas'], c.pasos.map(x => [h(x.es), x.d, x.ex ? corto(x.ex) : RARA, x.gana ? pc(x.gana) : '·']))}
<p>Todo junto, un ${pc((c.veces - 1) * 100)} más que el ejército final de la guía, y un grupo cae en ${seg(c.cae)}. Lo que tiene precio sumaba ${enDivinos(c.ex).texto}: el resto de la bolsa, ${enDivinos(c.bolsa - c.ex).texto}, es para las raras.${fuera ? ` Fuera de ella queda la Exigencia del Soberano pálido, que es lo siguiente: un ${pc(fuera.v)} más por ${precio(fuera.en).texto}.` : ''}</p></div></section>`;
}
exports.dinero = dinero;
exports.resumen = b => `De ${BOLSA.inicio} exaltados la build entera a 20 divinos, pieza a pieza. Y cuánta rareza cabe para farmear.`;

/* Los ejércitos de una clase con el mismo dinero. 100 es el mejor de la clase en cada medida, y contra grupos, el que menos tiempo les deja para pegarte. La nota es la media de las tres */
const puestos = (bs, k) => { const de = x => x.dinero[k], tope = c => Math.max(...bs.map(b => de(b)[c])), menos = Math.min(...bs.map(b => de(b).libres)); return bs.map(b => { const v = [de(b).andando / tope('andando'), menos / de(b).libres, de(b).jefe / tope('jefe')].map(x => Math.round(x * 100)); return { b, v, nota: Math.round(v.reduce((s, x) => s + x) / 3) }; }).sort((x, z) => z.nota - x.nota); };
// Quién gana con cada bolsa: en mapas, por la media de andando y grupos; con los jefes, por lo que les hace
exports.titular = bs => { const [i, c] = ['inicio', 'cara'].map(k => [([a, g]) => a + g, ([, , j]) => j].map(f => puestos(bs, k).sort((x, z) => f(z.v) - f(x.v))[0].b.t.nombre)); return i.join() !== c.join() ? `Con ${BOLSA.inicio} exaltados, ${h(i[0])} para mapas y ${h(i[1])} para jefes. Con 20 divinos, ${h(c[0])} y ${h(c[1])}.` : `${i[0] === i[1] ? `${h(i[0])}, para mapas y para jefes.` : `Para mapas, ${h(i[0])}. Para jefes, ${h(i[1])}.`} Lo mismo con ${BOLSA.inicio} exaltados que con 20 divinos.`; };
exports.porBolsa = bs => { const t = k => tabla(['Andando', 'Grupos', 'Jefes', 'Nota'], puestos(bs, k).map(({ b, v, nota }) => [`<a href="#${b.id}">${h(b.t.nombre)}</a>`, '', ...v, `<b>${nota}</b>`])); return `<section class="bloque" id="dinero"><p>Todos con la misma bolsa. 100 es el mejor de la clase en cada medida, y la nota es la media de las tres. Una diferencia de menos de 10 puntos es un empate. Qué comprar está en la guía de cada ejército, en «Con cuánto dinero».</p>
<h3>Con ${BOLSA.inicio} exaltados, en los primeros mapas</h3>${t('inicio')}
<h3>Con 20 divinos, 60 de caos y 100 exaltados, y el ejército terminado</h3>${t('cara')}</section>`; };
