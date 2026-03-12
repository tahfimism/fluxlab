from playwright.sync_api import sync_playwright

def test_mobile_layout():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # Use a mobile viewport size
        context = browser.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=2)
        page = context.new_page()
        page.goto("http://localhost:8081/#/circuit/rc-lowpass") # going directly to a circuit route

        print("Page loaded, waiting for tab")

        # Using a more resilient locator
        parameters_tab = page.get_by_role("tab", name="Parameters")
        parameters_tab.wait_for()

        graphs_tab = page.get_by_role("tab", name="Graphs")
        graphs_tab.wait_for()

        print("Tabs found, taking screenshot")
        # Take screenshot of default parameters tab
        page.screenshot(path="mobile_layout_parameters.png")

        print("Clicking graphs tab")
        # Click on graphs tab
        graphs_tab.click()
        # Give charts time to render
        page.wait_for_timeout(1000)
        page.screenshot(path="mobile_layout_graphs.png")

        browser.close()

if __name__ == "__main__":
    test_mobile_layout()
