from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1240, "height": 850})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(Path(__file__).with_name("index.html").as_uri())
    result = page.locator("#result")
    assert result.inner_text() and not page.locator("#error").inner_text()
    if os.getenv("MAKE_PREVIEW"):
        page.screenshot(path=str(Path(__file__).with_name("preview.png")), full_page=True)
    page.fill("#mix","0")
    assert page.evaluate("before.toDataURL() === after.toDataURL()")
    page.fill("#mix","100")
    for op in ["Gaussian blur","Sharpen","Grayscale","Threshold","Sobel edges"]:
        page.select_option("#op",op)
        assert page.evaluate("before.toDataURL() !== after.toDataURL()")
    with page.expect_download() as event:
        page.click("#save")
    assert event.value.suggested_filename == "filtered.png"
    page.reload()
    page.set_viewport_size({"width": 390, "height": 844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    browser.close()
    print("PASS", Path(__file__).parent.name)
