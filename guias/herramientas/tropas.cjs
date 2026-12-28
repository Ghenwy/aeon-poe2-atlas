// Las tropas: cuánto Espíritu cuestan, cuántas salen y cuánto pega cada una sin aumentos. Todo sale de los datos del 1.0.1.
const D = require('./dps.cjs');
const espectro = id => D.Z[Object.keys(D.Z).find(k => k.endsWith('/' + id))];
// dps(nivel) devuelve lo que pega una unidad sin aumentos: auto sube con la velocidad; autoCd tiene espera propia y no. golpes = ataques por segundo × multiplicador × lo que pega un monstruo de su clase, para el daño de arma añadido: desde la 1.0, los fuertes lo aprovechan más.
// Mientras usa una habilidad con espera deja de dar golpes normales: se descuentan. soloCd: tropa que se queda lejos y solo usa la habilidad con espera, como la Guardia vaal y su granada
// domada: Domar bestia sube todo el daño de la bestia según el nivel de la gema, un 84 % a nivel 20
const deEsbirro = (id, op = {}) => al => {
  const m = op.espectro ? espectro(id) : D.M[id], d = D.dano(m, al, { monstruo: !!op.espectro }), T = D.at(D.AD, al), doma = op.domada ? 1 + domar(al / 2) / 100 : 1, base = T * m.damage * (m.baseDamageIgnoresAttackSpeed ? 1 : m.attackTime) * (op.espectro ? D.fix(al) * D.MD[al] / D.AD[al] : 1);
  const libre = op.soloCd ? null : d.libre, porSegundo = libre ? libre.hit * libre.rate : 0, cds = d.cds.filter(x => !x.orden), ordenes = d.cds.filter(x => x.orden), ocupa = x => porSegundo * (x.tiempo || 0);
  const suma = (l, f) => l.reduce((t, x) => t + f(x), 0), fisico = l => suma(l.filter(x => x && !x.spell), x => x.hit * x.rate / base) * m.damage * (op.espectro ? D.OCULTO : 1), golpea = l => suma(l.filter(x => x && !x.spell), x => x.rate);
  return { auto: porSegundo * doma, autoCd: suma(cds, x => (x.hit - ocupa(x)) * x.rate) * doma, golpes: fisico([libre]) * doma, golpesCd: fisico(cds) * doma, ritmo: golpea([libre]), ritmoCd: golpea(cds), topeCd: cds.length ? Math.min(...cds.map(x => (x.cd || 1 / x.rate) / x.tiempo)) : 0, ordenGolpe: ordenes.length ? Math.max(0, ...ordenes.map(x => x.hit - ocupa(x))) * doma : 0, ordenDps: suma(ordenes, x => Math.max(0, x.hit - ocupa(x)) * x.rate) * doma, vida: D.at(D.AL, al) * m.life };
};
// Esbirros que Path of Building aún no trae. Cifras de su ficha en poe2db, como múltiplos del daño base de un aliado de su nivel
const deFicha = ({ golpe = 0, cada = 1, hechizo, vida = 1 }) => al => { const T = D.at(D.AD, al), x = T * golpe / cada; return { auto: x, autoCd: 0, golpes: hechizo ? 0 : golpe / cada, golpesCd: 0, ritmo: hechizo ? 0 : 1 / cada, ritmoCd: 0, ordenGolpe: 0, ordenDps: 0, vida: D.at(D.AL, al) * vida }; };
// Cuervos amenazantes: daño continuo de la bandada, un 5 % más por cuervo, y Vuelo de la locura, que golpea cada 0,12 segundos durante 5
const VUELOS = 5 / .12, bandada = al => { const T = D.at(D.AD, al), base = 3.885209 * 7.2 * (1 + .25 * (al - 1)) * Math.pow(1.0415, al - 1) * 33.3333 / 60; return { auto: 0, autoCd: base * (1 + .05 * 25), golpes: 0, golpesCd: 0, ritmo: 0, ritmoCd: 0, ordenGolpe: T * .67 * 5.5 * VUELOS, ordenDps: T * .67 * 5.5 * VUELOS / 10, vida: 0 }; };
// Unidades que da la gema según su nivel (estadística del propio juego)
const porNivel = (k, st) => { const x = Object.values(D.S[k].statSets)[0], i = Object.keys(x.stats).find(i => x.stats[i] === st); return n => x.levels[Math.max(1, Math.min(40, Math.round(n)))][i]; };
const nada = () => ({ auto: 0, autoCd: 0, golpes: 0, golpesCd: 0, ritmo: 0, ritmoCd: 0, ordenGolpe: 0, ordenDps: 0, vida: 0 });
const domar = porNivel('SummonBeastPlayer', 'active_skill_minion_damage_+%_final');
/* Recipiente de espíritu: pelea con las habilidades de forma animal que le engarces y su propio daño, un 210 % del de un aliado. Cada habilidad distinta le sube el daño un 20 %.
   Contamos Aluvión de aceite, tres proyectiles cada segundo y medio, seis de cada diez segundos: el resto se le va en la otra habilidad y en moverse */
