/* Claves de guias/herramientas/ejercito.cjs cuando existe la unidad.
   Los perfiles describen cómo distinguirla, sin fijar costes ni tiradas de equipo. */
(() => {
  const fichas = {
    escarcha: {
      nombre: "Mago de escarcha", corto: "Escarcha", tipo: "Invocación · No muerto",
      luz: "escarcha", modelos: ["escarcha0", "escarcha1"],
      alt: "Esqueleto con corona de hielo, báculo de cristal y carámbanos sobre la mano abierta.",
      nota: "Cuando tu primera línea aguanta el golpe, el resto del ejército gana tiempo para atacar.",
      rasgos: [["Gema", "Mago de escarcha esqueleto"], ["Orden", "Apunta a tus esbirros agrupados para cubrirlos con armadura de hielo."]]
    },
    tormenta: {
      nombre: "Mago de tormentas", corto: "Tormentas", tipo: "Invocación · No muerto",
      luz: "escarcha", modelos: ["tormenta0","tormenta1"],
      alt: "Esqueleto con manto azul y un báculo de ramas retorcidas que encierra un rayo.",
      nota: "Lanza rayos desde lejos. El báculo le chispea hasta cuando está parado, así que lo encontrarás enseguida.",
      rasgos: [["Gema", "Mago de tormentas esqueleto"], ["Orden", "Cae un rayo sobre cada esqueleto que haya en el suelo y electrocuta alrededor."]]
    },
    guerrero: {
      nombre: "Guerrero esqueleto", corto: "Guerrero", tipo: "Invocación · No muerto",
      luz: "alma", modelos: ["guerrero0","guerrero1","guerrero2"],
      alt: "Esqueleto con casco de nasal y crin, medio peto sobre las costillas, espada mellada y rodela de tablas.",
      nota: "La rodela y la espada te permiten localizarlo entre los esqueletos de primera línea.",
      rasgos: [["Equipo", "Cetro traqueteante"], ["En tu guía", "Comprueba qué guerreros aporta el cetro antes de reservar Espíritu para más unidades."]]
    },
    bruto: {
      nombre: "Bruto esqueleto", corto: "Bruto", tipo: "Invocación · No muerto",
      luz: "alma", modelos: ["bruto0","bruto1"],
      alt: "Esqueleto ancho y encapuchado con un mazo de hierro más grande que su torso.",
      nota: "El mazo lo delata desde lejos. Pega despacio, muy fuerte, y aturde a los enemigos que ya se tambalean.",
      rasgos: [["Gema", "Bruto esqueleto"], ["Orden", "Un grito de guerra que intimida a los enemigos cercanos."]]
    },
    segador: {
      nombre: "Desgarrador esqueleto", corto: "Desgarrador", tipo: "Invocación · No muerto",
      luz: "alma", modelos: ["desgarrador0","desgarrador1"],
      alt: "Esqueleto con hombreras de cuero y un hacha en cada mano.",
      nota: "Dos hachas y ningún escudo. Cuanta más furia junta, más rápido y más fuerte pega.",
      rasgos: [["Gema", "Desgarrador esqueleto"], ["Orden", "Enfurecer. Ganan furia con cada golpe y van perdiendo vida."]]
    },
    tirador: {
      nombre: "Tirador esqueleto", corto: "Tirador", tipo: "Invocación · No muerto",
      luz: "alma", modelos: ["tirador0","tirador1"],
      alt: "Esqueleto con casco y esclavina que tensa un arco largo.",
      nota: "Se queda atrás y dispara de lejos. Si lo ves en primera línea, te falta alguien delante.",
      rasgos: [["Gema", "Tirador esqueleto"], ["Orden", "Flecha de gas. Deja una nube que envenena y que explota con una habilidad detonadora."]]
    },
    piromanos: {
      nombre: "Pirómano esqueleto", corto: "Pirómano", tipo: "Invocación · No muerto",
      luz: "brasa", modelos: ["piro0","piro1","piro2","piro3","piro4","piro5"], efecto: "llama",
      alt: "Esqueleto encapuchado con una vasija de fuego en alto.",
      nota: "Reconócelo por la vasija en llamas. Ataca a distancia desde detrás de los guerreros.",
      rasgos: [["Gema", "Pirómano esqueleto"], ["En tu guía", "En Legión de fuego, el Muro de fuego lo lanza el Magus demonio. Los proyectiles que lo cruzan ganan fuego."]]
    },
    clerigo: {
      nombre: "Clérigo esqueleto", corto: "Clérigo", tipo: "Invocación · No muerto",
      luz: "alma", modelos: ["clerigo0","clerigo1"],
      alt: "Esqueleto con capucha clara, estola granate y un incensario encendido colgando de la mano.",
      nota: "No pelea. Cura a los demás esbirros y levanta a los esqueletos que caen.",
      rasgos: [["Gema", "Clérigo esqueleto"], ["En tu guía", "Los diez ejércitos de la Bruja llevan uno."]]
    },
    zombi: {
      nombre: "Zombi", corto: "Zombi", tipo: "Invocación · No muerto",
      luz: "alma", modelos: ["zombi0","zombi1"],
      alt: "Cadáver encorvado con la piel rota, un grillete en la muñeca y los brazos por delante.",
      nota: "Sale de un cadáver, va despacio y dura poco. Con una carga de poder sale potenciado, y otros dos con él.",
      rasgos: [["Gema", "Levantar zombi"], ["En tu guía", "Con la Mano de lágrimas negras no caducan. De ahí sale un ejército entero."]]
    },
    enjambre: {
      nombre: "Enjambre voraz", corto: "Enjambre", tipo: "Invocación · Insectos",
      luz: "bestia", modelos: ["enjambre0","enjambre1"], efecto: "vuelo",
      alt: "Nube de insectos con alas de reflejos dorados y abdomen segmentado.",
      nota: "Con la habilidad activa, los insectos salen a perseguir a los enemigos cercanos cuando hay combate.",
      rasgos: [["Gema", "Enjambre voraz"], ["En combate", "Sus ataques envenenan al objetivo y rompen su armadura."]]
    },
    kelari: {
      nombre: "Kelari", corto: "Kelari", tipo: "Genio · Arena",
      luz: "brasa", modelos: ["genio0"],
      alt: "Genio encapuchado de piel cuarteada que alza una daga curva. De la cintura para abajo es un remolino de arena.",
      nota: "Solo actúa cuando se lo mandas. Señalas, explota allí y deja un clon de arena que explota con la orden siguiente.",
      rasgos: [["Ascendencia", "Discípula de Varashta, de la Hechicera."], ["En tu ejército", "No gasta Espíritu y nada puede herirlo."]]
    },
    arma: {
      nombre: "Arma viviente", corto: "Arma", tipo: "Invocación · Arma",
      luz: "brasa", modelos: ["viviente0"],
      alt: "Maza de guerra que flota sola, con la cabeza de hierro al rojo, un ojo abierto en el centro y cadenas rotas.",
      nota: "Es una copia de tu maza y pelea sin nadie que la lleve. Cuando mejoras la tuya, mejora también la suya.",
      rasgos: [["Ascendencia", "Herrero de Kitava, del Guerrero."], ["En tu ejército", "No gasta Espíritu y no puede morir."]]
    },
    artilleria: {
      nombre: "Escuadra de artillería", corto: "Artillería", tipo: "Invocación · Arqueros",
      luz: "brasa", modelos: ["artillero0"],
      alt: "Tres arqueros con capacete y brigantina roja apuntan al cielo con flechas encendidas, junto a un brasero.",
      nota: "Se colocan detrás de ti y no disparan hasta que lo mandas. Entonces cubren de flechas el sitio que señales.",
      rasgos: [["Ascendencia", "Estratega, del Mercenario. La gema se llama Fuego de apoyo."], ["En tu ejército", "No gasta Espíritu y nada puede herirla."]]
    },
    guardia: {
      nombre: "Guardia vaal", corto: "Guardia", tipo: "Espectro · Bombardero",
      luz: "espectro", modelos: ["guardia0","guardia1","guardia2"],
      alt: "Guardia a pecho descubierto, con casco de fiera, penacho de plumas verdeazuladas, collar y faldar de oro. Levanta una vasija agrietada por la que sale luz violeta.",
      nota: "En Utzaal hay varios guardias con el mismo nombre. Observa cómo ataca cada uno antes de elegir.",
      rasgos: [["Dónde", "Utzaal, en el pasado del acto 3: al otro lado del portal del tiempo."], ["Variante", "El que lanza bombas"], ["Al vincular", "Sigue al bombardero hasta que caiga para distinguir su cadáver del arquero y del combatiente cuerpo a cuerpo."]]
    },
    terracota: {
      nombre: "Soldado de terracota", corto: "Terracota", tipo: "Espectro · Constructo",
      luz: "espectro", modelos: ["terracota0","terracota1"],
      alt: "Soldado de barro agrietado con casco y coraza de láminas, una hoz en alto y un escudo ovalado. Por las grietas sale luz violeta.",
      nota: "Guarda una tumba y anda despacio, pero tiene un 54 % más de vida que una Guardia vaal. Si corres, llegas solo.",
      rasgos: [["Dónde", "La ciudad perdida, en el acto 2. El de Las puertas de Halani pide el doble de Espíritu: ese no."], ["En tu guía", "Acompaña al Guerrero en el acto 2, hasta que captura a los orok."]]
    },
    sangre: {
      nombre: "Elemental de sangre", corto: "Sangre", tipo: "Espectro · Elemental",
      luz: "espectro", modelos: ["elemental0","elemental1"],
      alt: "Figura descarnada hecha de sangre que se levanta de un charco, con los brazos goteando.",
      nota: "No anda suelto. Lleva un Goliat vaal hasta una Sacerdotisa de sangre y espera a que lo apuñale: lo que sale es él.",
      rasgos: [["Dónde", "Aggorat, en el pasado del acto 3, después de Utzaal."], ["En tu guía", "Es la tropa de Arena y sangre, un ejército de la Hechicera."]]
    },
    hormigas: {
      nombre: "Hormiga picadora", corto: "Hormiga", tipo: "Espectro · Insecto",
      luz: "espectro", modelos: ["hormiga0","hormiga1"],
      alt: "Hormiga gigante de caparazón pálido, con mandíbulas dentadas y patas como estacas.",
      nota: "Hay dos con el mismo nombre. La pálida muerde más fuerte. La rojiza y peluda sale antes, y es con la que empiezas.",
      rasgos: [["La pálida", "En el Nexo de pesadilla, acto 6."], ["La rojiza", "En las Ruinas de la jungla y en el Yermo infestado, acto 3."]]
    },
    saqueador: {
      nombre: "Saqueador del clan del sol", corto: "Hiena", tipo: "Espectro · Hiena centauro",
      luz: "espectro", modelos: ["saqueador0","saqueador1"],
      alt: "Centauro con cuerpo de hiena rayada, torso humano y una lanza levantada.",
      nota: "Medio humano, medio hiena. Aguanta el doble que un espectro normal, corre y de vez en cuando arroja la lanza.",
      rasgos: [["Dónde", "Alrededores del Vastiri y La llanura de huesos, en el acto 2."], ["Domado", "Cuenta como compañero. En tus guías lo verás con luz verde."]]
    },
    colmillo: {
      nombre: "Jabalí colmillo siniestro", corto: "Jabalí", tipo: "Espectro · Bestia",
      luz: "espectro", modelos: ["colmillo0","colmillo1"],
      alt: "Jabalí enorme de lomo erizado, con cuatro colmillos curvos.",
      nota: "Cuatro colmillos y mucha carrerilla. Embiste cada pocos segundos, y ese golpe es el que más duele.",
      rasgos: [["Dónde", "Yermo infestado y Humedales de las quimerinas, en el acto 3."], ["En tu guía", "Domado, entra el último en El zoo, un ejército de la Cazadora."]]
    },
    cosechador: {
      nombre: "Cosechador de plaga", corto: "Cosechador", tipo: "Espectro · Insecto",
      luz: "espectro", modelos: ["cosechador0","cosechador1"],
      alt: "Mantis más alta que una persona, de pie sobre dos patas, con dos hoces rojas, cuatro alas de hoja seca y ojos violetas.",
      nota: "El espectro que más se ve en los ejércitos de la clasificación. Corre, aguanta el doble que una Guardia vaal y se cura al pegar.",
      rasgos: [["Dónde", "El Acorazado y Cantera Mawdun, en el acto 2."], ["Cuándo", "Al final del todo. Maxroll cambia la Guardia por él desde el nivel 92."]]
    },
    fanatico: {
      nombre: "Fanático de caos", corto: "Fanático", tipo: "Espectro · Lanza rayos",
      luz: "espectro", modelos: ["fanatico0","fanatico1"],
      alt: "Guerrero vaal desollado, con corona de cuchillas de oro, lanza de obsidiana y una bola de rayo en la mano.",
      nota: "Hay varios con el mismo nombre. El tuyo suelta chispas y, de vez en cuando, una bola grande de rayo azul.",
      rasgos: [["Dónde", "El templo de Caos, en el acto 3."], ["En combate", "Pega de lejos. Casi todos le ponen Esquirlas salvajes II y Perforar III, para que atraviese grupos enteros."]]
    },
    orok: {
      nombre: "Asesino orok", corto: "Orok", tipo: "Espectro · Caníbal",
      luz: "espectro", modelos: ["orok0","orok1"],
      alt: "Caníbal pintado de barro blanco como un esqueleto, con colmillos en la frente, falda de paja y una daga de hueso en cada mano.",
      nota: "Corre y ataca deprisa. No tiene nada más que su golpe normal, y le basta.",
      rasgos: [["Dónde", "Ciénaga de arena y Las criptas venenosas, en el acto 3."], ["Su gemelo", "El Asesino azak da los mismos números. Está en Los canales de Matlan y en El pantano de los azak."]]
    },
    cultista: {
      nombre: "Arquera cultista", corto: "Arquera", tipo: "Espectro · Arquera",
      luz: "espectro", modelos: ["cultista0","cultista1"],
      alt: "Arquera con máscara de cráneo de ciervo, cornamenta y manto de plumas de cuervo. Apunta al cielo con una flecha de luz violeta, entre vainas moradas.",
      nota: "Hace daño de caos desde lejos y deja caer flechas tóxicas sobre todo el grupo. Vive al principio del juego, así que tocará volver a por ella.",
      rasgos: [["Dónde", "Villafrey, en el acto 1."], ["Quién la defiende", "La wiki de espectros la tiene entre sus diez mejores."]]
    },
    maraketh: {
      nombre: "Tirador maraketh", corto: "Maraketh", tipo: "Espectro · Arquería",
      luz: "espectro", modelos: ["maraketh0","maraketh1"],
      alt: "Arquera del desierto con un tocado de paja muy alto, velo verde azulado, cota de discos de cobre y un colmillo en cada hombro. Tensa un arco de puntas en voluta y la arena se enrosca en su flecha.",
      nota: "Anda a tu paso y tira desde lejos. Cada ocho segundos, una de sus flechas atraviesa a todos y deja tres tornados donde cae.",
      rasgos: [["Dónde", "El sueño de Asala, en el acto 6. Allí hay otro con espada: el que quieres es el del arco."], ["En tu guía", "Lo llevan la Exploradora, el Mercenario y el Monje, para hacer mapas."]]
    },
    carcelero: {
      nombre: "Guardia eterno", corto: "Eterno", tipo: "Espectro · Carcelero",
      luz: "espectro", modelos: ["carcelero0","carcelero1"],
      alt: "Carcelero muerto de cara gris y ojos violetas, con capucha de hebilla, jirones negros y manos rojas de uñas largas. Levanta una garra dentro de un círculo de luz violeta.",
      nota: "Corre más que tú. Cada tres segundos desaparece y sale al lado de un enemigo, con un golpe que alcanza también a los de alrededor.",
      rasgos: [["Dónde", "Prisión abandonada y Confinamiento solitario, en el acto 4."], ["En tu guía", "Es la tropa de los dos ejércitos del Guerrero."]]
    },
    cangrejo: {
      nombre: "Cangrejo tropical", corto: "Cangrejo", tipo: "Espectro · Bestia",
      luz: "espectro", modelos: ["cangrejo0","cangrejo1"],
      alt: "Cangrejo de patas largas con el caparazón escarchado y lleno de púas blancas. Dispara una ráfaga de ellas.",
      nota: "Dispara ráfagas de púas que congelan. Hay dos tamaños y el que quieres es el grande: tiene más vida y pega más.",
      rasgos: [["Dónde", "Isla Whakapanu, en el acto 4."], ["En combate", "Pega de lejos. Pon delante a alguien que aguante."]]
    },
    avispon: {
      nombre: "Avispa abrumadora", corto: "Avispa", tipo: "Espectro · Insecto",
      luz: "espectro", modelos: ["avispon0","avispon1"],
      alt: "Avispa enorme en pleno vuelo, de anillos ámbar y negros entre los que asoma luz violeta, con el aguijón hacia delante.",
      nota: "Vuela: llega a todas partes y no ocupa sitio alrededor de un jefe. La oscura, de cola hinchada, es el Enjambre de plaga, que hace lo mismo dos actos antes.",
      rasgos: [["La ámbar", "En Arastas, acto 4."], ["La oscura", "En Cantera Mawdun y en El Acorazado, acto 2."]]
    },
    subordinado: {
      nombre: "Subordinado", corto: "Subordinado", tipo: "Espectro · Siervo",
      luz: "espectro", modelos: ["subordinado0","subordinado1"],
      alt: "Siervo consumido con un saco cosido por cabeza, vendas, un calzón de arpillera y garras. Salta con los brazos por delante.",
      nota: "Es nuevo en la 1.0. Salta encima del enemigo una y otra vez, y ese salto no está en los datos del juego.",
      rasgos: [["Dónde", "Casa de placer, en el acto 5."], ["Quién lo defiende", "La wiki de espectros lo tiene entre sus diez mejores."]]
    },
    rompecostillas: {
      nombre: "Rompecostillas", corto: "Costillas", tipo: "Espectro · Ayuda",
      luz: "espectro", modelos: ["rompecostillas0"],
      alt: "Espantajo de huesos atados que se tiene en una sola pierna, con un yugo de fémures, cuatro brazos colgando y un sonajero de costillas y cráneos.",
      nota: "No pega. Maldice a todo lo que se le acerca, y en cada zona le toca una maldición distinta. Va a la mitad de tu paso.",
      rasgos: [["Dónde", "Villafrey, en el acto 1. El de otras zonas no maldice."], ["En tu guía", "Es una de las salidas de la Bruja cuando la matan."]]
    },
    filocortante: {
      nombre: "Especialista filocortante", corto: "Filocortante", tipo: "Espectro · Constructo",
      luz: "espectro", modelos: ["filocortante0"],
      alt: "Vaal de carne muerta con capucha de oro en punta y penacho de plumas. En vez de antebrazos y piernas tiene cuatro hojas de acero, y una calavera le cuelga del cinto.",
      nota: "Corre, salta sobre el enemigo y encadena golpes. También las piernas son cuchillas: por eso no se confunde con ningún otro.",
      rasgos: [["Dónde", "Las cámaras negras, en el pasado del acto 3. Se entra desde Aggorat."], ["En tu guía", "Ninguna lo lleva todavía. Maxroll lo pone al final del todo, en lugar de la Guardia."]]
    },
    portaestandarte: {
      nombre: "Entusiasta portaestandarte", corto: "Entusiasta", tipo: "Espectro · Ayuda",
      luz: "espectro", modelos: ["portaestandarte0"],
      alt: "Vaal desollado con chaleco verde y cresta de plumas, que planta un estandarte rematado con un disco de oro encendido.",
      nota: "Planta un estandarte que cura a quien esté al lado. Dura poco, y para que lo plante otra vez hay que volver a invocarlo.",
      rasgos: [["Dónde", "Aggorat, en el acto 3."], ["Cómo se usa", "Quien lo lleva cambia de juego de armas para que vuelva a salir."]]
    },
    protector: {
      nombre: "Protector de la Llama", corto: "Protector", tipo: "Compañero · Ascendencia",
      luz: "espectro", modelos: ["protector0","protector1"],
      alt: "Maestro encapuchado de barba larga y piel de ceniza, con grietas moradas, junto a un bastón rematado en un aro con una llama.",
      nota: "Lo único que invoca el propio Monje. Pelea con las habilidades de bastón que le engarces, y cada una distinta le sube el daño.",
      rasgos: [["Ascendencia", "La orden de los protectores, del Acólito de Chayula."], ["En tu ejército", "No gasta Espíritu. Con Lealtad se queda con parte de los golpes que te den."]]
    },
    lobos: {
      nombre: "Manada de lobos", corto: "Lobos", tipo: "Bestia · Compañero",
      luz: "bestia", modelos: ["lobo1", "lobo0"],
      alt: "Lobo gris de orejas erguidas, cuello alto y cola espesa.",
      nota: "Una sola habilidad llama a la manada. Los lobos se acercan a la presa y atacan cuerpo a cuerpo.",
      rasgos: [["Gema", "Manada de lobos"], ["En tu guía", "Distingue los lobos de la manada del lobo azmeriano. Se cuentan por separado."]]
    },
    oso: {
      nombre: "Protector salvaje", corto: "Oso", tipo: "Espíritu · Compañero",
      luz: "bestia", modelos: ["oso0"],
      alt: "Oso de pelaje oscuro con vetas de luz verde y la boca abierta.",
      nota: "Un oso de espíritu que no ocupa sitio entre tus compañeros. Salta sobre los enemigos y ruge para intimidarlos.",
      rasgos: [["Ascendencia", "Caminante espiritual, de la Cazadora."], ["En combate", "Con cada zarpazo recupera vida."]]
    },
    recipiente: {
      nombre: "Recipiente de espíritu", corto: "Recipiente", tipo: "Espíritu · Compañero",
      luz: "espectro", modelos: ["recipiente0"],
      alt: "Guiverno translúcido de luz violeta, con las alas en alto y una vasija encendida dentro del pecho.",
      nota: "Pelea con las habilidades de oso, hombre lobo o guiverno que le engarces. El de tu guía escupe aceite, y así lo hemos dibujado.",
      rasgos: [["Gema", "Recipiente de espíritu. También lo da la armadura Guardián olvidado."], ["Qué engarzar", "Habilidades distintas: cada una le sube el daño un 20 %."]]
    },
    gorila: {
      nombre: "Sargento cuadrila", corto: "Gorila", tipo: "Bestia · Compañero",
      luz: "bestia", modelos: ["gorila0"],
      alt: "Gorila de cuatro brazos y cuernos cortos, con dos puños en el suelo y la boca abierta.",
      nota: "Cuatro brazos, y el que más pega de los que se pueden domar. Puñoplateado poderoso y Zekoa son el mismo animal.",
      rasgos: [["Habilidad", "Domar bestia, con El orden natural del Caminante espiritual."], ["Dónde", "Puñoplateado, en las Ruinas de la jungla del acto 3. El Sargento, en el mapa Ciudad vaal."]]
    },
    ninfa: {
      nombre: "Avispa ninfa", corto: "Ninfa", tipo: "Enemigo · Bestia",
      luz: "hueso", modelos: ["avispa0"], natural: true,
      alt: "Insecto de patas de hueso con las puntas ensangrentadas, dos hoces dentadas en alto y el aguijón doblado sobre el lomo.",
      nota: "Reconócela por las dos hoces delanteras. Antes de abatirla, decide cómo quieres incorporarla a tu ejército.",
      rasgos: [["Compañera", "Usa Domar bestia mientras esté viva."], ["Espectro", "Vincula su cadáver después del combate."]]
    },
    avispaB: {
      nombre: "Avispa domada", corto: "Domada", tipo: "Bestia · Compañera",
      luz: "bestia", modelos: ["avispa1"],
      alt: "La misma avispa, casi de frente, con los ojos y el lomo encendidos de verde.",
      nota: "La misma criatura ocupa ahora un lugar entre tus compañeros. La luz verde la identifica en la guía.",
      rasgos: [["Habilidad", "Domar bestia"], ["En tu guía", "Revisa las bonificaciones a compañeros y la reserva que te queda para la manada."]]
    },
    avispa: {
      nombre: "Avispa vinculada", corto: "Espectro", tipo: "Invocación · Espectro",
      luz: "espectro", modelos: ["avispa2"],
      alt: "La misma avispa, de costado, con los ojos y el lomo encendidos de violeta.",
      nota: "Invoca a la avispa que has vinculado. El violeta permite distinguirla de la versión domada incluso si llevas las dos.",
      rasgos: [["Origen", "Cadáver de avispa ninfa"], ["En tu guía", "Busca esta variante entre los espectros y comprueba su reserva de Espíritu."]]
    },
    estandarte: {
      nombre: "Estandarte de guerra", corto: "Estandarte", tipo: "Habilidad · Estandarte",
      luz: "brasa", modelos: ["estandarte0"],
      alt: "Estandarte rojo y rasgado, con un astro dorado de cuatro puntas y un brasero encendido en lo alto.",
      nota: "No pelea, pero quien lo tenga cerca pega más fuerte. Plántalo entre los tuyos, no encima del jefe.",
      rasgos: [["Gema", "Estandarte de guerra"], ["En tu guía", "En los ejércitos del Guerrero lo cargan tus golpes. En La compañía, del Mercenario, se carga solo con Quien pague mejor."]]
    },
    gema: {
      nombre: "Gema de habilidad", corto: "Gema", tipo: "Gema · Habilidad",
      luz: "gema", modelos: ["gema"],
      alt: "Cristal turquesa tallado en rombo con dos hilos de oro.",
      nota: "Si vas a invocar al mago de escarcha, busca su nombre al tallar la gema.",
      rasgos: [["Uso", "Panel de habilidades"], ["Después", "Comprueba los requisitos de la habilidad y cuánta reserva necesita tu ejército."]]
    },
    zafiro: {
      nombre: "Zafiro", corto: "Zafiro", tipo: "Joya · Árbol de pasivas",
      luz: "magico", modelos: ["zafiro"],
      alt: "Zafiro azul tallado en ocho caras, con cuatro garras de latón.",
      nota: "Busca un engaste en la ruta de pasivas de tu personaje. Allí puedes colocar la joya.",
      rasgos: [["Uso", "Engaste de joya"], ["Qué buscar", "Daño, velocidad o resistencias para los esbirros. Comprueba los modificadores de tu pieza."]]
    },
    cetro: {
      nombre: "Cetro traqueteante", corto: "Cetro", tipo: "Equipo · Cetro",
      luz: "alma", modelos: ["cetro"],
      alt: "Cetro pavonado con una calavera entre dos puntas de latón y cadenas colgantes.",
      nota: "Este cetro aporta guerreros esqueleto. Tenlo presente cuando cambies de arma y cuentes de nuevo tu primera línea.",
      rasgos: [["Habilidad", "Guerrero esqueleto"], ["Qué buscar", "Niveles de habilidades de esbirros y Espíritu para ampliar el ejército."]]
    }
  };

  const raiz = document.getElementById("coleccion");
  const buscar = id => raiz.querySelector("#"+id);
  const lienzo = buscar("figura"), ctx = lienzo.getContext("2d");
  const lamina = buscar("lamina"), pose = buscar("pose"), pausa = buscar("pausa"), girar = buscar("girar");
  const claves = Object.keys(fichas);
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  let clave, ficha, variante, color, tomas, pedido = 0, carga = 0, visible = false, parado = false, tiempo = 0, antes = 0;
  /* La figura por todos lados: una hoja de fotogramas, img/legion/gira, que se pide la primera vez que alguien la gira.
     vuelta va de 0 a 1 y crece con la cámara hacia la derecha. En el 0 se ve la figura de siempre */
  let hoja = null, vuelta = 0, impulso = 0, agarre = null, bajando = false, dando = false;
  const deLado = () => GIRA[ficha.modelos[variante]];
  // Los ojos y el fuego vistos desde el lado n: dónde caen y con qué fuerza, que la figura los tapa
  const luces = (g, n) => {
    const de = puntos => puntos.map(p => [p[3*n]/1000, p[3*n+1]/1000, p[3*n+2]/10]);
    return { ojos: de(g.ojos), fuego: de(g.fuego) };
  };

  /* La peana, un aro en el suelo: se ve que la figura se puede girar y, en el rombo, hacia dónde mira.
     Una mitad se pinta detrás de la figura y la otra delante. Mientras baja la hoja, corre un brillo por el aro */
  function peana(x, y, r, t, delante) {
    const medio = delante ? 0 : Math.PI, fino = lienzo.height/480;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(1,.25);
    ctx.strokeStyle=ctx.fillStyle="#d3b277";
    ctx.globalAlpha=delante ? .8 : .42;
    for (const [radio,grueso] of [[1,1.5],[.9,.7]]) {
      ctx.lineWidth=fino*grueso;
      ctx.beginPath();
      ctx.arc(0,0,r*radio,medio,medio+Math.PI);
      ctx.stroke();
    }
    ctx.beginPath();
    for (let k=0;k<36;k++) {
      const a=2*Math.PI*(k/36-vuelta), s=Math.sin(a), c=Math.cos(a);
      if (c>=0!==delante) continue;
      ctx.moveTo(r*.9*s,r*.9*c);
      ctx.lineTo(r*(k%9 ? .94 : 1)*s,r*(k%9 ? .94 : 1)*c);
    }
    ctx.stroke();
    if (bajando) {
      const a=quieto.matches ? 0 : 5*t%(2*Math.PI);
      ctx.lineWidth=fino*4;
      ctx.globalAlpha=1;
      for (const b of [a,a-2*Math.PI]) {
        const desde=Math.max(medio,b), hasta=Math.min(medio+Math.PI,b+1.3);
        ctx.beginPath();
        if (hasta>desde) ctx.arc(0,0,r,desde,hasta);
        ctx.stroke();
      }
    }
    const a=-2*Math.PI*vuelta;
    if (Math.cos(a)>=0===delante) {
      ctx.globalAlpha=1;
      ctx.translate(r*Math.sin(a),r*Math.cos(a));
      ctx.rotate(-a);
      ctx.beginPath();
      for (const [u,v] of [[0,19],[7,0],[0,-19],[-7,0]]) ctx.lineTo(fino*u,fino*v);
      ctx.fill();
    }
    ctx.restore();
  }
  function animar(t, m, x, y, w, h) {
    const imagen=tomas[2];
    if (!imagen) return;
    ctx.save();
    if (ficha.efecto==="vuelo") {
      for (let k=0;k<5;k++) {
        const angulo=1.6*t+k*2.39, lado=Math.sin(angulo)>0 ? 1 : -1;
        const ancho=imagen.width/12, tam=h*(.12+.05*(k%3));
        ctx.save();
        ctx.translate(x+w*(.5+.43*Math.cos(angulo)),y+h*(.5+.31*Math.sin(angulo*1.72+k)));
        ctx.scale(lado,1);
        ctx.drawImage(imagen,Math.floor(t*41+k*2)%12*ancho,0,ancho,imagen.height,-tam/2,-tam/2,tam,tam);
        ctx.restore();
      }
    } else {
      const [u,v,ve=1]=m.fuego[0], tira=LEGION.llama, alto=h*.24, ancho=alto*tira.w/tira.h;
      ctx.globalAlpha=ve;
      ctx.globalCompositeOperation="lighter";
      ctx.drawImage(imagen,Math.floor(t*22)%tira.n*tira.w,0,tira.w,tira.h,x+w*u-ancho/2,y+h*v-alto*.91,ancho,alto);
    }
    ctx.restore();
  }
  function pintar(ahora) {
    pedido = 0;
    if (!tomas || !visible || document.hidden) return;
    if (!parado && !quieto.matches && antes) tiempo += Math.min(60, ahora-antes)/1000;
    antes = ahora;
    const t = quieto.matches ? 1 : tiempo;
    const w = lienzo.width, h = lienzo.height, modelo = ficha.modelos[variante], m = LEGION[modelo];
    const arde=ficha.efecto==="llama";
    const g=deLado(), n=g && hoja ? Math.round(vuelta*g.n)%g.n : 0, [cx,cy,cw,ch]=g ? g.caja : [0,0,1,1];
    // Que quepan todos los lados, no solo el de frente
    const k = Math.min(w*.87/m.w, w*.49/m.w/Math.max(.5-cx,cx+cw-.5), h*(arde ? .73 : .9)/m.h), ancho = m.w*k, alto = m.h*k;
    const x = (w-ancho)/2, y = arde ? h*.95-alto : (h-alto)/2;
    ctx.clearRect(0,0,w,h);
    // Mientras se mueve, todo sale de la hoja. Al pararse de frente vuelve la figura grande
    const deHoja=n || g && hoja && (agarre || dando || impulso), luz=deHoja ? luces(g,n) : m;
    // La peana recoge las patas. Si la criatura vuela, se queda justo debajo
    const px=x+ancho*m.pie[0][0], aro=g && Math.min(px-3,w-px-3,Math.max(alto*.16,ancho*.25,ancho*g.aro*1.1)), py=Math.min(y+alto*m.pie[0][1],h*.985-aro*.25);
    if (g) peana(px,py,aro,ahora/1000,false);
    if (deHoja) {
      ctx.drawImage(hoja,n%g.c*g.w,Math.floor(n/g.c)*g.h,g.w,g.h,x+ancho*cx,y+alto*cy,ancho*cw,alto*ch);
    } else {
      ctx.save();
      ctx.drawImage(tomas[0],x,y,ancho,alto);
      ctx.globalCompositeOperation="lighter";
      ctx.globalAlpha=ficha.natural ? 1 : .79+.19*Math.sin(t*2.15);
      ctx.drawImage(tomas[1],x,y,ancho,alto);
      ctx.restore();
    }
    if (g) peana(px,py,aro,ahora/1000,true);
    if (!ficha.natural) Legion.iluminar(ctx, modelo, color, t, x,y,ancho,alto,1,true,luz);
    animar(t,luz,x,y,ancho,alto);
    if (lienzo.dataset.modelo!==modelo) lienzo.dataset.modelo=modelo;
    if (lienzo.dataset.lado!==String(n)) lienzo.dataset.lado=n;
    if (bajando || !parado && !quieto.matches && !ficha.natural) programar();
  }
  function programar() {
    if (!pedido && visible && !document.hidden && tomas) pedido=requestAnimationFrame(pintar);
  }
  function medir() {
    const rect=lienzo.parentElement.getBoundingClientRect();
    const escala=Math.min(1.75,devicePixelRatio || 1);
    lienzo.width=Math.round(rect.width*escala);
    lienzo.height=Math.round(rect.height*escala);
    programar();
  }
  function gira(cuanto) {
    vuelta=((vuelta+cuanto)%1+1)%1;
    programar();
  }
  async function traerHoja() {
    const turno=carga;
    if (hoja || bajando) return !!hoja;
    bajando=true;
    controles();
    const imagen=await Legion.imagen("gira/"+ficha.modelos[variante]).catch(()=>null);
    if (turno!==carga) return false;
    hoja=imagen;
    bajando=false;
    controles();
    if (!hoja) girar.textContent="No ha cargado. Probar otra vez";
    return !!hoja;
  }
  // Al soltarla sigue un poco y se para sola
  function inercia() {
    if (agarre) return;
    if (Math.abs(impulso)<.0006) impulso=0;
    gira(impulso);
    impulso*=.93;
    if (impulso) requestAnimationFrame(inercia);
  }
  function controles() {
    girar.hidden=!deLado();
    girar.textContent=bajando ? "Cargando…" : dando ? "Parar" : "Girar";
    lienzo.style.touchAction=deLado() ? "pan-y" : "";
    lienzo.style.cursor=!deLado() ? "" : agarre ? "grabbing" : "grab";
    pose.hidden=ficha.modelos.length<2;
    pose.textContent="Cambiar pose · "+(variante+1)+"/"+ficha.modelos.length;
    pausa.hidden=quieto.matches || ficha.natural;
    pausa.textContent=parado ? "Animar luz" : "Pausar luz";
    antes=0;
    programar();
  }
  async function mostrar() {
    const turno=++carga, modelo=ficha.modelos[variante];
    tomas=hoja=null;
    vuelta=impulso=0;
    bajando=dando=false;
    controles();
    if (!ctx) {
      pose.hidden=pausa.hidden=true;
      return;
    }
    try {
      const recursos=[modelo+"_f",modelo+"_h"];
      if (ficha.efecto) recursos.push(ficha.efecto);
      const par=await Promise.all(recursos.map(Legion.imagen));
      if (turno!==carga) return;
      tomas=par;
      lienzo.hidden=false;
      lamina.hidden=true;
      medir();
    } catch {
      if (turno!==carga) return;
      lienzo.hidden=true;
      lamina.hidden=false;
      pose.hidden=pausa.hidden=true;
    }
  }
  function elegir(id) {
    if (!Object.hasOwn(fichas,id)) return;
    clave=id;
    ficha=fichas[id];
    variante=0;
    color=getComputedStyle(raiz).getPropertyValue("--"+ficha.luz).trim();
    raiz.style.setProperty("--familia",color);
    buscar("pagina").textContent=String(claves.indexOf(id)+1).padStart(2,"0")+" / "+String(claves.length).padStart(2,"0");
    for (const [k,v] of Object.entries({nombre:ficha.nombre, familia:ficha.tipo, nota:ficha.nota})) buscar(k).textContent=v;
    buscar("rasgos").innerHTML=ficha.rasgos.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join("");
    for (const b of buscar("retratos").children) b.setAttribute("aria-pressed",b.dataset.id===id);
    buscar("ver-lamina").href=lamina.src="img/legion/lamina-"+id+".webp";
    lamina.alt=ficha.alt;
    lienzo.setAttribute("aria-label",ficha.alt);
    mostrar();
  }

  for (const id of claves) {
    const f=fichas[id], b=document.createElement("button");
    b.type="button";
    b.dataset.id=id;
    // El nombre que oye un lector de pantalla lleva dentro lo que se ve escrito en el botón: quien maneja la página con la voz dice eso
    b.setAttribute("aria-label",((f.nombre+" · "+f.tipo).toLowerCase().includes(f.corto.toLowerCase())?"":f.corto+", ")+f.nombre+" · "+f.tipo);
    b.innerHTML=`<img loading="lazy" src="img/legion/retrato-${id}.webp" width="300" height="170" alt=""><span>${f.corto}</span>`;
    b.onclick=evento=>{
      if (id!==clave) elegir(id);
      // Si al tocar un retrato la figura ha quedado fuera, vuelve a mostrarla.
      // Con el teclado conservamos a la vista el botón que tiene el foco.
      if (evento.detail && lienzo.parentElement.getBoundingClientRect().top < -32) {
        raiz.scrollIntoView({block:"start",behavior:"instant"});
      }
    };
    buscar("retratos").append(b);
  }
  for (const b of raiz.querySelectorAll("[data-paso]")) b.onclick=()=>elegir(claves.at((claves.indexOf(clave)+Number(b.dataset.paso))%claves.length));
  pose.onclick=()=>{ variante=(variante+1)%ficha.modelos.length; mostrar(); };
  pausa.onclick=()=>{ parado=!parado; controles(); };
  // Con el botón da una vuelta entera, y otra pulsación la para. Si has pedido menos movimiento, un octavo cada vez
  girar.onclick=async()=>{
    if (dando) { dando=false; return controles(); }
    if (!await traerHoja()) return;
    if (quieto.matches) return gira(1/8);
    const desde=vuelta, inicio=performance.now(), turno=carga;
    impulso=0;
    dando=true;
    controles();
    requestAnimationFrame(function paso(ahora) {
      if (turno!==carga || !dando) return;
      const p=Math.min(1,Math.max(0,ahora-inicio)/3600);
      vuelta=(desde+p*p*(3-2*p))%1;
      dando=p<1;
      if (dando) requestAnimationFrame(paso); else controles();
      programar();
    });
  };
  lienzo.onpointerdown=e=>{
    if (!deLado() || e.button) return;
    agarre={ x:e.clientX, cuando:e.timeStamp };
    impulso=0;
    dando=false;
    lienzo.setPointerCapture(e.pointerId);
    traerHoja();
    controles();
  };
  lienzo.onpointermove=e=>{
    if (!agarre) return;
    const paso=(agarre.x-e.clientX)/lienzo.clientWidth*1.1, dt=Math.max(1,e.timeStamp-agarre.cuando);
    impulso=quieto.matches ? 0 : paso/dt*16;
    agarre={ x:e.clientX, cuando:e.timeStamp };
    gira(paso);
  };
  lienzo.onpointerup=lienzo.onpointercancel=()=>{
    if (!agarre) return;
    agarre=null;
    controles();
    inercia();
  };
  quieto.addEventListener("change",controles);
  new ResizeObserver(medir).observe(lienzo.parentElement);
  new IntersectionObserver(avisos=>{ visible=avisos.at(-1).isIntersecting; antes=0; programar(); }).observe(lienzo.parentElement);
  document.addEventListener("visibilitychange",()=>{ antes=0; programar(); });
  let escena;
  buscar("conjunto").ontoggle=()=>{
    if (escena || !buscar("conjunto").open) return;
    const grupo={escarcha:2,lobos:2,avispaB:1,avispa:1};
    escena=Legion.montar(buscar("companeros"),{foco:.5,sinTexto:true,familias:Object.keys(grupo)});
    escena.poner(grupo);
  };
  const entrada=new URLSearchParams(location.search).get("ficha");
  elegir(claves.includes(entrada) ? entrada : "escarcha");
})();
