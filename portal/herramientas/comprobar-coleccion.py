"""Abre con doble clic, como un jugador, el portal, las guías y PathFinder, y usa la portada y el bestiario.
Necesita Playwright para Python y Chromium. Sin argumentos prueba tres anchos con y sin movimiento.
Para repartir el trabajo: comprobar-coleccion.py 360 reduce
Con la variable MOTOR=firefox o MOTOR=webkit prueba ese navegador, si Playwright lo tiene."""
import json
import os
import re
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import expect, sync_playwright

portal = Path(__file__).resolve().parents[1]
datos = (portal / 'js/datos-renders.js').read_text(encoding='utf8')
modelos = json.loads(datos.split('window.LEGION = ')[1].strip().removesuffix(';'))
for nombre, m in modelos.items():
    if nombre == 'llama':
        continue
    for toma in 'fh':
        assert (portal / 'img/legion' / f'{nombre}_{toma}.webp').is_file(), nombre
    # La llama del pirómano comienza encima de la vasija y puede salir del recorte.
    for punto in m['ojos'] + ([] if nombre.startswith('piro') else m['fuego']):
        assert all(0 <= v <= 1 for v in punto), (nombre, punto)


# Las poses de cada ficha, en el orden en que salen
POSES = {
    **{k: [k + '0', k + '1'] for k in ('escarcha', 'guerrero', 'guardia', 'enjambre', 'bruto', 'clerigo', 'tormenta', 'tirador', 'zombi', 'saqueador', 'colmillo', 'cosechador', 'fanatico', 'orok', 'cultista', 'maraketh', 'carcelero', 'cangrejo', 'avispon', 'subordinado', 'protector')},
    'piromanos': [f'piro{i}' for i in range(6)], 'segador': ['desgarrador0', 'desgarrador1'], 'hormigas': ['hormiga0', 'hormiga1'], 'lobos': ['lobo1', 'lobo0'],
    'rompecostillas': ['rompecostillas0'], 'filocortante': ['filocortante0'], 'portaestandarte': ['portaestandarte0'], 'gorila': ['gorila0'], 'oso': ['oso0'], 'kelari': ['genio0'], 'sangre': ['elemental0', 'elemental1'], 'recipiente': ['recipiente0'], 'estandarte': ['estandarte0'], 'terracota': ['terracota0', 'terracota1'], 'arma': ['viviente0'], 'artilleria': ['artillero0'], 'ninfa': ['avispa0'], 'avispaB': ['avispa1'], 'avispa': ['avispa2'],
    'gema': ['gema'], 'zafiro': ['zafiro'], 'cetro': ['cetro'],
}