const recipiente = al => { const m = D.S.OilBarragePlayer.levels[Math.min(20, Math.round(al / 2))].baseMultiplier * 2.1 * 3 / 1.5 * 1.4 * .6, T = D.at(D.AD, al); return { ...nada(), auto: T * m, golpes: m, ritmo: 1.2, vida: D.at(D.AL, al) * 2.1 }; };
/* Protector de la Llama: pelea con las habilidades de bastón que le engarces, y cada una distinta le sube el daño un 20 %. Un golpe normal suyo tarda 0,72 segundos.
   Contamos Rayo atronador y Ola de tormenta por turnos, ocho de cada diez segundos: el resto se le va en moverse. Entre las dos, siete partes de cada diez son rayo. Las dos gemas, a nivel 10: más arriba piden mucha Destreza y apenas suben el daño del ejército */
const BASTON = ['FallingThunderPlayer', 'StormWavePlayer'], protector = al => { const q = BASTON.map(k => D.S[k].levels[Math.min(10, Math.round(al / 2))]), tarda = q.reduce((s, x) => s + .72 / (1 + x.attackSpeedMultiplier / 100), 0), m = q.reduce((s, x) => s + x.baseMultiplier, 0) / tarda * 1.4 * .8; return { ...nada(), auto: D.at(D.AD, al) * m, golpes: m, ritmo: 2 / tarda * .8, vida: D.at(D.AL, al) * 1.5 * 1.2 }; };
// Un zombi potenciado pega un 253 % más a nivel 20, y la calidad de la gema sube ese aumento un 25 %
const potencia = porNivel('RaiseZombiePlayer', 'power_charged_zombie_hit_damage_+%_final'), potenciado = f => al => { const p = f(al), k = 1 + 1.25 * potencia(al / 2) / 100; return { ...p, auto: p.auto * k, golpes: p.golpes * k }; };
/* Kelari solo actúa cuando se lo ordenas. Su Engaño explota donde le digas y deja un clon, que explota al usarlo otra vez y pega un 20 % más. Cada uso seguido suma un 50 %, hasta el 300 %: contamos la cadena ya en su tope.
   Un uso cada 5 segundos deja escapar al clon, que dura 4: hace falta un 25 % de recuperación. Brutalidad de Kelari da dos golpes, el cuchillo y la erupción */
