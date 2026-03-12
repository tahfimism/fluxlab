from playwright.sync_api import sync_playwright

def verify_adjustments():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1400, "height": 900})
        # Navigate to a specific circuit to see the CircuitLab component instead of the home page grid
        page.goto("http://localhost:8081/circuit/ce-amplifier", wait_until="networkidle")

        # Take a general screenshot first
        page.wait_for_timeout(2000)
        page.screenshot(path="/home/jules/verification/tab_default.png")

        # Verify Guide tab
        try:
            page.click('button[role="tab"]:has-text("Guide")', timeout=5000)
            page.wait_for_timeout(1000)
            page.screenshot(path="/home/jules/verification/tab_guide.png")
        except Exception as e:
            print(f"Error clicking Guide tab: {e}")

        # Verify Focus Mode
        try:
            page.click('button:has-text("Focus")', timeout=5000)
            page.wait_for_timeout(1000)
            page.screenshot(path="/home/jules/verification/focus_mode.png")
        except Exception as e:
            print(f"Error clicking Focus mode: {e}")

        browser.close()

verify_adjustments()
