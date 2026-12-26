// Modificadores que conserva una bestia rara al domarla, hasta cuatro. Cifras de la ficha de Domar bestia en poe2db, 1.0.1
/* crit: aumento de su probabilidad de crítico. vel, inc, gana y choque: solo para ella o para quien ella golpea. pone: lo que le hace al enemigo.
   aura: lo que da a todos tus aliados a cinco metros. Dos bestias con la misma aura no la suman. t: lo que se cuenta en la página */
const extra = (n, k, en) => ({ es: `Daño de ${n} extra`, en, gana: { [k]: 40 }, t: `Gana un 40 % de su daño como ${n}.` });
const MODS = {
  criticos: { es: 'Críticos adicionales', en: 'Extra Crits', crit: 300, t: 'Un 300 % más de probabilidad de crítico. Al gorila lo lleva del 15 al 60 %. A las demás, del 5 al 20 %.' },
  celeridad: { es: 'Aura de celeridad', en: 'Haste Aura', aura: { vel: 20 }, t: '20 % de velocidad de ataque para todos tus aliados a cinco metros.' },
  fisica: { es: 'Aura de daño físico adicional', en: 'Extra Physical Damage Aura', aura: { incFis: 40 }, t: '40 % de daño físico para todos tus aliados a cinco metros.' },
  furiosa: { es: 'Enfurecido', en: 'Enraged', vel: 25, inc: 30, t: '30 % de daño y 25 % de velocidad, solo para ella y a ratos. Lo contamos como si durase siempre, así que es lo máximo que puede dar.' },
  rapida: { es: 'Acelerado', en: 'Hasted', vel: 30, t: '30 % de velocidad, solo para ella. No lo confundas con el aura.' },
  caos: extra('caos', 'cao', 'Extra Chaos Damage'), fuego: extra('fuego', 'fue', 'Extra Fire Damage'), frio: extra('hielo', 'fri', 'Extra Cold Damage'), rayo: extra('rayo', 'ray', 'Extra Lightning Damage'),
  electrocuta: { es: 'Todo su daño electrocuta', en: 'All Damage Shocks', choque: 20, t: 'Con las Runas de liderazgo ya electrocutas casi siempre.' },
  rompe: { es: 'Rompe la armadura', en: 'Breaks Armour', pone: 'roto', t: 'Ya lo hace el Enjambre voraz.' }
};
module.exports = { MODS };
