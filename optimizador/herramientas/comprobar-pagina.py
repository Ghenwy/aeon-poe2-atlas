"""Abre el optimizador con doble clic, como un jugador, y lo usa entero con personajes inventados.
Necesita Playwright para Python y Chromium. Sin argumentos prueba tres anchos, uno detrás de otro.
Para repartir el trabajo: comprobar-pagina.py 360
Con MOTOR=firefox o MOTOR=webkit prueba ese navegador."""
import base64
import json
import os
import re
import sys
import zlib
from pathlib import Path
from playwright.sync_api import sync_playwright

PAGINA = (Path(__file__).resolve().parents[1] / 'index.html').as_uri()

# Las líneas que escribe el juego. El nombre es inventado y no debe aparecer en la página
REGISTRO = """(casos) => { const A = Arbol(ARBOL, PASIVAS); let n = 0; const linea = (t) => `2026/12/26 ${String(10 + Math.floor(n / 3600)).padStart(2, '0')}:${String(Math.floor(n / 60) % 60).padStart(2, '0')}:${String(n++ % 60).padStart(2, '0')} ${1e6 + n} ab12cd34 [INFO Client 42] ${t}\\r\\n`;
  return casos.map(([clase, nivel, misiones, ids, asc]) => linea('Connected to x.login.example in 1ms.') + Array.from({ length: nivel - 1 }, (_, i) => linea(`: Zutano (${clase}) es ahora nivel ${i + 2}`)).join('') + linea(': Has recibido 2 puntos de habilidades pasivas.').repeat(misiones)
    + [...ids.map((i) => A.motor.nodes[i].id), ...asc].map((k) => linea(`Successfully allocated passive skill id: ${k}, name: X`)).join('')).join('').replaceAll('Zutano (Sombra)', 'Mengano (Sombra)'); }"""


def sube(t, casos):
    t.locator('#archivo').set_input_files({'name': 'Client.txt', 'mimeType': 'text/plain', 'buffer': t.evaluate(REGISTRO, casos).encode()})


def lista(t):
    """Espera a que acaben las cuentas y devuelve lo que toca poner ahora."""
    t.locator('#siguiente[aria-busy=false]').wait_for()
    return [b.inner_text() for b in t.locator('#siguiente .toca b').all()]


def en_el_centro(t, ancho):
    """Lleva el árbol hasta la pasiva que toca y devuelve dónde ha quedado."""
    t.get_by_role('button', name='Ver en el árbol').click()
    t.wait_for_timeout(900)
    caja, tapado = t.locator('#arbol').bounding_box(), t.locator('.lado').bounding_box()['width'] + 30 if ancho > 980 else 16
    return caja['x'] + (tapado + caja['width'] - (40 if ancho > 980 else 16)) / 2, caja['y'] + (96 + caja['height'] - (56 if ancho > 980 else 24)) / 2


