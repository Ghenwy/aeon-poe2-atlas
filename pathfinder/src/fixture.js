'use strict';
// Deliberately fictional graph. Coordinates are local SVG units.
const valley = {
  nodes:{
    start:{x:95,y:326,name:'Entrada'},
    fork:{x:220,y:247,name:'Bifurcación'},
    arch:{x:385,y:220,name:'Arco'},
    spirit:{x:196,y:93,name:'Espíritu',color:'#ceb1ff',goal:true,permanent:true,rank:1},
    passive:{x:437,y:76,name:'Punto de pasiva',color:'#ffda86',goal:true,permanent:true,rank:2},
    boss:{x:530,y:317,name:'Jefe opcional',color:'#ff9183',goal:true,rank:3},
    quest:{x:298,y:387,name:'Misión secundaria',color:'#95ceff',goal:true,rank:4},
    exit:{x:634,y:133,name:'Siguiente mapa',color:'#f0f4ee',goal:true,exit:true,rank:5},
    event:{name:'Encuentro variable',color:'#ffc081',goal:true,rank:6}
  },
  edges:[['start','fork'],['fork','spirit'],['fork','arch'],['spirit','passive'],
    ['arch','passive'],['arch','boss'],['fork','quest'],['quest','boss'],['boss','exit'],['arch','exit']]
};
if (typeof module !== 'undefined') module.exports = valley;