def comprobar_coleccion(t, reducido):
    retratos = t.locator('#retratos button')
    assert sorted(b.get_attribute('data-id') for b in retratos.all()) == sorted(POSES)
    # Quien maneja la página con la voz dice lo que ve escrito: el nombre que oye un lector de pantalla tiene que llevarlo dentro
    assert not (sin := t.evaluate("[...document.querySelectorAll('#retratos button')].filter(b => !b.getAttribute('aria-label').toLowerCase().includes(b.textContent.trim().toLowerCase())).map(b => b.dataset.id)")), sin
    # Y se le pone delante solo cuando el nombre no lo decía: si ya lo dice, se oiría dos veces
    assert not (doble := t.evaluate("[...document.querySelectorAll('#retratos button')].filter(b => { const v = b.textContent.trim().toLowerCase(), n = b.getAttribute('aria-label').toLowerCase(); return n.startsWith(v + ', ') && n.slice(v.length + 2).includes(v); }).map(b => b.dataset.id)")), doble
    for b in retratos.all():
        clave = b.get_attribute('data-id')
        b.click()
        if t.viewport_size['width'] == 360:
            assert t.locator('.vitrina').bounding_box()['y'] >= -33, clave
        assert b.get_attribute('aria-pressed') == 'true'
        assert t.locator('#ver-lamina').get_attribute('href').endswith(f'lamina-{clave}.webp')
        assert (portal / 'img/legion' / f'lamina-{clave}.webp').is_file()
        assert b.locator('img').evaluate('img=>img.decode().then(()=>img.naturalWidth)') == 300
        t.locator('#figura').scroll_into_view_if_needed()
        t.wait_for_function("document.querySelector('#figura').dataset.modelo === '"+POSES[clave][0]+"'")
        assert t.locator('#pausa').is_visible() == (not reducido and clave != 'ninfa')
        assert t.locator('#girar').is_visible(), clave
        for modelo in POSES[clave][1:]:
            t.locator('#pose').click()
            t.locator('#figura').scroll_into_view_if_needed()
            t.wait_for_function("document.querySelector('#figura').dataset.modelo === '"+modelo+"'")
    # Con el equipo ocupado, la figura sale de la pantalla y vuelve antes de que nadie lo mire. Tiene que dibujarse igual
    retratos.first.click()
    t.evaluate('''() => new Promise(hecho => { const y = scrollY, ocupa = () => { const t = performance.now(); while (performance.now() - t < 50); };
        requestAnimationFrame(() => { scrollTo({ top: y + 4000, behavior: 'instant' }); ocupa();
            requestAnimationFrame(() => { scrollTo({ top: y, behavior: 'instant' }); ocupa(); setTimeout(hecho, 200); }); }); })''')
    t.evaluate("document.querySelector('#pose').click()")  # y no con el ratón, que podría mover la página
    t.wait_for_function("document.querySelector('#figura').dataset.modelo === 'escarcha1'", timeout=5000)
    # Si la hoja no baja, el botón lo dice y al pulsarlo otra vez la vuelve a pedir. Solo Chromium deja cortar la descarga de un archivo
    if t.context.browser.browser_type.name == 'chromium':
        t.route('**/gira/*.webp', lambda r: r.abort('aborted'))
        t.reload(wait_until='load')  # con la página ya abierta, no corta nada
        t.locator('#girar').click()
        t.locator('#girar', has_text='No ha cargado').wait_for()
        t.unroute('**/gira/*.webp')
        t.locator('#girar').click()
        t.wait_for_function("document.querySelector('#figura').dataset.lado !== '0'")
    retratos.first.click()
    # Las flechas pasan a la ficha de al lado, y de la primera a la última
    for paso, ficha in (('-1', retratos.last), ('1', retratos.first)):
        t.locator(f'[data-paso="{paso}"]').click()
        assert ficha.get_attribute('aria-pressed') == 'true', paso
    t.locator('#figura').scroll_into_view_if_needed()
    t.wait_for_function("document.querySelector('#figura').dataset.modelo === 'escarcha0'")
    t.wait_for_timeout(180)
    t.evaluate('Aeon.calma(true)')  # el muro se mueve detrás de la figura, y no es lo que se mide
    t.wait_for_timeout(120)
    def cambia():
        a = t.locator('#figura').screenshot()
        t.wait_for_timeout(190)
        return a != t.locator('#figura').screenshot()
    assert cambia() != reducido, 'Animación inicial'
    if not reducido:
        t.locator('#pausa').click()
        t.locator('#figura').scroll_into_view_if_needed()
        t.wait_for_timeout(140)
        assert not cambia(), 'Pausa'
        t.locator('#pausa').click()
    # El botón da una vuelta entera y acaba de frente. Con menos movimiento, un octavo. Arrastrándola se queda de lado
    lado = "document.querySelector('#figura').dataset.lado"
    t.locator('#girar').click()
    t.wait_for_function(lado + " !== '0'")
    if not reducido:
        t.wait_for_function("document.querySelector('#girar').textContent === 'Girar' && " + lado + " === '0'")
    antes, c = t.evaluate(lado), t.locator('#figura').bounding_box()
    t.mouse.move(c['x'] + c['width'] / 2, c['y'] + c['height'] / 2)
    t.mouse.down()
    t.mouse.move(c['x'] + c['width'] / 4, c['y'] + c['height'] / 2, steps=5)
    t.wait_for_function(lado + " !== '" + antes + "'")
    t.mouse.up()
    t.locator('#conjunto summary').click()
    t.locator('#companeros.lista').wait_for()
    t.locator('#companeros').scroll_into_view_if_needed()
    t.wait_for_timeout(240)
    t.locator('#conjunto summary').click()