def comprobar(t, ancho):
    ruta = t.evaluate("EJERCITOS.builds['bruja-tormenta'].ruta")
    seguido = "(id) => { const A = Arbol(ARBOL, PASIVAS); const p = A.pasiva(id, 'Witch'); return p.tipo === 4 ? 'Atributo' : p.es; }"
    como = lambda i: t.evaluate(seguido, ruta[i])

    # Sin personaje: la ruta entera desde el principio
    assert lista(t) == [como(0)]
    assert t.locator('#ejercito option').count() == t.evaluate('Object.keys(ATLAS.builds).length')
    assert t.locator('#ficha').is_hidden()

    # La Rastreadora compra desde el inicio de otra clase, pero no antes de ascender
    t.locator('#ejercito').select_option('exploradora-marabunta')
    assert lista(t) == [], 'No se aconseja lo que aún no se puede comprar'
    assert 'hasta tu primera ascendencia' in t.locator('#siguiente').inner_text()
    assert t.locator('#llevas').get_attribute('max') == '116'
    t.locator('#ejercito').select_option('bruja-tormenta')
    assert lista(t) == [como(0)] and 'ascendencia' not in t.locator('#siguiente').inner_text() and t.locator('#llevas').get_attribute('max') == '110'

    # Un registro con dos personajes. Sale el último que tiene ejército y se puede cambiar
    sube(t, [['Sombra', 5, 0, [], []], ['Infernalista', 44, 5, ruta[:53], ['AscendancyWitch1Small7', 'AscendancyWitch1Notable7']]])
    t.locator('#ficha').wait_for()
    assert lista(t) == [como(53)], lista(t)
    assert t.locator('#nombre').inner_text() == 'Infernalista, nivel 44' and '53 puntos en el árbol, todos gastados' in t.locator('#puntos').inner_text()
    assert t.locator('#nota').inner_text() == '100' and t.locator('#devolver').is_hidden()
    assert t.locator('#van').inner_text() == '2 de 8 puntos' and t.locator('#pasos-ascendencia .estado').count() == 1
    assert 'Zutano' not in t.content() and 'Zutano' not in t.evaluate('JSON.stringify(localStorage)'), 'El nombre del personaje no sale del lector'
    assert re.search(r'bruja\.html#bruja-[a-z]+-nivel$', t.locator('#guia').get_attribute('href'))  # lleva a su ficha

    # Marcar el punto lo suma. Pulsar el siguiente en el árbol, también
    t.get_by_role('button', name='Ya lo he puesto').click()
    t.wait_for_function("document.querySelector('#puntos').textContent.startsWith('54')")
    assert lista(t) == [como(54)]
    x, y = en_el_centro(t, ancho)
    t.mouse.move(x, y)
    assert t.locator('.globo b').inner_text() == como(54)
    t.mouse.click(x, y)
    t.wait_for_function("document.querySelector('#puntos').textContent.startsWith('55')")

    # Sin ficha dice con qué atributos cuenta en lo ya puesto. Con ella, manda la ficha
    assert re.search(r'pusiste \d+ en Fuerza', t.locator('#de-ficha').inner_text())
    for k, v in (('F', '7'), ('D', '7'), ('I', '400')):
        t.locator('#tiene-' + k).fill(v)
        t.locator('#tiene-' + k).blur()
    t.wait_for_function("document.querySelector('#elige').textContent.startsWith('Elige Fuerza en')")
    assert 'pusiste' not in t.locator('#de-ficha').inner_text()
    # Lo que se confirma después cuenta: el resto del consejo no se mueve
    consejo = lambda: t.evaluate("document.querySelector('#elige').textContent.match(/\\d+/g).map(Number)")
    antes = consejo()
    for k in range(antes[0] - 55):
        t.get_by_role('button', name='Ya lo he puesto').click()
        t.wait_for_function(f"document.querySelector('#puntos').textContent.startsWith('{56 + k}')")
        lista(t)
    assert consejo() == antes[1:], (antes, consejo())
    t.locator('#mas').click()
    assert t.locator('#pasos li').count() > 6

    # El archivo del juego: la ruta entera y los ocho puntos de ascendencia, sin repetir
    with t.expect_download() as bajada:
        t.locator('#bajar').click()
    f = json.loads(Path(bajada.value.path()).read_text(encoding='utf8'))
    claves = [p['id'] for p in f['passives']]
    assert bajada.value.suggested_filename == 'bruja-tormenta-tu-ruta.build' and len(claves) == len(set(claves)) == len(ruta) + 8 and f['skills'] and f['ascendancy'] == 'Witch1'

    # Al volver, sigue ahí
    t.reload()
    lista(t)
    assert t.locator('#puntos').inner_text().startswith(str(antes[0]))

    # Al volver a leer, los tres números siguen con su personaje. Y si lo lee otra página, esta se entera sola
    sube(t, [['Infernalista', 47, 5, ruta[:56], ['AscendancyWitch1Small7', 'AscendancyWitch1Notable7']]])
    t.wait_for_function("document.querySelector('#puntos').textContent.startsWith('56')")
    lista(t)
    assert t.locator('#tiene-I').input_value() == '400' and re.search(r'Registro leído el \d+ de \w+, \d+:\d\d', t.locator('#leido').inner_text())
    t.evaluate(f"(casos) => {{ const r = Resumen(); r.anota(({REGISTRO})(casos)); r.guarda(); }}", [['Infernalista', 48, 5, ruta[:57], []]])
    t.reload()
    lista(t)
    assert t.locator('#puntos').inner_text().startswith('57') and t.locator('#tiene-I').input_value() == '400'
    assert 'Zutano' not in t.evaluate('JSON.stringify(localStorage)')

    # Si al resumen le falta el principio de un personaje, no cambia por uno a medias al que ya se conocía. A quien trae entero, sí
    recorta = """([casos, desde]) => { const r = Resumen(); r.anota((%s)(casos).split('\\n').filter((l) => !(+(l.match(/Zutano .* nivel (\\d+)/) ?? [])[1] < desde)).join('\\n')); r.guarda();
      for (const k of Object.keys(localStorage)) { const g = JSON.parse(localStorage[k]); if (g.texto) localStorage[k] = JSON.stringify({ ...g, recortado: true }); } }""" % REGISTRO
    for casos, desde, quedan in (([['Infernalista', 50, 5, ruta[50:59], []]], 49, '57'), ([['Infernalista', 50, 5, ruta[:59], []]], 0, '59')):
        t.evaluate(recorta, [casos, desde])
        t.reload()
        lista(t)
        assert t.locator('#puntos').inner_text().startswith(quedan), (quedan, t.locator('#puntos').inner_text())

    # Alguien que se salió de la ruta: dos caminos, y el que se elige se ve en el árbol
    fuera = t.evaluate("() => { const A = Arbol(ARBOL, PASIVAS), T = [A.clase('Witch').inicio]; for (const x of T) for (const v of A.vecinos[x]) if (T.length < 36 && !T.includes(v) && A.sePuedePoner(v)) T.push(v); return T.slice(1); }")
    sube(t, [['Bruja', 36, 0, fuera, []]])
    t.wait_for_function("document.querySelector('#puntos').textContent.startsWith('35')")
    lista(t)
    assert t.locator('.opcion').count() == 2 and t.locator('.opcion.recomendada').count() == 1
    antes = int(t.locator('#nota').inner_text())
    for k in 'FDI':
        t.locator('#tiene-' + k).fill('60')
        t.locator('#tiene-' + k).blur()
    lista(t)
    t.get_by_role('button', name='Ver este camino').click()
    assert int(t.locator('#nota').inner_text()) > antes and t.locator('#veredicto').is_visible()
    # El cambio, paso a paso: se devuelve lo que sobra, se pone el camino y al final no queda nada suelto
    pasos = int(re.search(r'Paso 1 de (\d)', t.locator('#siguiente').inner_text())[1])
    for k in range(pasos):
        texto = t.locator('#siguiente').inner_text()
        assert f'Paso {k + 1} de {pasos}' in texto and re.search(r'(Devuelve|Pon) \d+ punto', texto), texto
        assert t.locator('#devolver').is_visible() == (k == 0)
        t.get_by_role('button', name=re.compile('Ya los he (devuelto|puesto)')).click()
    t.wait_for_function("!document.querySelector('#siguiente').textContent.includes('Paso ')")
    lista(t)
    assert t.locator('#puntos').inner_text().startswith('35 puntos en el árbol, todos gastados') and int(t.locator('#nota').inner_text()) > antes, t.locator('#ficha').inner_text()
    assert t.locator('#tiene-I').input_value() == '', 'Los tres números de antes de devolver puntos ya no valen'

    # Una clase sin ejército lo dice y no inventa nada
    sube(t, [['Sombra', 5, 0, t.evaluate("() => { const A = Arbol(ARBOL, PASIVAS); return [A.vecinos[A.clase('Shadow').inicio][0]]; }"), []]])
    t.wait_for_function("document.querySelector('#siguiente').textContent.includes('Todavía no hemos calculado')")
    assert t.locator('#al-juego').is_hidden() and t.locator('#caja-ejercito').is_hidden()

    # Cambiar a esa clase con las cuentas de otra a medias: lo que llega tarde no se pinta encima
    sube(t, [['Sombra', 5, 0, t.evaluate("() => { const A = Arbol(ARBOL, PASIVAS); return [A.vecinos[A.clase('Shadow').inicio][0]]; }"), []], ['Bruja', 36, 0, fuera, []]])
    t.locator('#personajes').wait_for()
    t.locator('#personajes').select_option('1')
    t.wait_for_function("document.querySelector('#siguiente').textContent.includes('Todavía no hemos calculado')")
    t.wait_for_timeout(5000)
    assert 'Todavía no hemos calculado' in t.locator('#siguiente').inner_text() and t.locator('#nota').inner_text() == '?' and t.locator('#al-juego').is_hidden()

    # Olvidar lo borra todo, también lo que leerían las demás páginas
    assert t.evaluate('!!Resumen.lee()')
    t.get_by_role('button', name='Olvidar mi registro').click()
    t.locator('#entrar').wait_for()
    assert t.locator('#leido').is_hidden() and not t.evaluate('!!Resumen.lee()')
    t.reload()
    t.locator('#entrar').wait_for()

    # La Rastreadora ya ascendida: sus seis puntos de más cuentan, y quitar una pasiva no se lleva las que cuelgan del otro inicio
    suya = t.evaluate("EJERCITOS.builds['exploradora-marabunta']")
    sube(t, [['Rastreadora', 35, 0, suya['ruta'][:40], [x[0] for x in suya['ascendencia'][:4]]]])
    lista(t)
    assert 'Rastreadora, nivel 35' == t.locator('#nombre').inner_text() and '40 puntos en el árbol, todos gastados' in t.locator('#puntos').inner_text()
    assert not re.search('más pasivas que puntos|primera ascendencia', t.locator('#siguiente').inner_text())
    x, y = en_el_centro(t, ancho)
    for cuantos in ('41', '40'):
        t.mouse.click(x, y)
        t.wait_for_function(f"document.querySelector('#puntos').textContent.startsWith('{cuantos} ')")
    sube(t, [['Tiradora', 35, 0, suya['ruta'][:3], ['AscendancyRanger1Small1']]])
    t.wait_for_function("document.querySelector('#puntos').textContent.startsWith('3 ')")
    lista(t)
    assert t.locator('#siguiente .toca').count() == 0 and t.locator('#nota').inner_text() == '?' and t.locator('#pasos .tramo').first.inner_text().startswith('1 a ')
    assert 'solo puede comprar la Rastreadora' in t.locator('#siguiente').inner_text() and 'te sirve igual' not in t.locator('#siguiente').inner_text() and t.locator('#devolver').is_hidden()
    t.locator('#olvidar').click()
    t.locator('#entrar').wait_for()

    # Quien empieza: un personaje que aún no ha puesto ninguna pasiva, y un registro sin nadie todavía
    sube(t, [['Bruja', 3, 0, [], []]])
    t.wait_for_function("document.querySelector('#puntos').textContent.includes('0 puntos en el árbol y 2 sin gastar')")
    lista(t)
    assert t.locator('#nombre').inner_text() == 'Bruja, nivel 3' and 'Tienes 2 puntos para poner' in t.locator('#siguiente').inner_text()
    t.locator('#olvidar').click()
    t.locator('#entrar').wait_for()
    recien = '2026/12/26 10:00:00 123 abc [INFO Client 7] Connected to x.login.example in 1ms.\r\n2026/12/26 10:00:01 123 abc [DEBUG Client 7] Generating level 1 area "G1_1" with seed 3\r\n'
    t.locator('#archivo').set_input_files({'name': 'Client.txt', 'mimeType': 'text/plain', 'buffer': recien.encode()})
    t.wait_for_function("document.querySelector('#aviso').textContent.includes('Sube un nivel, gasta el punto y vuelve a leerlo. Si juegas en grupo, mejor a solas.')")
    t.locator('#aviso').wait_for()

    # Un código de Path of Building, y uno que no lo es
    t.get_by_text('Tengo un código').click()
    t.locator('#codigo').fill('esto no es un código')
    t.locator('#usar-codigo').click()
    t.locator('#aviso').wait_for()
    xml = f'<PathOfBuilding2><Build level="31" className="Witch" ascendClassName="Lich"><PlayerStat stat="Str" value="20"/><PlayerStat stat="Dex" value="20"/><PlayerStat stat="Int" value="120"/></Build><Tree activeSpec="1"><Spec treeVersion="1_0" nodes="{",".join(map(str, ruta[:30]))}"/></Tree></PathOfBuilding2>'
    t.locator('#codigo').fill(base64.urlsafe_b64encode(zlib.compress(xml.encode())).decode())
    t.locator('#usar-codigo').click()
    t.locator('#ficha').wait_for()
    lista(t)
    assert t.locator('#nombre').inner_text() == 'Liche, nivel 31' and t.locator('#tiene-I').input_value() == '120' and t.locator('#ejercito').input_value() == 'bruja-liche'
    assert t.locator('#aviso').is_hidden()

    # A mano: la barra pone los primeros puntos de la ruta
    t.locator('#olvidar').click()
    t.get_by_text('Prefiero ponerlo a mano').click()
    t.locator('#ejercito').select_option('druida-hormiguero')
    t.locator('#llevas').fill('40')
    t.wait_for_function("document.querySelector('#puntos').textContent.startsWith('40')")
    lista(t)
    assert t.locator('#nota').inner_text() == '100'
    assert t.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'La página se sale por la derecha'


