// La figura de cada tropa, si el portal ya la tiene. Qué tropa lleva qué figura y de qué color es su luz lo dice portal/js/ejercito.js.
// Una tropa nueva sale sola en las guías en cuanto existen portal/img/legion/retrato-<figura>.webp y lamina-<figura>.webp.
const fs = require('fs'), path = require('path');
const PORTAL = path.join(__dirname, '../../portal'), lee = f => new Function('window', fs.readFileSync(f, 'utf8'));
const w = {}; lee(path.join(PORTAL, 'js/ejercito.js'))(w);
const { TROPAS, enEscena, enRetrato, orden, plan } = w.Ejercito;
// atlas.js lo escribe la misma generación, justo antes que las páginas
let atlas; const ejercito = id => (atlas ??= (lee(path.join(__dirname, '../datos/atlas.js'))(w), w.ATLAS)).builds[id];
const imagen = (t, tipo) => { const f = TROPAS[t] && `portal/img/legion/${tipo}-${enRetrato(t)}.webp`; return f && fs.existsSync(path.join(PORTAL, '..', f)) ? f : null; };

const luz = t => TROPAS[t]?.luz || 'brasa';
// raiz: camino de la página hasta guias/. Sin figura todavía, una llama con el color de su familia
exports.retrato = (t, raiz) => { if (!TROPAS[t]) return ''; const f = imagen(t, 'retrato'); return `<span class="retrato${f ? '' : ' llama'}" style="--f:var(--${luz(t)})">${f ? `<img src="${raiz}../${f}" width="300" height="170" alt="" loading="lazy">` : ''}</span>`; };
// El mismo retrato, que lleva a su ficha del bestiario. Vacío si aún no tiene figura
exports.enBestiario = (t, raiz, nombre) => { const f = imagen(t, 'retrato'); return f ? `<a class="retrato" href="${raiz}../portal/bestiario.html?ficha=${enEscena(t)}#coleccion" aria-label="${nombre}, en el bestiario" style="--f:var(--${luz(t)})"><img src="${raiz}../${f}" width="300" height="170" alt="" loading="lazy"></a>` : ''; };
exports.lamina = (t, raiz) => { const f = imagen(t, 'lamina'); return f ? `<figure class="lamina" style="--f:var(--${luz(t)})"><img src="${raiz}../${f}" width="480" height="640" alt="" loading="lazy"></figure>` : ''; };
// Las tropas que dan nombre al ejército, la primera delante. cara: la que lo enseña, para que dos ejércitos con la misma no se confundan. Vacío en el Escudero, que no es una tropa del portal
exports.suyas = id => { const e = ejercito(id); return e.ejercito.final?.filas.every(f => TROPAS[f.t]) && e.ejercito.final.filas.length ? orden(e).propias.sort((a, b) => (b === e.cara) - (a === e.cara)).slice(0, 2) : []; };
exports.luz = id => luz(exports.suyas(id)[0]);
// El personaje de una clase, si ya tiene figura. Los demás se llaman como su clase. El Duelista no tiene: lleva su estandarte, como en la portada
const QUIEN = { bruja: 'invocadora', guerrero: 'titan', duelista: 'estandarte' };
exports.personaje = (clase, raiz) => { const f = `portal/img/legion/lamina-${QUIEN[clase] ?? clase}.webp`; return fs.existsSync(path.join(PORTAL, '..', f)) ? `<img class="quien" src="${raiz}../${f}" width="480" height="640" alt="" loading="lazy">` : ''; };
// Lo que sale detrás del personaje en la entrada de su clase: la escena de portal/js/legion.js con el ejército que encabeza la lista
exports.entrada = (clase, id) => { const hay = exports.suyas(id).length, l = hay ? plan(ejercito(id)).slice(0, 5).map(([k, n]) => `${k}:${Math.min(n, 9)}`).join(',') : ''; return `data-lider="${clase}" data-tropa="${l}" data-luz="${exports.luz(id)}"`; };