def comprobar_ejercitos(t, reducido):
    # Al llegar, la lista para elegir y ninguna guía
    boton, espina = t.locator('.aqui'), t.locator('.espina')
    estrecha = t.viewport_size['width'] < 1380
    assert t.locator('.candidatos li:visible').count() == 10 and t.locator('.build:visible').count() == 0
    assert espina.is_visible() != estrecha
    # Eliges uno y sale el suyo solo, con lo largo plegado
    t.locator('.candidatos a[href="#bruja-tormenta"]').first.click()
    t.locator('#bruja-tormenta').wait_for()
    assert t.locator('.build:visible').count() == 1 and not t.locator('.candidatos').is_visible()
    assert t.locator('.tema[open]').count() == 0
    # El índice: al lado en el PC; en lo demás, detrás de un botón que dice en qué parte estás. Abre el tema al que lleva
    if estrecha:
        boton.wait_for(state='hidden')  # no tapa la entrada, en cuanto la página ha subido
        t.evaluate("document.getElementById('tema-aguante').scrollIntoView()")
        boton.click()
        assert espina.is_visible()
    gemas = espina.locator('a:visible', has_text='Gemas')
    assert gemas.count() == 1  # solo cuenta la guía que se ve
    gemas.click()
    t.locator('#bruja-tormenta-gemas').wait_for()
    t.wait_for_function("document.querySelector('.espina [aria-current]')?.textContent === 'Gemas'")
    if estrecha:
        assert boton.inner_text() == 'Gemas' and not espina.is_visible()
    # Un enlace a una parte de otra guía abre su tema, y sigue abierto el que mirabas, para comparar
    t.evaluate("location.hash = 'bruja-liche-objetos'")
    t.locator('#bruja-liche-objetos').wait_for()
    assert not t.locator('#bruja-tormenta').is_visible() and t.locator('#bruja-liche-gemas').is_visible()
    gema = t.locator('#bruja-liche-gemas [data-en]').first
    espanol = gema.inner_text()
    t.locator('#bruja-liche [data-nombres]').click()
    assert gema.inner_text() == gema.get_attribute('data-en') != espanol
    # Con cuánto dinero: una bolsa cada vez, y sigue siendo la tuya al pasar a otro ejército
    t.evaluate("location.hash = 'bruja-liche-dinero'")
    t.locator('#bruja-liche-dinero [data-etapa=cara]').click()
    t.evaluate("location.hash = 'bruja-cortejo-dinero'")
    t.locator('#bruja-cortejo-dinero').wait_for()
    assert t.locator('#bruja-cortejo-dinero [data-panel]:visible').count() == 1 and t.locator('#bruja-cortejo-dinero [data-panel=cara]').is_visible()
    # El título de su tema se queda arriba y no tapa lo que has venido a ver
    t.wait_for_function("(e => e.getBoundingClientRect().top >= e.closest('.tema').querySelector('summary').getBoundingClientRect().bottom)(document.getElementById('bruja-cortejo-dinero'))")
    # Y se vuelve a la lista
    t.locator('.volver a').click()
    t.locator('.candidatos').wait_for()
    assert t.locator('.build:visible').count() == 0


def comprobar_manual(t, reducido):
    # Cerrado del todo al llegar. Un enlace de antes, de cuando esto estaba en Objetos, acaba aquí y con su tema abierto
    assert t.locator('.tema[open]').count() == 0
    t.goto(t.url.replace('manual.html', 'objetos.html') + '#comprar', wait_until='load')
    t.wait_for_url('**/guias/manual.html#comprar')
    t.locator('#comprar').wait_for()
    assert t.locator('.tema[open]').count() == 1
    todo = t.locator('[data-temas]', has=t.locator('#tema-comprar')).locator('[data-abre-todo]')
    todo.click()
    t.locator('[data-abre-todo]', has_text='Cerrar todo').wait_for()
    assert t.locator('#yunque').is_visible()


