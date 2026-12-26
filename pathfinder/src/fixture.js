'use strict';
// Deliberately fictional graph. Coordinates are local SVG units.
const valley = {
  nodes:{
    start:{x:95,y:326,name:'Entrada'},
    fork:{x:220,y:247,name:'Bifurcación'},
    arch:{x:385,y:220,name:'Arco'},
    spirit:{x:196,y:93,name:'Espíritu',goal:true,permanent:true,rank:1},
    passive:{x:437,y:76,name:'Punto de pasiva',goal:true,permanent:true,rank:2},
    boss:{x:530,y:317,name:'Jefe opcional',goal:true,rank:3},
    quest:{x:298,y:387,name:'Misión secundaria',goal:true,rank:4},
    exit:{x:634,y:133,name:'Siguiente mapa',goal:true,exit:true,rank:5},
    event:{name:'Encuentro variable',goal:true,rank:6}
  },
  edges:[['start','fork'],['fork','spirit'],['fork','arch'],['spirit','passive'],
    ['arch','passive'],['arch','boss'],['fork','quest'],['quest','boss'],['boss','exit'],['arch','exit']]
};
if (typeof module !== 'undefined') module.exports = valley;
