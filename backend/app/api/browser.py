
import traceback
import logging
from pathlib import Path
import asyncio

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from fastapi import APIRouter, HTTPException, WebSocket
from starlette.websockets import WebSocketDisconnect

from app.browser.browser_manager import browser_manager

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/browser",
    tags=["Browser Agent"]
)

SCREENSHOT_PATH = (
    Path(__file__).resolve().parents[2]
    / "browser_screenshot.png"
)


class NavigateRequest(BaseModel):
    url: str = Field(min_length=8, max_length=2048)

class ClickRequest(BaseModel):
    x: float = Field(ge=0, le=1440)
    y: float = Field(ge=0, le=900)


class TypeRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5000)


class ScrollRequest(BaseModel):
    delta_x: float = Field(default=0, ge=-2000, le=2000)
    delta_y: float = Field(default=500, ge=-2000, le=2000)

class KeyRequest(BaseModel):
    key: str = Field(min_length=1, max_length=20)

@router.post("/start")
async def start_browser():
    try:
        return await browser_manager.start()

    except Exception as error:
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Browser startup failed: {type(error).__name__}: {str(error)}"
        )


@router.post("/navigate")
async def navigate_browser(request: NavigateRequest):
    try:
        return await browser_manager.navigate(request.url)

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Navigation failed: {type(error).__name__}: {str(error)}"
        )


@router.get("/info")
async def browser_info():
    try:
        return await browser_manager.get_page_info()

    except RuntimeError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.post("/screenshot")
async def browser_screenshot():
    try:
        return await browser_manager.take_screenshot()

    except RuntimeError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.get("/screenshot/image")
async def get_screenshot_image():
    if not SCREENSHOT_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Screenshot not found. Capture a screenshot first."
        )

    return FileResponse(
        path=str(SCREENSHOT_PATH),
        media_type="image/png",
        filename="browser_screenshot.png"
    )


@router.post("/close")
async def close_browser():
    return await browser_manager.close()


@router.websocket("/stream")
async def browser_stream(websocket: WebSocket):
    await websocket.accept()

    try:
        while True:
            screenshot = await browser_manager.get_screenshot_bytes()

            await websocket.send_bytes(screenshot)

            # Approximately 2 frames per second initially.
            await asyncio.sleep(0.5)

    except WebSocketDisconnect:
        pass

    except RuntimeError as error:
        try:
            await websocket.send_json({
                "error": str(error)
            })
            await websocket.close()
        except Exception:
            pass

    except Exception as error:
        logger.exception("Browser streaming failed")
        try:
            await websocket.close(code=1011)
        except Exception:
            pass


@router.post("/click")
async def browser_click(request: ClickRequest):
    try:
        return await browser_manager.click(request.x, request.y)
    except (RuntimeError, ValueError) as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.post("/type")
async def browser_type(request: TypeRequest):
    try:
        return await browser_manager.type_text(request.text)
    except (RuntimeError, ValueError) as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.post("/scroll")
async def browser_scroll(request: ScrollRequest):
    try:
        return await browser_manager.scroll(
            request.delta_x,
            request.delta_y
        )
    except (RuntimeError, ValueError) as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.post("/back")
async def browser_back():
    try:
        return await browser_manager.go_back()
    except RuntimeError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.post("/forward")
async def browser_forward():
    try:
        return await browser_manager.go_forward()
    except RuntimeError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.post("/refresh")
async def browser_refresh():
    try:
        return await browser_manager.refresh()
    except RuntimeError as error:
        raise HTTPException(status_code=400, detail=str(error))

@router.post("/key")
async def browser_key(request: KeyRequest):
    try:
        return await browser_manager.press_key(request.key)

    except (RuntimeError, ValueError) as error:
        raise HTTPException(status_code=400, detail=str(error))