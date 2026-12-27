/* Un tema: lo largo, plegado (portal/css/aeon.css). El emblema dice de qué va y el resumen, qué hay dentro: cerrado ya tiene que servir */
const tema = (id, emblema, titulo, resumen, dentro) => `<details class="tema" id="tema-${id}"${emblema ? ` data-emblema="${emblema}"` : ''}><summary><h3>${titulo}</h3><span>${resumen}</span></summary><div>
${dentro}</div></details>`;
const temas = l => `<div class="temas" data-temas><button type="button" class="enlace abre" data-abre-todo hidden></button>
${l.filter(Boolean).join('\n')}</div>`;
// Lo que se explica en otra página: la misma pieza, pero lleva allí
const va = (href, emblema, titulo, resumen) => `<a class="tema"${emblema ? ` data-emblema="${emblema}"` : ''} href="${href}"><h3>${titulo}</h3><span>${resumen}</span></a>`;
module.exports = { tema, temas, va };