def recargar_con(t, guardado):
    # Se guarda antes de que arranque la página. Escrito en la que estaba abierta, en GitHub se perdía al recargar una de cada cuatro veces
    t.add_init_script(guardado)
    t.reload(wait_until='load')


def comprobar_nivel(t, reducido):
    # La ficha «A tu nivel»: el nivel sale de lo que guardó el optimizador y se puede cambiar
    recargar_con(t, """localStorage.setItem('aeon-optimizador-v1', JSON.stringify({ cual: 0, leido: '2026/12/26 19:05:00', personajes: [{ clase: 'Druid', nivel: 41, cuando: '2026/12/26 19:00:00' }] }))""")
    t.locator('.candidatos a[href="#druida-hormiguero"]').first.click()
    ficha = t.locator('#druida-hormiguero-nivel')
    nivel, origen = ficha.locator('output').inner_text(), ficha.locator('.origen').inner_text()
    assert nivel == '41' and 'tu personaje' in origen, (nivel, origen)
    ficha.locator('[data-p="1"]').click()
    t.reload(wait_until='load')
    assert ficha.locator('output').inner_text() == '42'  # manda lo último que pones
    assert t.evaluate("JSON.parse(localStorage.getItem('aeon-nivel')).Druid.guia") == 'druida-hormiguero'
    ficha.locator('[data-ver]').click()
    assert t.locator('#druida-hormiguero-arbol output').inner_text() == ficha.locator('.tu b').first.inner_text()
    assert ficha.locator('.tropa-de:visible').count() == 1 and ficha.locator('.toca li:visible').count() == 3


