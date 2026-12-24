"""Prueba las páginas locales y la colección con Playwright para Python y Chromium."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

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


def comprobar_coleccion(t, reducido):
    retratos = t.locator('#retratos button')
    assert retratos.count() >= 12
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
        t.wait_for_function("document.querySelector('#figura').dataset.modelo === '"+{
            'escarcha':'escarcha0', 'lobos':'lobo1', 'ninfa':'avispa0', 'avispaB':'avispa1', 'avispa':'avispa2',
            'guerrero':'guerrero0', 'guardia':'guardia0', 'enjambre':'enjambre0', 'piromanos':'piro0'
        }.get(clave,clave)+"'")
        assert t.locator('#pausa').is_visible() == (not reducido and clave != 'ninfa')
        for modelo in {'escarcha':['escarcha1'], 'lobos':['lobo0'], 'guerrero':['guerrero1'],
                       'guardia':['guardia1'], 'enjambre':['enjambre1'],
                       'piromanos':[f'piro{i}' for i in range(1,6)]}.get(clave, []):
            t.locator('#pose').click()
            t.locator('#figura').scroll_into_view_if_needed()
            t.wait_for_function("document.querySelector('#figura').dataset.modelo === '"+modelo+"'")
    retratos.first.click()
    t.locator('#figura').scroll_into_view_if_needed()
    t.wait_for_function("document.querySelector('#figura').dataset.modelo === 'escarcha0'")
    t.wait_for_timeout(180)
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
    t.locator('#conjunto summary').click()
    t.locator('#companeros.lista').wait_for()
    t.locator('#companeros').scroll_into_view_if_needed()
    t.wait_for_timeout(240)
    t.locator('#conjunto summary').click()


with sync_playwright() as p:
    browser = p.chromium.launch()
    for ancho in [360,820,1440]:
        for modo in ['reduce','no-preference']:
            for pagina in ['index','bruja','legion-de-fuego','guia-visual']:
                ruta = (portal / (pagina+'.html')).as_uri()
                t = browser.new_page(viewport={'width':ancho,'height':940}, reduced_motion=modo)
                t.set_default_timeout(9000)
                fallos = []
                t.on('pageerror', lambda e: fallos.append(str(e)))
                t.on('requestfailed', lambda r: fallos.append(r.url))
                t.goto(ruta,wait_until='load')
                t.evaluate('document.fonts.ready')
                if pagina == 'guia-visual':
                    comprobar_coleccion(t,modo=='reduce')
                else:
                    t.locator('.escena.lista').first.wait_for()
                    assert not t.evaluate("performance.getEntriesByType('resource').some(r=>/\\/(escarcha|lobo|avispa)\\d_/.test(r.name))")
                assert t.evaluate('document.documentElement.scrollWidth <= innerWidth'), (pagina,ancho)
                assert not fallos, (pagina,ancho,modo,fallos)
                t.close()
                print(pagina,ancho,modo,'OK',flush=True)
    browser.close()
