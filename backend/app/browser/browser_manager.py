
import asyncio
import math
from pathlib import Path

from playwright.async_api import async_playwright


class BrowserManager:
    def __init__(self):
        self.playwright = None
        self.browser = None
        self.context = None
        self.page = None
        self.lock = asyncio.Lock()

    def _check_page(self):
        if (
            not self.browser
            or not self.browser.is_connected()
            or not self.page
            or self.page.is_closed()
        ):
            raise RuntimeError("Browser is not running.")

    async def start(self):
        async with self.lock:
            if self.browser and self.browser.is_connected():
                if self.page and not self.page.is_closed():
                    return {"status": "already_running"}

            await self._cleanup()

            self.playwright = await async_playwright().start()
            self.browser = await self.playwright.chromium.launch(
                headless=False
            )

            self.context = await self.browser.new_context(
                viewport={"width": 1440, "height": 900}
            )

            self.page = await self.context.new_page()

            return {"status": "browser_started"}

    async def navigate(self, url):
        if not self.browser or not self.browser.is_connected():
            await self.start()

        async with self.lock:
            if not self.page or self.page.is_closed():
                self.page = await self.context.new_page()

            response = await self.page.goto(
                url,
                wait_until="domcontentloaded",
                timeout=30000
            )

            return {
                "status": "navigation_completed",
                "url": self.page.url,
                "title": await self.page.title(),
                "http_status": response.status if response else None
            }

    async def get_page_info(self):
        self._check_page()

        return {
            "url": self.page.url,
            "title": await self.page.title()
        }

    async def take_screenshot(self):
        self._check_page()

        screenshot_path = (
            Path(__file__).resolve().parents[2]
            / "browser_screenshot.png"
        )

        await self.page.screenshot(
            path=str(screenshot_path),
            full_page=True
        )

        return {
            "status": "screenshot_captured",
            "path": str(screenshot_path)
        }

    async def get_screenshot_bytes(self):
        self._check_page()

        return await self.page.screenshot(
            type="jpeg",
            quality=60,
            full_page=False
        )

    # Mouse interaction
    async def click(self, x: float, y: float):
        self._check_page()

        if not math.isfinite(x) or not math.isfinite(y):
            raise ValueError("Invalid mouse coordinates.")

        viewport = self.page.viewport_size

        if (
            x < 0 or y < 0
            or x >= viewport["width"]
            or y >= viewport["height"]
        ):
            raise ValueError("Coordinates are outside the browser viewport.")

        async with self.lock:
            await self.page.mouse.click(x, y)

        return {
            "status": "click_completed",
            "x": x,
            "y": y
        }

    # Keyboard interaction
    async def type_text(self, text: str):
        self._check_page()

        if not text:
            raise ValueError("Text cannot be empty.")

        if len(text) > 5000:
            raise ValueError("Text exceeds the 5000-character limit.")

        async with self.lock:
            await self.page.keyboard.insert_text(text)

        return {
            "status": "text_typed",
            "characters": len(text)
        }

    
    async def press_key(self, key: str):
        self._check_page()

        allowed_keys = {
            "Enter",
            "Tab",
            "Escape",
            "Backspace",
            "Delete",
            "ArrowUp",
            "ArrowDown",
            "ArrowLeft",
            "ArrowRight",
            "Home",
            "End",
            "PageUp",
            "PageDown",
            "Space",
        }

        if key not in allowed_keys:
            raise ValueError("Keyboard key is not allowed.")

        async with self.lock:
            await self.page.keyboard.press(key)

        return {
            "status": "key_pressed",
            "key": key
        }


    # Scrolling
    async def scroll(self, delta_x: float = 0, delta_y: float = 500):
        self._check_page()

        if not math.isfinite(delta_x) or not math.isfinite(delta_y):
            raise ValueError("Invalid scroll values.")

        if abs(delta_x) > 2000 or abs(delta_y) > 2000:
            raise ValueError("Scroll distance exceeds the allowed limit.")

        async with self.lock:
            await self.page.mouse.wheel(delta_x, delta_y)

        return {
            "status": "scroll_completed",
            "delta_x": delta_x,
            "delta_y": delta_y
        }

    # Browser navigation controls
    async def go_back(self):
        self._check_page()

        async with self.lock:
            await self.page.go_back(wait_until="domcontentloaded")

            return await self.get_page_info()

    async def go_forward(self):
        self._check_page()

        async with self.lock:
            await self.page.go_forward(wait_until="domcontentloaded")

            return await self.get_page_info()

    async def refresh(self):
        self._check_page()

        async with self.lock:
            response = await self.page.reload(
                wait_until="domcontentloaded"
            )

            return {
                "status": "refresh_completed",
                "url": self.page.url,
                "title": await self.page.title(),
                "http_status": response.status if response else None
            }

    async def _cleanup(self):
        if self.browser:
            try:
                await self.browser.close()
            except Exception:
                pass

        if self.playwright:
            try:
                await self.playwright.stop()
            except Exception:
                pass

        self.browser = None
        self.context = None
        self.page = None
        self.playwright = None

    async def close(self):
        async with self.lock:
            await self._cleanup()

            return {"status": "browser_closed"}


browser_manager = BrowserManager()
