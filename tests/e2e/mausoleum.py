"""Private Mausoleum replay. Two views of one post-Draven visit, one Tomb.
No screenshot output, client connection, shared profile or recording.
"""
from pathlib import Path
import sys
from windows import desktop, temporary_profile, expect, sync_playwright, ROOT


def exercise(page, files):
    first, ring, tomb = files
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.select_option("#zone", "mausoleum")
    page.click("#compact")
    before = page.evaluate("JSON.stringify(localStorage)")

    def submit(file, state):
        page.set_input_files("#tabFile", file)
        expect(page.locator("#tabCompass")).to_have_attribute("data-state", state)
        expect(page.locator("#tabFile")).to_have_value("")
        expect(page.locator("#total")).to_have_text("0 / 5")
        expect(page.locator("#gameCompass")).to_be_hidden()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        print(page.inner_text("#tabResult").replace("\n", " · "))

    # First verify that a stale manual cue cannot coexist with an analysis.
    expect(page.locator("#bearingPad")).to_be_hidden()
    page.click("#tabManual")
    page.click("#bearingPad [data-side=SO]")
    page.click("#passOpen")
    expect(page.locator("#gameArrow")).to_have_text("↗")
    submit(first, "located")
    expect(page.locator("#tabArrow")).to_be_hidden()
    expect(page.locator("#tabSource")).to_contain_text("Zona de la guía")
    submit(ring, "probe")
    expect(page.locator("#tabTarget")).to_have_text("Rueda · salida SO")
    expect(page.locator("#tabArrow")).to_have_text("←")
    expect(page.locator("#tabArrow")).to_be_in_viewport()
    expect(page.locator("#tabMessage")).to_contain_text("Contornos compatibles")
    expect(page.locator("#tabResult")).not_to_contain_text("Draven")
    expect(page.locator("#count")).to_contain_text("0 / 1")
    assert page.evaluate("JSON.stringify(localStorage)") == before
    submit(tomb, "mismatch")
    expect(page.locator("#tabArrow")).to_be_hidden()
    page.click("#tabClear")
    expect(page.locator("#bearingPad")).to_be_hidden()
    page.click("#tabManual")
    expect(page.locator("#bearingPad")).to_be_visible()
    expect(page.locator("#gameArrow")).to_be_hidden()
    # The user alone confirms the fragment, here via the regular journal UI.
    page.click("#allTasks")
    page.select_option("#tasks select", "done")
    expect(page.locator("#routes")).to_contain_text("Asinia")
    expect(page.locator("#routes")).to_contain_text("Cementerio")
    expect(page.locator("#count")).to_contain_text("1 / 1")
    progress = page.evaluate("JSON.stringify(localStorage)")
    for file in (first, ring):
        submit(file, "route")
        expect(page.locator("#tabTarget")).to_have_text("Portal al Cementerio")
        expect(page.locator("#tabArrow")).to_have_text("←")
        expect(page.locator("#tabExtras")).to_contain_text("Entrada al Cementerio")
        expect(page.locator("#tabExtras")).to_contain_text("tramo incierto")
    assert page.evaluate("JSON.stringify(localStorage)") == progress
    page.select_option("#profile", label="Duelista")
    expect(page.locator("#tabArrow")).to_be_hidden()
    page.select_option("#zone", "mausoleum")
    expect(page.locator("#count")).to_contain_text("0 / 1")
    submit(ring, "probe")
    expect(page.locator("#tabMessage")).not_to_contain_text("Contornos compatibles")
    assert not errors, errors


def partial(page, ring):
    # Re-use only the two visible neighbourhoods. The known outcome stays
    # outside the input. This is still a design case, not a held-out test.
    picker = page.evaluate_handle("() => {const e=document.createElement('input');e.type='file';return e}").as_element()
    picker.set_input_files(ring)
    result = picker.evaluate("""async input=>{
      const bitmap=await createImageBitmap(input.files[0],{colorSpaceConversion:'none'});
      input.value='';
      const {width,height}=bitmap;
      const canvas=new OffscreenCanvas(width,height);
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(bitmap,0,0);
      bitmap.close();
      const frame=ctx.getImageData(0,0,width,height);
      canvas.width=0;
      const {entry,player}=TabMap.read(frame);
      const near=(x,y,p,r)=>Math.max(Math.abs(x-p.x),Math.abs(y-p.y))<=r;
      const rows=[];
      for(const keep of [true,false]){
        for(let y=0;y<height;y++)for(let x=0;x<width;x++){
          if(near(x,y,player,175)||(keep&&near(x,y,entry,115)))continue;
          const i=4*(y*width+x);
          frame.data.fill(0,i,i+4);
        }
        const obs=TabMap.read(frame);
        const r=TabRoute.analyze(frame,'mausoleum',['draven']);
        rows.push([obs.doors?.some(d=>d.id==='portal')||false,r.state,r.routes[0]?.arrow||null]);
      }
      frame.data.fill(0);
      return rows;
    }""")
    assert result == [[False, "probe", "←"], [False, "unsupported", None]], result
    print("OK: entry + player only, no portal. Removing the entry vetoes the heading.")


if __name__ == "__main__":
    if len(sys.argv) != 5:
        raise SystemExit("Required: executable (or --dist), cropped, wheel, tomb")
    files = [Path(f).resolve(strict=True) for f in sys.argv[2:]]
    with sync_playwright() as runtime:
        if sys.argv[1] == "--dist":
            browser = runtime.chromium.launch()
            page = browser.new_page(viewport={"width": 340, "height": 580})
            page.set_default_timeout(5000)
            page.goto((ROOT / "dist/index.html").as_uri())
            exercise(page, files)
            partial(page, files[1])
            browser.close()
        else:
            exe = Path(sys.argv[1]).resolve(strict=True)
            with temporary_profile() as folder, desktop(runtime, folder, executable=exe, hidden=True) as (page, _):
                exercise(page, files)
        print("OK: Mausoleum, wheel and return")
