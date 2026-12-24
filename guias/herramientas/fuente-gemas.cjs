// Tabla de gemas del juego: identificador para los archivos .build
const fs = require('fs'), L = require('./lua.cjs'), src = fs.readFileSync(__dirname + '/datos/pob/Gems.lua', 'utf8'), T = L(src, src.indexOf('return') + 6).v;
const por = {}; for (const g of Object.values(T)) if (g.name && !por[g.name]) por[g.name] = g; module.exports = n => por[n] || null;
