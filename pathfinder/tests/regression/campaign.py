"""Adversarial campaign cases on a generated, isolated static site."""
import json
from pathlib import Path
import unittest

from playwright.sync_api import sync_playwright

SITE = (Path(__file__).resolve().parents[2] / "site/index.html").as_uri()
KEY = "aeon-campaign-act1-v1"


class Campaign(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.runtime = sync_playwright().start()
        cls.browser = cls.runtime.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.runtime.stop()

    def setUp(self):
        self.page = self.browser.new_context().new_page()
        self.addCleanup(self.page.context.close)
        self.page.set_default_timeout(3500)
        self.page.goto(SITE)

    def saved(self):
        return self.page.evaluate("key => localStorage.getItem(key)", KEY)

    def test_incompatible_progress(self):
        # Nothing in it can be read: it stays as it is until the player asks to start over.
        p = self.page
        original = '{"profiles":"spirit"}'
        p.evaluate("([key,value]) => localStorage.setItem(key,value)", [KEY, original])
        p.reload()
        self.assertTrue(p.is_visible("#alert"))
        self.assertTrue(p.is_visible("#restart"))
        p.select_option("#zone", "clear")
        self.assertEqual(self.saved(), original)

    def test_damaged_progress(self):
        # A profile with nothing but its marks keeps them, is saved again, and the old value is kept aside.
        p = self.page
        original = '{"profiles":[{"status":{"spirit":"done"}}]}'
        p.evaluate("([key,value]) => localStorage.setItem(key,value)", [KEY, original])
        p.reload()
        self.assertTrue(p.is_visible("#alert"))
        self.assertFalse(p.is_visible("#restart"))
        self.assertEqual(self.saved(), original)
        p.select_option("#zone", "clear")
        saved = json.loads(self.saved())["profiles"][0]
        self.assertEqual([saved["status"], saved["zone"]], [{"spirit": "done"}, "clear"])
        self.assertEqual(p.evaluate("prefix => Object.keys(localStorage).filter(key => key.startsWith(prefix)).map(key => localStorage.getItem(key))", KEY + "-copia-"), [original])

    def test_stale_tab(self):
        p = self.page
        other = p.context.new_page()
        other.goto(SITE)
        p.click("#forward")
        self.assertIn("+30", p.inner_text("#unclaimed"))
        p.click("#prioritize")
        for label in ["Ver Villafrey", "Marcar hecho", "Confirmar mejora"]:
            p.get_by_role("button", name=label, exact=True).click()
        self.assertEqual(p.inner_text("#total"), "1 / 5")
        other.select_option("#profile", label="Duelista")
        p.reload()
        p.select_option("#profile", label="Bruja")
        self.assertEqual(p.inner_text("#total"), "1 / 5")
        self.assertTrue(other.is_visible("#alert"))

    def test_disabled_preferences(self):
        p = self.page
        p.keyboard.press("F8")
        p.click("#none")
        p.select_option("#limit", "1")
        p.select_option("#scope", "act")
        p.check("[name=mode][value=focus]")
        self.assertTrue(p.is_disabled("#limit"))
        p.select_option("#target", "crow")
        p.click("#apply")
        p.get_by_role("button", name="Confirmar mejora").click()
        p.reload()
        self.assertIn("Villafrey", p.inner_text("#routes"))
        p.keyboard.press("F8")
        self.assertEqual(p.input_value("#limit"), "3")
        self.assertEqual(p.input_value("#scope"), "zone")

    def test_pending_web_read(self):
        p = self.page
        p.evaluate("""() => {
            Blob.prototype.text = () => new Promise(resolve => window.finish = resolve);
        }""")
        p.set_input_files("#file", {"name":"Client.txt", "mimeType":"text/plain", "buffer":b"test"})
        p.select_option("#profile", label="Duelista")
        p.evaluate("finish('[SCENE] Set Source [Freythorn]')")
        self.assertEqual(p.input_value("#zone"), "hunt")
        self.assertEqual(p.inner_text("#total"), "0 / 5")

    def test_unknown_scene_then_manual(self):
        p = self.page
        p.get_by_role("button", name="Confirmar mejora").click()
        p.select_option("#zone", "tangle")
        p.select_option("#evidence", "0")
        self.assertTrue(p.is_visible("#rose"))
        p.set_input_files("#file", {"name":"Client.txt", "mimeType":"text/plain",
                                    "buffer":b"[SCENE] Set Source [Other]\n"})
        p.get_by_role("heading", name="Zona sin identificar").wait_for()
        self.assertTrue(p.is_hidden("#rose"))
        self.assertEqual(p.locator(".step").count(), 0)
        self.assertTrue(p.is_disabled("#forward"))
        self.assertEqual(p.inner_text("#total"), "1 / 5")
        p.select_option("#zone", "tangle")
        self.assertTrue(p.is_enabled("#forward"))
        self.assertTrue(p.is_hidden("#rose"))
        p.reload()
        self.assertEqual(p.inner_text("#total"), "1 / 5")

    def test_exit_without_filters(self):
        p = self.page
        p.keyboard.press("F8")
        p.click("#none")
        p.click("#apply")
        self.assertEqual(p.locator(".step").count(), 0)
        before = self.saved()
        p.click("#forward")
        for reward in ["+30 de espíritu", "+2 pasivas"]:
            self.assertIn(reward, p.inner_text("#unclaimed"))
        p.click("#back")
        self.assertEqual(self.saved(), before)
        self.assertEqual(p.input_value("#zone"), "hunt")

    def test_field_storage_failure(self):
        p = self.page
        p.click("#field summary")
        p.fill("#patch", "1.0")
        p.select_option("#outcome", "none")
        p.evaluate("""() => {
            Storage.prototype.setItem = () => { throw new Error('test quota'); };
        }""")
        p.click("#addTrial")
        self.assertIn("No se pudo guardar", p.inner_text("#trialStats"))
        self.assertTrue(p.is_disabled("#undoTrial"))
        self.assertIsNone(p.evaluate("localStorage.getItem('aeon-field-v1')"))

    def test_late_selection(self):
        p = self.page
        # Simulate IPC completion order only. No native picker or log is accessed.
        p.add_init_script("""window.calls=[];
            window.__TAURI__={core:{invoke:async cmd=>{
              calls.push(cmd);
              if(cmd==='choose_log') return new Promise(r=>window.finish=r);
              if(cmd==='poll_log') return [false,'Freythorn'];
              return false;
            }}};""")
        p.reload()
        p.click("#log summary")
        p.click("#start")
        p.select_option("#profile", label="Duelista")
        p.evaluate("finish(true)")
        p.wait_for_function("!document.querySelector('#start').disabled || calls.includes('poll_log')")
        self.assertNotIn("poll_log", p.evaluate("calls"))
        self.assertIn("stop_log", p.evaluate("calls"))
        self.assertEqual(p.input_value("#zone"), "hunt")
        self.assertEqual(p.inner_text("#total"), "0 / 5")


if __name__ == "__main__":
    unittest.main(verbosity=2)