def comprobar_portada(t, reducido):
    # Lo primero son las seis puertas. La tropa, que pesa, no baja hasta que te acercas a ella
    assert not t.evaluate("performance.getEntriesByType('resource').some(r=>/\\/legion\\/\\w+_[fh]\\.webp/.test(r.name))"), 'La entrada baja la tropa antes de tiempo'
    puertas = t.locator('.puertas a')
    assert puertas.count() == 6 and t.locator('.herramienta:visible').count() == 1
    # Cada una enseña debajo cómo se usa lo suyo, y se ve una cada vez
    for puerta in puertas.all():
        cual = puerta.get_attribute('href')
        puerta.click()
        assert t.locator('.herramienta:visible').count() == 1 and t.locator(cual).is_visible() and puerta.get_attribute('aria-current') == 'true', cual
        # Y lleva hasta ella, deslizándose. Se espera a que llegue y se pare: con la página en marcha, Playwright reintenta el clic siguiente moviéndola él
        t.wait_for_function('''cual => { const e = document.querySelector(cual), px = (que, donde) => parseFloat(getComputedStyle(donde)[que]) || 0;
            const parada = window.antes === scrollY; window.antes = scrollY;
            return parada && Math.abs(e.getBoundingClientRect().top - px('scrollMarginTop', e) - px('scrollPaddingTop', document.documentElement)) < 3; }''', arg=cual, polling=200)
    # Un enlace de fuera también la abre
    t.evaluate("location.hash = 'optimizador'")
    t.locator('#optimizador').wait_for()
    t.locator('#hueste').scroll_into_view_if_needed()
    t.locator('.escena.lista').wait_for()
    ejercitos = t.evaluate("""Object.values(ATLAS.builds).filter(b => ['campana', 'andando', 'grupo', 'jefe'].every(k => b[k] !== null))
        .map(b => [b.n, b.ejercito.final.filas.reduce((s, f) => s + (f.t === 'osamenta' ? 0 : f.uds), 0)])""")
    assert t.locator('#primero a').is_visible()  # quien no sabe cuál elegir ve uno recomendado
    # Quien llega nuevo empieza por el primer camino. Se ve uno cada vez, y su línea pasa por las cuatro medallas
    for momento in ('empiezo', 'campana', 'mapas'):
        if momento != 'empiezo':
            t.locator(f'[data-momento={momento}]').click()
        assert t.locator('[data-ruta]:visible').count() == 1 and t.locator(f'[data-ruta={momento}]').is_visible()
        t.wait_for_function(f"document.querySelector('[data-ruta={momento}] .hecho')?.getAttribute('d').split('L').length === 4")
    assert t.locator('.plantel li').count() == 9 and 'ejércitos' in t.locator('[data-cuantos=bruja]').inner_text()
    # El ejército se levanta solo cuando lo tienes delante. Después, la flecha los enseña todos y vuelve al primero.
    t.wait_for_function("document.querySelector('#espiritu').value !== '0'")
    vistos = {}
    for _ in ejercitos:
        vistos[t.locator('#ejercito').inner_text()] = int(t.locator('#total').inner_text().split()[1])
        for etapa in t.locator('#etapas button').all():  # acaba en la final, que es donde estaba
            etapa.click()
            assert t.locator('.tropa-b').first.locator('b').inner_text() != '0', (vistos, 'La primera tarjeta está vacía')
        t.locator('[data-paso="1"]').click()
    assert vistos == dict(ejercitos), vistos
    assert t.locator('#ejercito').inner_text() == next(iter(vistos))
    t.locator('.tropa-b').first.click()
    assert t.locator('.tropa-b').first.locator('b').inner_text() == '0', 'Una tropa apagada no se cuenta'
    t.locator('#espiritu').fill('0')
    t.locator('#etapas button').first.click()
    assert int(t.locator('#espiritu').input_value()) > 0, 'Cada etapa trae su Espíritu'
    # La portada es la misma para todos, aunque el optimizador y las guías se acuerden de tu personaje
    recargar_con(t, """localStorage.setItem('aeon-optimizador-v1', JSON.stringify({ cual: 0, ejercito: 'bruja-liche', leido: '2026/12/26 19:05:00', personajes: [{ clase: 'Witch', nivel: 30 }] }));
        localStorage.setItem('aeon-nivel', JSON.stringify({ Druid: { nivel: 42, guia: 'druida-jauria', cuando: +new Date('2026/12/27') } }))""")
    assert t.locator('.umbral .boton').inner_text() == 'Por dónde empiezo' and t.locator('[data-ruta=empiezo]').is_visible()
    t.locator('#hueste').scroll_into_view_if_needed()
    t.wait_for_function("document.querySelector('#ejercito').getAttribute('href').endsWith('bruja.html#bruja-fuego')")
    # El optimizador enlaza la ficha «A tu nivel» de un ejército: al llegar de otra página hay que caer en ella
    t.goto((portal.parent / 'guias/clases/druida.html').as_uri() + '#druida-jauria-nivel', wait_until='load')
    t.evaluate('document.fonts.ready')
    t.wait_for_timeout(300)
    arriba, margen = t.evaluate("[document.getElementById('druida-jauria-nivel').getBoundingClientRect().top, parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)]")
    assert abs(arriba - margen) < 3, ('No cae en la ficha', arriba, margen)


# Con todo abierto, qué se sale por la derecha de su tema. La página lo recorta, así que mirar solo su ancho no lo encuentra
SE_SALE = """() => { for (const d of document.querySelectorAll('.tema, .tema details')) d.open = true;
    for (const p of document.querySelectorAll('.tema :is([data-panel], [data-tramo])')) p.hidden = false;
    return [...document.querySelectorAll('.tema>div :is(p,span,td,th,li,h3,h4,h5,b,dd,dt,img)')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.oculto,.visor') && r.right > e.closest('.tema>div').getBoundingClientRect().right + 1; }).slice(0, 3).map((e) => e.closest('.tema').id + ': ' + e.textContent.trim().slice(0, 40)); }"""

