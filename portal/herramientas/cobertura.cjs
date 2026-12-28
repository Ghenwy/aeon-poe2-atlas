// Inventario local. Cada tropa cuenta como máximo una vez por build, aunque cambie la etapa.
const { existsSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const { TROPAS } = require('../../guias/herramientas/ejercito.cjs');
const { builds } = require('../../guias/herramientas/plan-calculo.cjs');

// Qué figura lleva cada tropa lo dice js/ejercito.js
const w = {}; new Function('window', readFileSync(join(__dirname,'../js/ejercito.js'),'utf8'))(w);
const usos = new Map(Object.keys(TROPAS).map(id => [id, new Set()]));
for (const [nombre, build] of Object.entries(builds)) {
  for (const etapa of Object.values(build.equipo)) {
    for (const { t } of etapa.plan) {
      if (!usos.has(t)) throw new Error('Tropa desconocida en '+nombre+': '+t);
      usos.get(t).add(nombre);
    }
  }
}
const fichas = [...usos].map(([id, planes]) => {
  const { cara, escena } = w.Ejercito.TROPAS[id] ?? {}, clave = cara || escena || id;
  const arte = ['lamina','retrato'].map(tipo => existsSync(join(__dirname,'../img/legion',tipo+'-'+clave+'.webp')));
  if (arte[0] !== arte[1]) throw new Error('Falta una lámina o un retrato para '+id);
  return { id, nombre:TROPAS[id].es, arte:arte[0], builds:planes.size };
});
fichas.sort((a,b) => b.builds-a.builds || a.id.localeCompare(b.id));
console.table(fichas);
console.log(fichas.filter(f=>f.arte).length+' de '+fichas.length+' tropas con lámina y retrato. '+Object.keys(builds).length+' builds revisadas.');
