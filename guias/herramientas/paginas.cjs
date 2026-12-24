// Plantillas HTML. Reciben los datos ya calculados y devuelven la página completa.
const h = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = n => Math.round(n).toLocaleString('es-ES'), pc = (v, d = 0) => (v >= 0 ? '+' : '−') + Math.abs(v).toLocaleString('es-ES', { maximumFractionDigits: d }) + ' %';
const SELLO = { publicada: ['Publicada', 'Hay jugadores y guías que ya la usan. La ruta de pasivas es nuestra.'], propia: ['Propia, sin probar', 'Sale de nuestros cálculos. Nadie la ha publicado ni la hemos jugado todavía.'] };
const sello = p => `<span class="sello ${p}" title="${SELLO[p][1]}">${SELLO[p][0]}</span>`;
const cab = (raiz, act) => `<a class="saltar" href="#contenido">Ir al contenido</a>
<header class="cab"><a class="atlas" href="${raiz}../index.html">AEON PoE2 · Atlas</a><a class="marca" href="${raiz}index.html">Guías de invocaciones</a><span class="fase">En desarrollo</span><nav aria-label="Secciones">${[['index.html', 'Clases'], ['objetos.html', 'Objetos'], ['espectros.html', 'Espectros y bestias'], ['metodo.html', 'Método']].map(([u, t]) => `<a href="${raiz}${u}"${act === u ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav></header>`;
const pie = C => `<footer class="pie"><p>Parche ${C.parche}. Revisado el ${C.fecha}. Datos del árbol: Grinding Gear Games. Cifras de gemas y objetos: Path of Building Community. Nombres en español: poe2db. Uso de cada build: poe.ninja.</p><p>Este sitio no está afiliado con Grinding Gear Games ni cuenta con su respaldo.</p></footer>`;
// Espacio fijo entre cifra y %, solo en el texto visible
const cifras = s => s.replace(/>([^<]+)</g, (_, t) => '>' + t.replace(/(\d)[ \u00a0]?%/g, '$1\u00a0%') + '<');
const doc = (titulo, desc, raiz, cuerpo, scripts = '') => `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${h(titulo)}</title>
<meta name="description" content="${h(desc)}">
<meta name="color-scheme" content="dark">
<link rel="stylesheet" href="${raiz}web/estilo.css">
</head>
<body>
${cifras(cuerpo)}
${scripts}
</body>
</html>
`;
const gemaES = (es, en) => `<b>${h(es)}</b>${en && en !== es ? ` <span class="en">${h(en)}</span>` : ''}`;
const ETAPA = { campana: ['Campaña', '60 puntos, hacia el nivel 45'], mapas: ['Mapas', '85 puntos, hacia el nivel 70'], final: ['Final', 'todos los puntos y equipo de referencia'] };
const barra = (v, cls, t) => `<span class="barra ${cls}" style="--v:${Math.max(1, v)}%" title="${h(t)}"></span>`;

function ejercito(b) {
  const e = b.ev.ejercito; if (!b.indice) return '';
  return `<section class="bloque"><h3>Tu ejército en cada etapa</h3><div class="etapas">${Object.keys(ETAPA).map(k => { const x = e[k]; return `<div class="etapa"><h4>${ETAPA[k][0]}</h4><p class="menor">${ETAPA[k][1]}</p><dl><div><dt>Espíritu</dt><dd>${num(x.espiritu)}</dd></div><div><dt>Nivel de gema</dt><dd>${x.nivel}</dd></div></dl><ul class="tropas">${x.filas.map(f => `<li><b>${f.uds}</b> ${h(f.es)}${f.gasto ? ` <span class="menor">${f.gasto} de Espíritu</span>` : ''}</li>`).join('')}</ul></div>`; }).join('')}</div>
<p class="nota">El reparto sale de sumar el Espíritu y la eficiencia de reserva del equipo de referencia y del árbol. El equipo de cada etapa está en <a href="../metodo.html#equipo">el método</a>.</p></section>`;
}
function mejoras(b) {
  if (!b.ev.mejoras.length || !b.indice) return ''; const m = Math.max(...b.ev.mejoras.map(x => x.v));
  return `<section class="bloque"><h3>Qué mejora sube más el daño</h3><p>Con el ejército final ya montado, cada línea dice cuánto ganas si añades solo eso.</p><table class="grafico"><thead class="oculto"><tr><th>Mejora</th><th>Daño</th></tr></thead><tbody>${b.ev.mejoras.map(x => `<tr><th scope="row">${h(x.n)}</th><td>${barra(x.v / m * 100, 'uno', x.n)}<span>${pc(x.v, 1)}</span></td></tr>`).join('')}</tbody></table></section>`;
}
const filtro = (C, tipo) => `../../filtros/${C.filtros.version}/invocador/${encodeURIComponent(C.filtros[tipo])}.filter`;
function build(b, C) {
  const t = b.t, tipo = C.tipos[t.tipo], f = b.ev.ejercito.final;
  return `<article class="build" id="${b.id}" data-build="${b.id}">
<header class="ficha"><div class="ficha-t"><p class="ruta">${h(b.claseES)} · ${h(b.asc)}</p><h2>${h(t.nombre)}</h2><p class="entrada">${h(t.resumen)}</p><p class="uso">${h(t.uso)}</p>
<div class="acciones"><a class="boton" href="../builds/${b.id}.build" download>Descargar para el juego (.build)</a><a class="enlace" href="${h(filtro(C, t.tipo))}" download>Filtro de objetos</a><a class="enlace" href="../metodo.html#build">Cómo se usan</a></div></div>
<aside class="ficha-d"><dl><div><dt>Tipo</dt><dd>${h(tipo.n)}</dd></div><div><dt>Procedencia</dt><dd>${sello(t.prueba)}</dd></div>${b.indice ? `<div><dt>Espíritu final</dt><dd>${num(f.espiritu)}</dd></div>` : ''}<div><dt>Parche</dt><dd>${C.parche}</dd></div></dl>
${b.indice ? `<div class="indices"><p>Daño según nuestras cuentas. 100 es el ejército más fuerte de los calculados.</p><table class="grafico"><tbody><tr><th scope="row">Jugando todo</th><td>${barra(b.indice, 'a', 'Jugando todo')}<span>${b.indice}</span></td></tr><tr><th scope="row">Con las manos quietas</th><td>${barra(b.indiceSolo, 'b', 'Con las manos quietas')}<span>${b.indiceSolo}</span></td></tr></tbody></table></div>` : '<p class="nota">Sin índice de daño: depende de tu arma y de tus habilidades más que del ejército.</p>'}</aside></header>

<section class="bloque"><h3>Árbol de pasivas, punto a punto</h3>
<div class="visor" data-visor="${b.id}"><div class="lienzo"><canvas tabindex="0" aria-label="Árbol de pasivas de ${h(t.nombre)}. Usa las flechas para avanzar o retroceder un punto."></canvas><div class="zoom"><button type="button" data-z="1" aria-label="Acercar">+</button><button type="button" data-z="-1" aria-label="Alejar">−</button><button type="button" data-z="0">Encajar</button></div><div class="globo" hidden></div></div>
<div class="panel"><div class="mando"><button type="button" data-p="-1" aria-label="Punto anterior">‹</button><label>Punto <output>60</output> de ${b.ruta.length}<input type="range" min="0" max="${b.ruta.length}" value="60"></label><button type="button" data-p="1" aria-label="Punto siguiente">›</button></div><p class="ahora"></p><ul class="sumas"></ul></div></div>
<details class="tramos"><summary>Ver los ${b.tramos.length} tramos escritos</summary><ol>${b.tramos.map(x => `<li><button type="button" data-ir="${x.a}">${x.de === x.a ? x.a : x.de + ' a ' + x.a}</button><span><b>${h(x.n)}</b> ${h(x.t)}${x.paso ? ' <i>De camino: no suma a tu ejército.</i>' : ''}</span></li>`).join('')}</ol></details>
<div class="uncion"><h4>Unción del amuleto: ${h(b.uncion.es)}</h4><p>${h(b.uncion.txt.join('. '))}. Se hace con ${h(b.uncion.receta)}.</p><p class="menor">Le siguen de cerca ${b.alternativas.map(x => h(x.es)).join(', ')}.${b.aguante.length ? ` Si se te mueren los esbirros: ${b.aguante.map(x => h(x.es)).join(' o ')}.` : ''}</p></div></section>

<section class="bloque"><h3>Ascendencia: ${h(b.asc)}</h3><ol class="pasos">${b.pasos.map(p => `<li><h4>${h(p.es)}</h4><p>${h(p.porque)}</p><p class="menor">${[p.txt.length ? h(p.txt.join('. ')) + '.' : '', `${p.previos.length ? `Antes: ${h(p.previos.join(', '))}. ` : ''}Llevas ${p.hasta} de 8 puntos.`].filter(Boolean).join('<br>')}</p></li>`).join('')}</ol></section>
${ejercito(b)}
<section class="bloque"><h3>Gemas</h3><div class="gemas">${b.gemas.map(g => `<div class="gema"><h4>${gemaES(g.es, g.en)}</h4><p class="coste">${h(g.n)}</p>${g.aux.length ? `<ul class="${g.sueltos ? 'aux sueltos' : 'aux'}">${g.aux.map(a => `<li title="${h(a.en)}">${h(a.es)}</li>`).join('')}</ul>` : ''}<p>${h(g.nota)}</p></div>`).join('')}</div><p class="nota">En cada lista de gemas de asistencia, las primeras son las más importantes. Pasa el ratón por encima para ver su nombre en inglés.</p></section>

<section class="bloque"><h3>Objetos por hueco</h3><dl class="equipo">${t.equipo.map(o => `<div><dt>${h(o.h)}</dt><dd><b class="${o.u ? 'unico' : 'raro'}">${h(o.es)}</b>${o.u && o.u !== o.es ? ` <span class="en">${h(o.u)}</span>` : ''}<span>${h(o.t)}</span></dd></div>`).join('')}</dl>
${t.escudero ? `<h4>Equipo del Escudero</h4><p>Lo que más llevan los 7.201 Caballeros de la clasificación.</p><table class="tabla"><thead><tr><th>Hueco</th><th>Objeto</th><th>Uso</th><th>Por qué</th></tr></thead><tbody>${t.escudero.map(r => `<tr>${r.map(x => `<td>${h(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
${b.indice ? `<p class="nota">La comparación con otras opciones de cada hueco está en <a href="../objetos.html">Objetos</a>.</p>` : ''}</section>
${mejoras(b)}
<section class="bloque"><h3>Cómo se juega</h3><div class="tres"><div><h4>Campaña</h4><ol>${t.campana.map(x => `<li>${h(x)}</li>`).join('')}</ol></div><div><h4>Mapas</h4>${t.mapas.map(x => `<p>${h(x)}</p>`).join('')}</div><div><h4>Jefes</h4>${t.jefes.map(x => `<p>${h(x)}</p>`).join('')}</div></div></section>
<section class="bloque dos"><div><h3>Puntos débiles</h3><ul class="lista">${t.debil.map(x => `<li>${h(x)}</li>`).join('')}</ul></div><div><h3>Fuentes</h3><ul class="lista">${t.fuentes.map(f => `<li><a href="${h(f.u)}">${h(f.t)}</a></li>`).join('')}</ul><p class="menor">Los porcentajes de uso son de poe.ninja, ${num(C.poblacion)} personajes, ${C.fecha}.</p></div></section>
</article>`;
}
exports.clase = (cl, C, B) => {
  const k = C.clases[cl], bs = k.builds.map(i => B[i]), orden = Object.keys(C.clases);
  const extra = cl === 'bruja' ? `<aside class="aparte"><h2>Legión de fuego</h2><p>La guía de Bruja que ya estabas siguiendo, corregida para el 1.0.1. Pirómanos, espíritus y sabuesos, con calculadora de ejército. También puedes <a href="../builds/legion-de-fuego.build" download>descargarla para el juego</a>.</p><p><a href="../PoE%202%20-%20Bruja%20invocadora%20-%20Legion%20de%20fuego.html">Abrir Legión de fuego</a> · <a href="../PoE%202%20-%20Bruja%20invocadora%20-%20Nivel%2050.html">Versión hasta nivel 50</a></p></aside>` : '';
  return doc(`${k.n}: builds de invocaciones · Path of Exile 2 ${C.parche}`, `${k.lema} Árbol punto a punto, gemas, objetos y archivo para el juego.`, '../', `${cab('../')}
<main id="contenido"><div class="portada-clase"><p class="ruta"><a href="../index.html">Clases</a></p><h1>${h(k.n)}</h1><p class="entrada">${h(k.lema)}</p>
${bs.length > 1 ? `<nav class="pestanas" aria-label="Builds de ${h(k.n)}">${bs.map(b => `<a href="#${b.id}" data-pestana="${b.id}"><b>${h(b.t.nombre)}</b><span>${h(b.asc)}</span></a>`).join('')}</nav>` : ''}</div>
${bs.map(b => build(b, C)).join('\n')}
${extra}
<nav class="otras" aria-label="Otras clases">${orden.map(o => o === cl ? '' : `<a href="${o}.html">${h(C.clases[o].n)}</a>`).join('')}</nav></main>
${pie(C)}`, `<script src="../datos/arbol.js"></script>\n${bs.map(b => `<script src="../datos/${b.id}.js"></script>`).join('\n')}\n<script src="../web/arbol.js"></script>\n<script src="../web/guia.js"></script>`);
};

exports.indice = (C, B) => {
  const ref = B['bruja-tormenta'].ev, vale = n => ref.mejoras.find(x => x.n === n).v, nivel = vale('+1 nivel a las habilidades de esbirros'), aumento = vale('50 % de daño aumentado'), escudo = ref.huecos.find(x => x.hueco === 'Pareja del cetro').op[0].v, cl = Object.entries(C.clases), calc = Object.values(B).filter(b => b.indice).sort((a, b) => b.indice - a.indice), tipos = Object.entries(C.tipos);
  return doc(`Builds de invocaciones para todas las clases · Path of Exile 2 ${C.parche}`, 'Diez clases y todas sus builds de esbirros, compañeros, espectros y espíritus, con árbol punto a punto, cálculos propios y archivo para cargar en el juego.', '', `${cab('', 'index.html')}
<main id="contenido"><div class="portada"><h1>Que peleen ellos</h1><p class="entrada">Builds de invocaciones de Path of Exile 2 para las diez clases. Esqueletos, espectros, bestias, genios, escuderos y nada más. Cada una con su árbol punto a punto, sus objetos y un archivo que puedes cargar en el juego.</p></div>

<section class="bloque"><h2>Elige clase</h2><div class="clases">${cl.map(([k, c]) => `<a class="clase" href="clases/${k}.html"><h3>${h(c.n)}</h3><p>${h(c.lema)}</p><ul>${c.builds.map(i => `<li>${h(B[i].t.nombre)} <span>${h(B[i].asc)}</span>${B[i].t.prueba === 'propia' ? sello('propia') : ''}</li>`).join('')}</ul></a>`).join('')}</div></section>

<section class="bloque"><h2>O elige qué quieres invocar</h2><dl class="tipos">${tipos.map(([k, t]) => { const l = Object.values(B).filter(b => b.t.tipo === k); return l.length ? `<div><dt>${h(t.n)}</dt><dd><p>${h(t.d)}</p><p>${l.map(b => `<a href="clases/${b.cl}.html#${b.id}">${h(b.t.nombre)}</a> <span class="menor">${h(b.claseES)}</span>`).join('<span class="sep"> · </span>')}</p></dd></div>` : ''; }).join('')}</dl></section>

<section class="bloque"><h2>Qué ejército pega más</h2><p>El mismo equipo de referencia para todos, con el árbol y la ascendencia de cada uno. 100 es el más fuerte. La segunda barra cuenta solo lo que hacen tus esbirros si no lanzas nada.</p>
<p class="leyenda"><span class="a">Jugando todo</span><span class="b">Con las manos quietas</span></p>
<table class="grafico ancho"><thead class="oculto"><tr><th>Build</th><th>Daño</th></tr></thead><tbody>${calc.map(b => `<tr><th scope="row"><a href="clases/${b.cl}.html#${b.id}">${h(b.t.nombre)}</a> <span class="menor">${h(b.asc)}</span></th><td>${barra(b.indice, 'a', b.t.nombre + ', jugando todo: ' + b.indice)}<span>${b.indice}</span>${barra(b.indiceSolo, 'b', b.t.nombre + ', con las manos quietas: ' + b.indiceSolo)}<span>${b.indiceSolo}</span></td></tr>`).join('')}</tbody></table>
<p class="nota">Son cálculos, no pruebas en partida. No cuentan supervivencia, comodidad ni precio. El Escudero y el Arma viviente no aparecen porque dependen de tu arma y tus habilidades. <a href="metodo.html">Cómo se hacen</a>.</p></section>

<section class="bloque"><h2>Lo que hemos encontrado</h2><ul class="hallazgos">
<li><b>Dos armas mejor que cetro y escudo.</b> Chober Chaber en una mano, gracias a Dedos de árbol, y el cetro en la otra: un ${Math.round((1 / (1 + escudo / 100) - 1) * 100)} % más de daño que con el Guardián prismático. Entre los jugadores de Mago de tormentas, el 78 % lleva cetro y escudo y el 6 % maza y cetro.</li>
<li><b>El Titán es un gran invocador.</b> Su Forma descomunal mejora un 50 % todas las pasivas pequeñas. De 5.637 Titanes, solo uno lleva un ejército con Ofrenda de dolor.</li>
<li><b>Un nivel de gema vale lo mismo que un ${Math.round(nivel / aumento * 5) * 10} % de daño aumentado.</b> Con el equipo final, +1 a esbirros sube el daño un ${Math.round(nivel)} %. Un 50 % de daño aumentado, un ${Math.round(aumento)} %.</li>
<li><b>Las llamas moradas son el mayor multiplicador.</b> Un Acólito de Chayula puede dar a su ejército más del 100 % del daño como caos. El Poder profano da un 30 %.</li>
<li><b>El Oráculo tiene pasivas de esbirros propias.</b> Ninguna otra clase puede comprarlas. De los 124.054 personajes, solo 5 Oráculos llevan Ofrenda de dolor.</li>
<li><b>Un ídolo da al Chamán un ${Math.round(B['druida-chaman'].ev.runas[0].v)} % más de daño.</b> Con Sabiduría de los maji, el Ídolo del adulador alimenta a todo el ejército. En las demás clases solo sirve para compañeros.</li></ul></section>

<section class="bloque"><h2>Otras guías</h2><p><a href="PoE%202%20-%20Bruja%20invocadora%20-%20Legion%20de%20fuego.html">Bruja, Legión de fuego</a>, con calculadora de ejército, y su <a href="PoE%202%20-%20Bruja%20invocadora%20-%20Nivel%2050.html">versión hasta nivel 50</a>.</p></section></main>
${pie(C)}`, '<script src="web/guia.js"></script>');
};

exports.objetos = (C, B) => {
  const m = B['bruja-tormenta'], z = B['cazadora-zoo'];
  const tabla = b => `<div class="huecos">${b.ev.huecos.map(x => `<div><h4>${h(x.hueco)}</h4><p class="ref"><b>${h(x.ref)}</b><span>referencia</span></p><ul>${x.op.slice().sort((p, q) => q.v - p.v).map(o => `<li class="${o.v > 1 ? 'sube' : ''}"><span>${h(o.n)}</span><b>${pc(o.v)}</b></li>`).join('')}</ul></div>`).join('')}</div>`;
  const val = b => { const M = Math.max(...b.ev.mejoras.map(x => x.v)); return `<table class="grafico"><thead class="oculto"><tr><th>Mejora</th><th>Daño</th></tr></thead><tbody>${b.ev.mejoras.map(x => `<tr><th scope="row">${h(x.n)}</th><td>${barra(x.v / M * 100, 'uno', x.n)}<span>${pc(x.v, 1)}</span></td></tr>`).join('')}</tbody></table>`; };
  const nom = require('./nombres.cjs'), may = s => s[0].toUpperCase() + s.slice(1);
  const engarces = b => `<table class="tabla"><thead><tr><th>Hueco</th><th>Engarce</th><th>Efecto</th><th class="n">Daño</th></tr></thead><tbody>${b.ev.runas.filter(r => r.v > .1).map(r => `<tr><td>${h(r.hueco)}</td><td><b>${h(may(nom(r.en)))}</b> <span class="en">${h(r.en)}</span></td><td>${h(r.t)}.${r.limite ? ' Máximo uno.' : ''}</td><td class="n">${pc(r.v, 1)}</td></tr>`).join('')}</tbody></table>`;
  const mods = [['Cetro', '+4 a todas las habilidades de esbirros', 'prefijo', '78'], ['Cetro', '105 a 119 % de daño de aliados', 'prefijo', '82'], ['Cetro', '61 a 65 % de Espíritu', 'prefijo', '82'], ['Cetro', '14 a 16 % de velocidad de ataque de aliados', 'sufijo', '55'], ['Cetro', '46 a 50 % de vida de esbirros', 'sufijo', '80'], ['Casco', '+2 a esbirros', 'sufijo', '41'], ['Amuleto', '+3 a esbirros', 'sufijo', '75'], ['Amuleto', '+47 a +50 de Espíritu', 'prefijo', '54'], ['Armadura', '+57 a +61 de Espíritu', 'prefijo', '78'], ['Cinturón del Génesis', '+2 a esbirros', 'sufijo', '64'], ['Cinturón del Génesis', '7 a 10 % de eficiencia de reserva', 'sufijo', 'fabricado'], ['Anillo del Génesis', '28 a 31 % de daño de esbirros', 'prefijo', '82'], ['Anillo del Génesis', '53 a 61 % de daño con órdenes', 'prefijo', '81'], ['Anillo del Génesis', '9 a 10 % de velocidad de esbirros', 'sufijo', '80']];
  return doc(`Objetos para invocadores · Path of Exile 2 ${C.parche}`, 'Qué objeto conviene en cada hueco para un ejército de esbirros y cuánto daño cambia si llevas otro.', '', `${cab('', 'objetos.html')}
<main id="contenido"><div class="portada"><h1>Objetos</h1><p class="entrada">Hemos metido cada objeto en el simulador, uno por uno, y anotado cuánto cambia el daño del ejército entero. La referencia es lo que recomendamos en las guías.</p></div>
<section class="bloque"><h2>Ejército de no muertos</h2><p>Calculado con la Bruja Infernalista. En las demás clases cambian los decimales, no el orden.</p>${tabla(m)}<p class="nota">Vis Mortis no suma si ya tienes Poder profano, como el Liche. Los números miran solo el daño: el Guardián prismático, por ejemplo, te da además bloqueo y escudo de energía.</p></section>
<section class="bloque"><h2>Compañeros</h2><p>Calculado con la Caminante espiritual. Aquí el arma manda, porque presta su daño a cada compañero.</p>${tabla(z)}</section>
<section class="bloque dos"><div><h2>Qué comprar antes, con no muertos</h2>${val(m)}</div><div><h2>Qué comprar antes, con compañeros</h2>${val(z)}</div></section>
<section class="bloque"><h2>Modificadores que buscar</h2><table class="tabla"><thead><tr><th>Objeto</th><th>Modificador</th><th>Clase</th><th>Nivel de objeto</th></tr></thead><tbody>${mods.map(r => `<tr>${r.map(x => `<td>${h(x)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="nota">Los anillos y cinturones de esbirros salen del Árbol del Génesis, en las fisuras. No aparecen en el suelo con esos modificadores.</p></section>
<section class="bloque"><h2>Runas, ídolos y núcleos</h2><p>Lo que sube el daño del ejército final una sola copia de cada uno. El cetro, el casco, los guantes y las botas admiten un engarce. El mazo de dos manos y la armadura, dos. Una base excepcional suma otro, y la corrupción puede sumar uno más.</p><h3>Ejército de no muertos</h3>${engarces(m)}<h3>Compañeros</h3>${engarces(z)}<h3>Chamán con Sabiduría de los maji</h3>${engarces(B['druida-chaman'])}<p class="nota">Dos que no suman daño y aun así merecen el hueco. La Mirada de Amanamu, en las botas, da un 1 % de velocidad de movimiento por cada 15 de Espíritu. La Tesis de Citaqualotl, en los guantes, revive a un esbirro cada vez que acaba una ofrenda. De Mirada de Amanamu y Majestad grabada solo puedes llevar una.</p></section>
<section class="bloque"><h2>Campaña: tres objetos que lo cambian todo</h2><ul class="lista"><li><b>Timbre de trinchera</b> <span class="en">Trenchtimbre</span>, desde nivel 10. Una maza con +1 o +2 a esbirros. A esos niveles, cada nivel de gema sube el daño entre un 20 y un 40 %.</li><li><b>Chober Chaber con Dedos de árbol</b> <span class="en">Treefingers</span>, desde nivel 33. +2 o +3 a esbirros y +50 de Espíritu, que a esas alturas es casi un tercio de lo que tienes.</li><li><b>Huesos de Ullr</b> <span class="en">Bones of Ullr</span>. Un esqueleto más por cada cuatro.</li></ul></section></main>
${pie(C)}`, '<script src="web/guia.js"></script>');
};

exports.espectros = C => {
  const S = require('./espectros.cjs'), es = require('./nombres.cjs'), T = S.T, vis = new Set(), nombres = (() => { try { return Object.fromEntries(require('fs').readFileSync(__dirname + '/datos/es/monstruos.tsv', 'utf8').split('\n').filter(Boolean).map(l => l.split('\t'))); } catch { return {}; } })();
  const LUG = { Act: 'acto', Map: 'mapa' }, lugar = m => { const l = Object.values(m.spawnLocation || {}).filter(x => !/Found in Maps/.test(x)); return l.slice(0, 2).map(x => x.replace(/\(Act (\d+)\)/, '(acto $1)').replace(/\(Map\)/, '(mapa)')).join(', '); };
  const filas = S.filas.map(f => ({ en: f.m.name, x: f.d.total / T, e: f.m.spectreReservation, c: f.m.companionReservation, vida: f.m.life, bestia: f.m.monsterCategory === 'Beast', jefe: f.m.spectreReservation === 99, lugar: lugar(f.m), dudoso: f.d.libre && f.d.libre.spell && f.d.libre.rate === 1 && (f.d.libre.hit / f.d.total) > .5, hechizo: !!(f.d.libre && f.d.libre.spell) }));
  const uno = (l, k) => { const v = new Set(); return l.filter(f => { const q = f.en + f.x.toFixed(2); if (v.has(q)) return false; v.add(q); return true; }).sort((a, b) => b.x / b[k] - a.x / a[k]); };
  const esp = uno(filas.filter(f => f.e && !f.bestia && f.lugar), 'e').slice(0, 24), bes = uno(filas.filter(f => f.bestia && f.c && (f.lugar || f.jefe)), 'c').slice(0, 24); exports.espectros.lista = [...new Set([...esp, ...bes].map(f => f.en))];
  const fila = (f, k) => `<tr><td><b>${h(nombres[f.en] || f.en)}</b>${nombres[f.en] && nombres[f.en] !== f.en ? ` <span class="en">${h(f.en)}</span>` : ''}${f.jefe ? ' <span class="menor">jefe</span>' : ''}</td><td class="n">${f.x.toFixed(1).replace('.', ',')}${f.dudoso ? '<abbr title="La cadencia de este hechizo no está en los datos. Suponemos uno por segundo.">*</abbr>' : ''}</td><td class="n">${String(Math.round(f[k])).replace('.', ',')}${k === 'c' ? ' %' : ''}</td><td class="n">${(f.x / f[k] * 100).toFixed(1).replace('.', ',')}</td><td>${h(f.lugar || (f.jefe ? 'Jefe: hace falta El orden natural' : ''))}</td></tr>`;
  return doc(`Mejores espectros y bestias · Path of Exile 2 ${C.parche}`, 'Los espectros y bestias domables que más daño dan por Espíritu, calculados con los datos del parche 1.0.1.', '', `${cab('', 'espectros.html')}
<main id="contenido"><div class="portada"><h1>Espectros y bestias</h1><p class="entrada">Hemos calculado el daño base de los 609 monstruos que se pueden invocar como espectro o domar. Estos son los que más rinden por lo que cuestan.</p></div>
<section class="bloque"><h2>Espectros</h2><p>La Guardia vaal es la apuesta segura: se consigue en el acto 3, y en sus números no hay nada supuesto. Un 1 es un ataque normal del juego por segundo.</p><table class="tabla"><thead><tr><th>Espectro</th><th class="n">Daño</th><th class="n">Espíritu</th><th class="n">Daño por 100</th><th>Dónde está</th></tr></thead><tbody>${esp.map(f => fila(f, 'e')).join('')}</tbody></table></section>
<section class="bloque"><h2>Bestias</h2><p>Un compañero reserva un porcentaje de tu Espíritu, no una cantidad fija. Para domar jefes necesitas El orden natural, de la Caminante espiritual.</p><table class="tabla"><thead><tr><th>Bestia</th><th class="n">Daño</th><th class="n">Reserva</th><th class="n">Daño por 100 %</th><th>Dónde está</th></tr></thead><tbody>${bes.map(f => fila(f, 'c')).join('')}</tbody></table><p class="nota">* La cadencia de ese hechizo no está en los datos y suponemos uno por segundo: puede ser menos. Los lugares están en inglés, como en la fuente.</p></section></main>
${pie(C)}`, '<script src="web/guia.js"></script>');
};

exports.metodo = (C, B) => {
  const E = require('./plan-calculo.cjs').E, et = { campana: 'Campaña', mapas: 'Mapas', final: 'Final' }, K = [['nivel', 'Niveles de gema sobre 20', ''], ['espiritu', 'Espíritu', ''], ['efi', 'Eficiencia de reserva', ' %'], ['inc', 'Daño aumentado', ' %'], ['vel', 'Velocidad', ' %'], ['extra', 'Daño como caos', ' %']];
  const eq = t => `<table class="tabla"><thead><tr><th></th>${Object.values(et).map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${K.map(([k, n, u]) => `<tr><th scope="row">${n}</th>${Object.keys(et).map(e => `<td>${(E[t][e][k] || []).map(x => `${x.n > 0 ? '+' : '−'}${Math.abs(x.n)}${u} ${h(x.de)}`).join('<br>') || '·'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  return doc(`Método y límites · Guías de invocaciones`, 'De dónde salen los números, qué se ha comprobado y qué no.', '', `${cab('', 'metodo.html')}
<main id="contenido"><div class="portada"><h1>Método</h1><p class="entrada">De dónde sale cada número, qué hemos comprobado y qué no sabemos todavía.</p></div>
<section class="bloque" id="build"><h2>Cargar una build en el juego</h2><ol class="lista"><li>Descarga el archivo .build de la guía.</li><li>Cópialo en Documentos, My Games, Path of Exile 2, BuildPlanner.</li><li>Abre el árbol de pasivas en el juego y elige la build en el planificador.</li></ol><p>El árbol marca las pasivas y te dice qué punto es cada una. Las gemas y los huecos del inventario llevan también una nota. El formato es el <a href="https://www.pathofexile.com/developer/docs/game#buildplanner">oficial de GGG</a>, que lo llama experimental. Las habilidades que da una ascendencia o un objeto no aparecen, porque el juego no las corta de una gema.</p></section>
<section class="bloque" id="filtro"><h2>Poner el filtro de objetos</h2><ol class="lista"><li>Descarga el filtro desde la ficha de tu build. Hay tres: no muertos, bestias, y Escudero y arma viviente.</li><li>Cópialo en Documentos, My Games, Path of Exile 2.</li><li>En el juego, abre Opciones, Juego, Filtro de objetos. Elígelo y pulsa la flecha de recarga.</li></ol><p>Naranja con estrella es la base de un único de la build. Morado con rombo, una pieza con niveles de esbirros. Turquesa con hexágono, una runa, un ídolo, una joya o un regalo del Génesis que usas. Lavanda, algo sin identificar que puede traerlos. Todo lo demás lo decide el filtro ${C.filtros.version} de <a href="https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2">NeverSink</a>, que va entero debajo.</p></section>
<section class="bloque"><h2>De dónde salen los datos</h2><ul class="lista"><li>El árbol, de los <a href="https://github.com/grindinggear/poe2-skilltree-export">datos oficiales de GGG</a> para el 1.0.1. Descartamos las pasivas que tu clase no puede comprar.</li><li>El daño de esbirros, gemas y objetos, de <a href="https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2">Path of Building</a>, exportado del 1.0.1.</li><li>Lo que juega la gente, de <a href="https://poe.ninja/poe2/builds">poe.ninja</a>: ${num(C.poblacion)} personajes el ${C.fecha}.</li><li>Los nombres en español, de <a href="https://poe2db.tw/sp/">poe2db</a>.</li></ul></section>
<section class="bloque"><h2>Cómo se elige el árbol</h2><p>Un programa prueba miles de árboles conectados y se queda con el que más ejército da. Valora daño, velocidad, número de esbirros, área, vida y resistencias de los esbirros, y reserva una parte para tu propia defensa. Primero busca los mejores 60 puntos con equipo de campaña. Después los amplía hasta el final sin deshacer ninguno. La unción del amuleto se busca a la vez que la parte final, entre las pasivas que quedan fuera. Repetimos cada búsqueda desde varios puntos de partida y nos quedamos con la mejor.</p></section>
<section class="bloque"><h2>Qué hemos comprobado</h2><ul class="lista"><li>La fórmula de hechizos da 551 a 3.121 para Tormenta de muerte a nivel 20. Es la cifra que publicó GGG.</li><li>El nivel de un esbirro es el doble del nivel de su gema. Coincide con la ficha del juego.</li><li>Nuestra bestia con más daño es Zekoa. Es la que lleva el 81 % de los jugadores de Protector salvaje.</li><li>Todas las pasivas de cada ruta están conectadas y se pueden comprar con esa clase.</li></ul></section>
<section class="bloque"><h2>Qué no sabemos</h2><ul class="lista"><li>Los archivos .build y los filtros no se han cargado todavía en el juego.</li><li>Ninguna de estas rutas se ha jugado entera todavía. Las marcadas como propias no las ha publicado nadie.</li><li>El índice de daño supone que las gemas de asistencia, las ofrendas y los efectos están activos. Exhumar cuenta un 60 % del tiempo.</li><li>No calculamos tu daño, el precio de los objetos ni la supervivencia en mapas concretos.</li><li>El Escudero, el Protector de la Llama y el Arma viviente dependen de lo que les pongas, y no tienen índice.</li></ul></section>
<section class="bloque" id="equipo"><h2>Equipo de referencia</h2><h3>Ejército de no muertos</h3>${eq('muertos')}<h3>Compañeros</h3>${eq('zoo')}<p class="nota">Cada build suma encima lo que da su ascendencia. Las etapas de campaña y mapas parten de una gema de nivel 14 y 18.</p></section></main>
${pie(C)}`, '<script src="web/guia.js"></script>');
};