PAGINAS = {
    'portal/index.html': comprobar_portada, 'portal/bestiario.html': comprobar_coleccion, 'portal/guia-visual.html': None, 'portal/filtros.html': None,
    'guias/index.html': None, 'guias/clases/bruja.html': comprobar_ejercitos, 'guias/manual.html': comprobar_manual, 'guias/espectros.html': None, 'guias/metodo.html': None, 'guias/clases/druida.html': comprobar_nivel, 'guias/objetos.html': None, 'optimizador/index.html': None, 'pathfinder/index.html': None,
    'pathfinder/lab.html': None,
    # Las demás clases y la página de «no encontrado»: solo se abren, para ver que cargan sin errores y que nada se sale
    **{f'guias/clases/{clase}.html': None for clase in ('cazadora', 'duelista', 'exploradora', 'guerrero', 'hechicera', 'mercenario', 'monje')}, 'portal/404.html': None,
}
anchos, modos = ([int(sys.argv[1])], [sys.argv[2]]) if len(sys.argv) == 3 else ([360, 820, 1440], ['reduce', 'no-preference'])


# La página de «no encontrado» parte sus enlaces de la raíz del sitio, y abierta como archivo no encuentra nada. Se sirve la carpeta del portal, como hace GitHub con la web
class Callado(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


servidor = ThreadingHTTPServer(('127.0.0.1', 0), partial(Callado, directory=str(portal)))
Thread(target=servidor.serve_forever, daemon=True).start()
with sync_playwright() as p:
    browser = getattr(p, os.environ.get('MOTOR', 'chromium')).launch()
    for ancho in anchos:
        for modo in modos:
            for pagina, usar in PAGINAS.items():
                t = browser.new_page(viewport={'width':ancho,'height':940}, reduced_motion=modo)
                t.set_default_timeout(30000)  # la máquina de GitHub se queda a veces diez segundos parada
                if 'MOTOR' in os.environ:  # aquí se prueba el uso, y sin gráfica las luces solo hacen esperar
                    t.add_init_script("localStorage.setItem('aeon-luces', 'apagadas')")
                fallos = []
                t.on('pageerror', lambda e: fallos.append(str(e)))
                # Al recargar se corta lo que estaba a medias, y eso no es un fallo
                t.on('requestfailed', lambda r: None if any(x in (r.failure or '').lower() for x in ('abort', 'cancel')) else fallos.append(r.url))
                # Lo que se sirve por HTTP no falla al pedir un archivo que falta: llega una respuesta que dice que no está
                t.on('response', lambda r: fallos.append(f'{r.status} {r.url}') if r.status >= 400 else None)
                t.goto(f'http://127.0.0.1:{servidor.server_port}/404.html' if pagina == 'portal/404.html' else (portal.parent / pagina).as_uri(),wait_until='load')
                t.evaluate('document.fonts.ready')
                if usar:
                    usar(t,modo=='reduce')
                # El índice lateral enseña un punto por título y el texto solo al pasar por encima: cada enlace tiene que decir su nombre igualmente.
                # Se espera a que no quede ninguno sin nombre, porque el índice se vuelve a montar al cambiar de sección
                expect(t.locator('.espina').get_by_role('link', name=re.compile(r'^$')), f'{pagina} {ancho}: hay enlaces del índice sin nombre para un lector de pantalla').to_have_count(0)
                assert t.evaluate('document.documentElement.scrollWidth <= innerWidth'), (pagina,ancho)
                assert t.evaluate("[...document.querySelectorAll('.cabecera nav a')].every(a => a.scrollWidth <= a.clientWidth)"), (pagina, ancho, 'Los nombres del menú se pisan')
                assert not fallos, (pagina,ancho,modo,fallos)
                assert not (fuera := t.evaluate(SE_SALE)), (pagina, ancho, fuera)
                t.close()
                print(pagina,ancho,modo,'OK',flush=True)
    browser.close()