const golpeDe = (m, k, al) => D.partes(D.M[m], al, k)[0].hit;
const kelari = al => ({ ...nada(), ordenDps: (golpeDe('SandDjinn', 'ExplosiveTeleportSandDjinn', al) * 2.2 * 4 + golpeDe('SandDjinn', 'KnifeThrowSandDjinn', al) * 2) / 5 });
// La escuadra de artillería del Estratega solo dispara cuando se lo ordenas: seis andanadas cada 10 segundos. La ficha del juego da el daño de una
const andanada = al => ({ ...nada(), ordenDps: golpeDe('TacticianMinion', 'DeathFromAboveDaemonMinion', al) * 6 / 10 });
// Las botas Picada de escarabajo sacan un escarabajo cada 2 segundos y dos más por cadáver. Aquí solo van los primeros. Cada uno pega un 60 % de lo que pega uno de la Maldición de Kelari: sale de sus fichas en poe2db
const picada = al => ({ ...nada(), autoCd: golpeDe('BeetleMinion', 'CorpseBeetleExplode', al) * .6 / 2 });
// Espíritu que reserva cada esqueleto: baja con el nivel de la gema
/* El Fanático de caos que lanza chispas. Contamos una chispa que acierta una vez cada 1,4 segundos y, cada 10,5, la bola de rayo azul y una de sus cinco chispas. No contamos las que atraviesan a varios ni su golpe de lanza: contra un grupo hace bastante más */
const chispas = al => { const m = espectro('VaalFlayedSpearLightningUltimatium_'), golpe = k => D.partes(m, al, k)[0].hit * D.OCULTO; return { ...nada(), auto: golpe('VaalZealotLightningSpark') / 1.4, autoCd: (golpe('GSVaalZealotLightningBlast') + golpe('VaalZealotLightningSparkNova')) / 10.5, vida: D.at(D.AL, al) * m.life }; };
/* El Tirador maraketh es nuevo de la 1.0 y no está en Path of Building: sale de su ficha en poe2db. Pega un 135 %, un tiro cada segundo y medio. Cada ocho segundos ese tiro es Disparo tornado: la flecha atraviesa a todos, al caer da alrededor un 35 % más que el tiro, por su propia habilidad, y deja tres tornados durante 2,5 segundos.
   Contra uno solo contamos la flecha, la mitad de las caídas y un golpe de cada tornado. Los tornados son hechizos: 349 de daño a nivel 65, a escala de la tabla de los monstruos */
const maraketh = al => { const g = 1.35 * D.OCULTO, tiro = D.at(D.AD, al) * g, cae = 1.35 / 2, tornado = 349 * D.at(D.MD, al) / D.at(D.MD, 65) * D.OCULTO; return { ...nada(), auto: tiro / 1.5, autoCd: (tiro * cae + 3 * tornado) / 8, golpes: g / 1.5, golpesCd: g * cae / 8, ritmo: 1 / 1.5, ritmoCd: 1 / 8, topeCd: 8 / 1.5, vida: D.at(D.AL, al) * 1.35 }; };
const reserva = k => n => D.S[k].levels[Math.max(1, Math.min(40, n))].spiritReservationFlat;
const FUEGO70 = { fis: .3, fue: .7 }, MUERTO = { muerto: 1, revive: 1 }, CUERPO = { ataque: 1, cuerpo: 1 }, DOMADA = { unico: 1, comp: 1, revive: 1, ...CUERPO, disp: .2, efi: 10 };
/* calidad: lo que suma la gema al 20 %, sin el efecto que poe2db marca como «Advanced Thaumaturgy»: ese solo lo tiene el Legionario gemita, y son suyos el segundo y tercer proyectil del Pirómano y los cuatro zombis de más. rabia: con furia, los desgarradores ganan un 1 % de daño y un 3 % de velocidad por punto, hasta 30, y la calidad lo sube un 20 %. La furia les llega con Furia III o con su orden.
   intocable: el enemigo no puede dañarlo. cupo: tiene un límite y no caduca, así que Sobreabundancia da una unidad más sin pagar nada. gratis: unidades sin coste. fue y dex: aumento por punto de Fuerza y de Destreza del jugador. disp: dispersión del daño, 30 % si no se dice.
   Lo que le hacen al enemigo sin órdenes: rompe su armadura, envenena, electrocuta, congela o lo quema. intimida: solo con su orden.
   bulto: sitio que ocupa en el suelo quien pelea cuerpo a cuerpo. Los insectos y las calaveras no estorban.
   critico: probabilidad base, si no es el 5 % de todos. critDano: daño crítico propio. ruge: parte del tiempo que tiene intimidado al enemigo. anima: daño físico adicional que da a todos, repartido en el tiempo. vel: velocidad propia. efi: eficiencia de reserva que da la gema al 20 % de calidad */
