// Compara los avisos de un analizador con los que había, apuntados en herramientas/linea-base.json. Sin dependencias.
//   node herramientas/linea-base.mjs eslint salida.json            falla si alguna regla tiene más avisos que en la línea base
//   node herramientas/linea-base.mjs clippy salida.json --apunta   deja las cifras de ahora como línea base
// No arregla ningún aviso: impide que crezcan sin que nadie lo decida. GitHub lo pasa en «Análisis» y en «Desktop», y no bloquea.
import {readFileSync, writeFileSync, realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

// ESLint escribe una lista de archivos con sus mensajes. cargo, una línea de JSON por cada mensaje del compilador
export function cuenta(herramienta, texto) {
  const lineas = herramienta === 'eslint' ? [] : texto.split('\n').filter(Boolean).map(l => JSON.parse(l));
  const reglas = herramienta === 'eslint'
    ? JSON.parse(texto).flatMap(archivo => archivo.messages.map(m => m.ruleId ?? 'no se pudo leer'))
    : lineas.filter(l => l.reason === 'compiler-message' && l.message.code).map(l => l.message.code.code);
  // cargo acaba con una línea que dice si terminó de compilar. Sin ella no hay cifras, y eso no puede pasar por una mejora
  if (herramienta !== 'eslint' && !lineas.some(l => l.reason === 'build-finished' && l.success)) reglas.push('no terminó de compilar');
  const cuentas = {};
  for (const regla of reglas.sort()) cuentas[regla] = (cuentas[regla] ?? 0) + 1;
  return cuentas;
}

export function compara(ahora, antes) {
  const cambios = [...new Set([...Object.keys(ahora), ...Object.keys(antes)])].sort().map(regla => [regla, antes[regla] ?? 0, ahora[regla] ?? 0]);
  return {peor: cambios.filter(([, a, b]) => b > a), mejor: cambios.filter(([, a, b]) => b < a)};
}

export function informe(ahora, antes) {
  if (!antes) return {codigo: 0, texto: 'Sin línea base. Las cifras de ahora:\n' + Object.entries(ahora).map(([regla, n]) => `  ${regla}: ${n}`).join('\n')};
  const {peor, mejor} = compara(ahora, antes), lista = cambios => cambios.map(([regla, a, b]) => `  ${regla}: de ${a} a ${b}`).join('\n');
  return {codigo: peor.length ? 1 : 0, texto: [
    peor.length && 'Hay más avisos que en la línea base:\n' + lista(peor),
    mejor.length && 'Hay menos avisos que en la línea base. Se baja con --apunta:\n' + lista(mejor),
    !peor.length && !mejor.length && 'Los mismos avisos que en la línea base.',
  ].filter(Boolean).join('\n')};
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [herramienta, salida, apunta] = process.argv.slice(2), base = fileURLToPath(new URL('./linea-base.json', import.meta.url));
  const lineas = JSON.parse(readFileSync(base, 'utf8')), ahora = cuenta(herramienta, readFileSync(salida, 'utf8'));
  if (apunta === '--apunta') {
    writeFileSync(base, JSON.stringify({...lineas, [herramienta]: ahora}, null, 2) + '\n');
    console.log('Línea base de ' + herramienta + ' apuntada.');
  } else {
    const r = informe(ahora, lineas[herramienta]);
    console.log(r.texto);
    process.exitCode = r.codigo;
  }
}