anchos = [int(a) for a in sys.argv[1:]] or [360, 820, 1440]
with sync_playwright() as p:
    navegador = getattr(p, os.environ.get('MOTOR', 'chromium')).launch()
    for ancho in anchos:
        c = navegador.new_context(viewport={'width': ancho, 'height': 900}, reduced_motion='reduce' if ancho == 820 else 'no-preference', locale='es-ES')
        c.add_init_script('delete window.showSaveFilePicker')  # sin él, guarda con una descarga normal, como Firefox
        if 'MOTOR' in os.environ:  # Firefox y WebKit siguen deslizando la página cuando Playwright ya está pulsando
            c.add_init_script("addEventListener('DOMContentLoaded', () => document.documentElement.style.scrollBehavior = 'auto')")
        t = c.new_page()
        t.set_default_timeout(20000)  # con el PC ocupado, las cuentas tardan más
        fallos, pedidos = [], []
        t.on('pageerror', lambda e: fallos.append(str(e)))
        t.on('console', lambda m: fallos.append(m.text) if m.type == 'error' else None)
        t.on('request', lambda r: pedidos.append(r.url) if not r.url.startswith(('file:', 'blob:', 'data:')) else None)
        t.goto(PAGINA)
        comprobar(t, ancho)
        assert not fallos, fallos
        assert not pedidos, pedidos
        c.close()
        print(f'{ancho} px: bien')
    navegador.close()