const TROPAS = {
  guerrero: { es: 'Guerrero esqueleto', en: 'Skeletal Warrior', coste: reserva('SummonSkeletalWarriorsPlayer'), gratis: 2, ...MUERTO, ...CUERPO, bulto: 1, dps: deEsbirro('RaisedSkeletonWarriors') },
  tirador: { es: 'Tirador esqueleto', en: 'Skeletal Sniper', coste: reserva('SummonSkeletalSnipersPlayer'), ...MUERTO, ataque: 1, proyectil: 1, manda: 1, calidad: 1.2, dps: deEsbirro('RaisedSkeletonSniper') },
  piromano: { es: 'Pirómano esqueleto', en: 'Skeletal Arsonist', coste: reserva('SummonSkeletalArsonistsPlayer'), ...MUERTO, ataque: 1, area: 1, proyectil: 1, explota: 1, manda: 1, tipos: FUEGO70, dps: deEsbirro('RaisedSkeletonArsonist') },
  escarcha: { es: 'Mago de escarcha esqueleto', en: 'Skeletal Frost Mage', coste: reserva('SummonSkeletalFrostMagesPlayer'), ...MUERTO, hechizo: 1, proyectil: 1, manda: 1, congela: 1, critico: 11, tipos: { fri: 1 }, calidad: 1.2, dps: deEsbirro('RaisedSkeletonFrostMage') },
  tormenta: { es: 'Mago de tormentas esqueleto', en: 'Skeletal Storm Mage', coste: reserva('SummonSkeletalStormMagesPlayer'), ...MUERTO, hechizo: 1, movil: 1, electrocuta: 1, manda: 1, critico: 9, tipos: { ray: 1 }, dps: deEsbirro('RaisedSkeletonStormMage') },
  segador: { es: 'Desgarrador esqueleto', en: 'Skeletal Reaver', coste: reserva('SummonSkeletalReaversPlayer'), ...MUERTO, ...CUERPO, rabia: 1.2, bulto: 1, manda: 1, dps: deEsbirro('RaisedSkeletonReaver') },
  bruto: { es: 'Bruto esqueleto', en: 'Skeletal Brute', coste: reserva('SummonSkeletalBrutesPlayer'), ...MUERTO, ...CUERPO, intimida: 1, bulto: 1.5, manda: 1, dps: deEsbirro('RaisedSkeletonBrute') },
  clerigo: { es: 'Clérigo esqueleto', en: 'Skeletal Cleric', coste: reserva('SummonSkeletalClericsPlayer'), ...MUERTO, apoyo: 1, cura: 1, dps: nada },
  // Los espectros de vida y daño normales cuestan un 35 % menos desde la 1.0: la Guardia vaal pasa de 50 a 32
  // No pega: maldice. Solo cuenta lo que ocupa
  rompecostillas: { es: 'Espectro: Rompecostillas', en: 'Spectre: Ribrattle', coste: 27, ...MUERTO, unico: 1, dps: nada },
  guardia: { es: 'Espectro: Guardia vaal', en: 'Spectre: Vaal Guard', coste: 32, ...MUERTO, ataque: 1, area: 1, proyectil: 1, explota: 1, movil: 1, soloCd: 1, disp: .2, tipos: { fis: .8, fue: .2 }, calidad: 1.2, dps: deEsbirro('VaalGuardMortarLiving', { espectro: 1, soloCd: 1 }) },
  fanatico: { es: 'Espectro: Fanático de caos', en: 'Spectre: Chaos Zealot', coste: 39, ...MUERTO, hechizo: 1, proyectil: 1, critico: 7, calidad: 1.2, tipos: { ray: 1 }, dps: chispas },
  recolector: { es: 'Espectro: Cosechador de plaga', en: 'Spectre: Plague Harvester', coste: 84, ...MUERTO, ...CUERPO, disp: .2, calidad: 1.2, dps: deEsbirro('PlagueBringer', { espectro: 1 }) },
  /* Los animales también se atan como espectros, y como espectros cuentan como no muertos. Costes medidos en la 1.0 por la wiki de espectros de Truditoru, o los de un monstruo con la misma vida.
     La picadora no está en Path of Building: sus cifras son las de su ficha. */
  saqueador: { es: 'Espectro: Saqueador del clan del sol', en: 'Spectre: Sun Clan Scavenger', coste: 84, ...MUERTO, ...CUERPO, disp: .2, calidad: 1.2, bulto: 1.5, dps: deEsbirro('HyenaCentaurSpear', { espectro: 1 }) },
  colmillo: { es: 'Espectro: Jabalí colmillo siniestro', en: 'Spectre: Diretusk Boar', coste: 71, ...MUERTO, ...CUERPO, disp: .2, calidad: 1.2, bulto: 1.5, dps: deEsbirro('GoreCharger', { espectro: 1 }) },
  avispon: { es: 'Espectro: Avispa abrumadora', en: 'Spectre: Swarming Wasp', coste: 24, ...MUERTO, ...CUERPO, disp: .2, calidad: 1.2, dps: deEsbirro('TwilightOrderPlagueSwarm', { espectro: 1 }) },
  plaga: { es: 'Espectro: Enjambre de plaga', en: 'Spectre: Plague Swarm', coste: 24, ...MUERTO, ...CUERPO, disp: .2, calidad: 1.2, dps: deEsbirro('PlagueSwarm', { espectro: 1 }) },
  hormiga: { es: 'Espectro: Hormiga picadora del acto 3', en: 'Spectre: Nettle Ant', coste: 24, ...MUERTO, ...CUERPO, disp: .2, calidad: 1.2, bulto: .8, dps: deEsbirro('NettleAntSummoned', { espectro: 1 }) },
  picadora: { es: 'Espectro: Hormiga picadora del acto 6', en: 'Spectre: Serrated Vermin', coste: 32, ...MUERTO, ...CUERPO, disp: .2, calidad: 1.2, bulto: .8, dps: deFicha({ golpe: 1.25, cada: .69 }) },
  maraketh: { es: 'Espectro: Tirador maraketh', en: 'Spectre: Maraketh Marksman', coste: 50, ...MUERTO, ataque: 1, proyectil: 1, disp: .2, calidad: 1.2, dps: maraketh },
  // Más vida y más daño que ningún otro espectro de su precio. Es lento, pero alcanza lejos
  sangre: { es: 'Espectro: Elemental de sangre', en: 'Spectre: Blood Elemental', coste: 58, ...MUERTO, ...CUERPO, disp: .2, calidad: 1.2, bulto: 1.5, dps: deEsbirro('LiquidElementalBlood', { espectro: 1 }) },
  // Un 40 % más de vida y un 15 % más de daño que otros de su precio, pero anda despacio
  terracota: { es: 'Espectro: Soldado de terracota', en: 'Spectre: Terracotta Soldier', coste: 36, ...MUERTO, ...CUERPO, disp: .2, calidad: 1.2, bulto: 1.2, dps: deEsbirro('TerracottaGuardianSceptre', { espectro: 1 }) },
  // Corren más que tú. El orok solo tiene su golpe normal; el guardia, además, aparece al lado del enemigo cada tres segundos
  orok: { es: 'Espectro: Asesino orok', en: 'Spectre: Orok Throatcutter', coste: 32, ...MUERTO, ...CUERPO, disp: .2, calidad: 1.2, bulto: 1, dps: deEsbirro('CannibalTribeDagger', { espectro: 1 }) },
  carcelero: { es: 'Espectro: Guardia eterno', en: 'Spectre: Eternal Guard', coste: 39, ...MUERTO, ...CUERPO, critico: 6, disp: .2, calidad: 1.2, bulto: 1, dps: deEsbirro('UpperPrisonStalker', { espectro: 1 }) },
  enjambre: { es: 'Enjambre voraz', en: 'Ravenous Swarm', coste: 30, unidades: porNivel('RavenousSwarmPlayer', 'ravenous_swarm_maximum_swarm_count'), unico: 1, ...CUERPO, area: 1, intocable: 1, cupo: 1, rompe: 1, envenena: 1, dps: deEsbirro('RavenousSwarm') },
  // Los saca el Magus, que también maldice y expone: contamos que mantiene la mitad de los que caben
  espiritus: { es: 'Espíritus encolerizados', en: 'Raging Spirits', coste: 30, unidades: 12, uso: .5, unico: 1, temporal: 1, muerto: 1, ...CUERPO, disp: .2, tipos: FUEGO70, dps: deEsbirro('SummonedRagingSpirit') },
  osamenta: { es: 'Exhumar', en: 'Unearth', coste: 0, unidades: porNivel('UnearthPlayer', 'base_number_of_skeletal_constructs_allowed'), unico: 1, temporal: 1, muerto: 1, ...CUERPO, uso: .5, bulto: .8, manos: 1, dps: deEsbirro('UnearthBoneConstruct') },
  zombi: { es: 'Levantar zombi', en: 'Raise Zombie', coste: 0, unidades: 10, unico: 1, temporal: 1, muerto: 1, ...CUERPO, uso: .8, bulto: 1, manos: 1, dps: deEsbirro('RaisedZombie') },
  // Con la Mano de lágrimas negras no caducan y salen siempre potenciados. Con el Umbilicus Immortalis no mueren, pero pegan menos cuanto más heridos están: contamos un 80 %
  eterno: { es: 'Zombi', en: 'Raise Zombie', coste: 0, unidades: 10, unico: 1, temporal: 1, muerto: 1, ...CUERPO, uso: .8, bulto: 1, dps: potenciado(deEsbirro('RaisedZombie')) },
  sabueso: { es: 'Sabueso infernal', en: 'Infernal Hound', coste: 0, unidades: 1, unico: 1, ...CUERPO, revive: 1, bulto: 1.2, quema: 1, dps: deEsbirro('SummonedHellhound') },
  lobos: { es: 'Manada de lobos', en: 'Wolf Pack', coste: 60, unidades: n => porNivel('WolfPackPlayer', 'skill_wolf_pack_size')(n) + (n >= 20 ? 1 : 0), unico: 1, comp: 1, revive: 1, ...CUERPO, bulto: .8, dps: deEsbirro('WolfMinion') },
  // Aúlla cada 20 segundos: durante 8, sus aliados ganan un 20 % del daño como físico
  lobazmeri: { es: 'Lobo azmeriano', en: 'Azmerian Wolf', coste: 0, unico: 1, comp: 1, revive: 1, ...CUERPO, anima: 8, bulto: 1.2, dps: deEsbirro('AzmerianWolf') },
  // Ruge cada 12 segundos e intimida durante 8
  oso: { es: 'Protector salvaje', en: 'Wild Protector', coste: 0, unico: 1, comp: 1, revive: 1, ...CUERPO, ruge: .67, bulto: 1.5, dps: deEsbirro('BearCompanion') },
  recipiente: { es: 'Recipiente de espíritu', en: 'Spirit Vessel', coste: 0, unico: 1, comp: 1, revive: 1, ataque: 1, area: 1, proyectil: 1, vel: 25, dps: recipiente },
  protector: { es: 'Protector de la Llama', en: 'Keeper of the Flame', coste: 0, unico: 1, comp: 1, revive: 1, ...CUERPO, area: 1, disp: 0, tipos: { fis: .3, ray: .7 }, dps: protector },
  // Bestias domadas. Puñoplateado, Zekoa y el Sargento cuadrila son el mismo gorila, con un 15 % de crítico. El Sargento reserva menos
  sargento: { es: 'Sargento cuadrila', en: 'Quadrilla Sergeant', pct: 42.3, ...DOMADA, critico: 15, bulto: 2, dps: deEsbirro('SoulCoreQuadrillaMinion', { espectro: 1, domada: 1 }) },
  carronero: { es: 'Saqueador del clan del sol', en: 'Sun Clan Scavenger', pct: 42.3, ...DOMADA, bulto: 1.5, dps: deEsbirro('HyenaCentaurSpear', { espectro: 1, domada: 1 }) },
  jabali: { es: 'Jabalí colmillo siniestro', en: 'Diretusk Boar', pct: 39, ...DOMADA, bulto: 1.5, dps: deEsbirro('GoreCharger', { espectro: 1, domada: 1 }) },
  hormigaDomada: { es: 'Hormiga picadora del acto 3', en: 'Nettle Ant', pct: 24.9, ...DOMADA, bulto: .8, dps: deEsbirro('NettleAntSummoned', { espectro: 1, domada: 1 }) },
  hienas: { es: 'Compañeros hiénidos', en: 'Cackling Companions', coste: 0, unidades: porNivel('HyenaCacklePlayer', 'skill_hyena_cackle_size'), unico: 1, comp: 1, revive: 1, ...CUERPO, bulto: .8, dps: deEsbirro('HyenaMinion') },
  licantropos: { es: 'Manada de hombres lobo', en: 'Werewolf Pack', coste: 0, unidades: porNivel('WerewolfPackPlayer', 'skill_werewolf_pack_size'), unico: 1, comp: 1, revive: 1, ...CUERPO, bulto: 1, dps: deFicha({ golpe: 1.05, cada: 1.17, vida: 1.05 }) },
  /* Salen de Acometida: uno por cada enemigo que muere con la señal puesta. No gastan Espíritu, no caducan ni cuentan como compañeros, pero tampoco reviven: son esbirros temporales. Contamos que tienes ocho de cada diez.
     gemaCuerpo: la gema lleva las etiquetas de esbirro y de cuerpo a cuerpo, así que le llegan los niveles de las dos */
  acometida: { es: 'Acometida', en: 'Pounce', coste: 0, unidades: porNivel('WolfPounceSummonWolfPlayer', 'number_of_wolves_allowed'), unico: 1, temporal: 1, gemaCuerpo: 1, ...CUERPO, uso: .8, bulto: .8, dps: deEsbirro('WolfMinion') },
  rhoa: { es: 'Montura de rhoa', en: 'Rhoa Mount', coste: 100, unico: 1, comp: 1, revive: 1, ...CUERPO, dps: deEsbirro('SummonedRhoa') },
  azmeri: { es: 'Enjambres azmerianos', en: 'Azmerian Swarms', coste: 0, unidades: 8, unico: 1, ...CUERPO, intocable: 1, dex: 1 / 5, manos: 1, tipos: { fue: 1 }, porDolencia: porNivel('AzmerianSwarmPlayer', 'minion_damage_+%_final_per_different_elemental_ailment_on_target'), dps: deEsbirro('AzmerianSwarm') },
  ancestros: { es: 'Espíritus ancestrales', en: 'Ancestral Spirits', coste: 0, unico: 1, ...CUERPO, fue: 1, dex: 1 / 3, manos: 1, dps: deFicha({ golpe: 1.4 }) },
  // Salen de los pilares de Foco sísmico al reventarlos con un grito, con el nivel de ese golpe. Duran 20 segundos: contamos que mantienes cuatro de cada cinco
  piedras: { es: 'Roca escurridiza', en: 'Skittering Stone', coste: 0, unidades: 12, unico: 1, ataque: 1, fue: 1, manos: 1, uso: .8, dps: deEsbirro('SkitteringStone') },
  cuervos: { es: 'Cuervos amenazantes', en: 'Spiralling Conspiracy', coste: 0, unico: 1, dot: 1, ataque: 1, area: 1, intocable: 1, topeOrden: n => 1000 / porNivel('SummonSpiralingConspiracyPlayer', 'tangmazu_raven_added_to_your_flock_every_x_msec_a_rare_or_unique_enemy_is_in_your_presence')(n), dps: bandada },
  verisium: { es: 'Manifestaciones de verisium', en: 'Verisium Manifestations', coste: 30, unidades: 10, unico: 1, ataque: 1, manos: 1, dps: deFicha({ golpe: 1.05, vida: .25 }) },
  escarabajos: { es: 'Maldición de Kelari', en: "Kelari's Malediction", coste: 0, unico: 1, hechizo: 1, uso: .5, dps: al => ({ ...nada(), autoCd: D.dano(D.M.BeetleMinion, al).total / .9 }) },
  // No es una tropa: Blasfemia convierte una maldición en aura, así que maldice sin que la lances
  blasfemia: { es: 'Blasfemia', en: 'Blasphemy', coste: 60, unico: 1, apoyo: 1, dps: nada },
  // Tampoco lo es: lo que da está en b.estandarte. No es una habilidad de esbirros, así que su eficiencia no le llega
  estandarte: { es: 'Estandarte de guerra', en: 'War Banner', coste: 30, unico: 1, apoyo: 1, ajena: 1, dps: nada },
  presencia: { es: 'Presencia marchitante', en: 'Withering Presence', coste: 30, unico: 1, apoyo: 1, dps: nada },
  // Es una copia de tu maza: pega lo que ella, un 50 % más desde la 1.0, y lo de tu arma va en b.arma
  arma: { es: 'Manifestar arma', en: 'Manifest Weapon', coste: 0, unico: 1, comp: 1, ...CUERPO, intocable: 1, fue: 1, dex: 1 / 3, dps: al => ({ ...nada(), golpes: 1.5 * 1.1, ritmo: 1.1, vida: D.at(D.AL, al) * 1.5 }) },
  ruzhan: { es: 'Ruzhan', en: 'Ruzhan, the Blazing Sword', coste: 0, unico: 1, hechizo: 1, area: 1, intocable: 1, tipos: { fue: 1 }, dps: deEsbirro('FireDjinn', { ordenes: ['LivingBomb', 'Meteor'] }) },
  kelari: { es: 'Engaño de Kelari', en: "Kelari's Deception", coste: 0, unico: 1, hechizo: 1, area: 1, intocable: 1, manda: 1, critico: 15, critDano: 50, dps: kelari },
  picada: { es: 'Enjambre de escarabajos', en: 'Beetle Swarm', coste: 0, unico: 1, hechizo: 1, area: 1, intocable: 1, critico: 15, dps: picada },
  artilleria: { es: 'Fuego de apoyo', en: 'Supporting Fire', coste: 0, unico: 1, ataque: 1, proyectil: 1, area: 1, intocable: 1, manda: 1, fue: 1, disp: .2, dps: andanada },
  // Deja un charco de hielo donde pega. Los datos no dicen cuántas púas lanza en cada ataque, así que su daño no se cuenta
  cangrejo: { es: 'Espectro: Cangrejo tropical', en: 'Spectre: Quill Crab', coste: 24, ...MUERTO, proyectil: 1, ataque: 1, dps: nada },
  navira: { es: 'Fractura de Navira', en: "Navira's Fracturing", coste: 0, unico: 1, hechizo: 1, area: 1, intocable: 1, manda: 1, critico: 12, tipos: { fri: 1 }, dps: deEsbirro('WaterDjinn', { ordenes: ['ChilledGroundBurst'] }) },
  barrera: { es: 'Esbirros de barrera', en: 'Wardbound Minions', coste: 0, unico: 1, temporal: 1, porBarrera: 1, hechizo: 1, area: 1, manos: 1, uso: .67, tipos: { fri: 1 }, dps: deEsbirro('Wardbound') }
};
module.exports = { TROPAS };
