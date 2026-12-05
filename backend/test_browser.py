
import asyncio
from playwright.async_api import async_playwright


async def main():
    print("Starting Playwright...")

    async with async_playwright() as p:
        print("Launching Chromium...")

        browser = await p.chromium.launch(headless=False)

        print("Chromium launched successfully!")

        page = await browser.new_page()
        await page.goto("https://www.wikipedia.org")

        print("Page title:", await page.title())

        await browser.close()
        print("Browser closed successfully!")


if __name__ == "__main__":
    asyncio.run(main())
