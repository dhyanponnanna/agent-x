import asyncio
import sys

if sys.platform == "win32":
    asyncio.set_event_loop_policy(
        asyncio.WindowsProactorEventLoopPolicy()
    )


from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.tasks import router as tasks_router
from app.api.browser import router as browser_router

app = FastAPI(
    title="AgentX API",
    description="AI-powered autonomous browser agent",
    version="1.0.0"
)

# Allow React frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tasks_router)
app.include_router(browser_router)


@app.get("/")
async def root():
    return {
        "message": "Welcome to AgentX API",
        "status": "online"
    }

import asyncio
import sys

@app.get("/api/debug/event-loop")
async def debug_event_loop():
    loop = asyncio.get_running_loop()

    return {
        "platform": sys.platform,
        "loop_type": type(loop).__name__,
        "policy_type": type(
            asyncio.get_event_loop_policy()
        ).__name__
    }

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "AgentX Backend"
    }
