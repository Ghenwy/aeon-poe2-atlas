'use strict';
// Loads the tree and does the sums away from the panel, which never waits. It
// lives only while there is something to answer.
self.window=self;
importScripts('../guias/datos/atlas.js','../guias/datos/arbol.js','../optimizador/datos/arbol.js','../optimizador/datos/ejercitos.js',
  '../optimizador/js/datos.js','../optimizador/js/registro.js','../optimizador/js/motor.js','../optimizador/js/plan.js','next.js');
const answer=Next({ARBOL,PASIVAS,EJERCITOS,ATLAS,Arbol,Registro,Motor,Plan});
onmessage=({data})=>postMessage(answer(data));
