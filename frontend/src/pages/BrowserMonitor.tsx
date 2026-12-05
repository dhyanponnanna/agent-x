
import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";

import {
  Globe,
  Play,
  Square,
  RefreshCw,
  Camera,
  ExternalLink,
  Monitor,
  CircleDot,
  AlertCircle,
  Loader2,
  Maximize2,
  X,
  ArrowLeft,
  ArrowRight,
  MousePointer2,
  ArrowDown,
  ArrowUp,
  Send,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const VIEWPORT_WIDTH = 1440;
const VIEWPORT_HEIGHT = 900;

interface BrowserInfo {
  url: string;
  title: string;
}

interface NavigationResult extends BrowserInfo {
  status: string;
  http_status: number | null;
}

type StreamStatus = "disconnected" | "connecting" | "connected";

export default function BrowserMonitor() {
  // Browser state
  const [url, setUrl] = useState("https://www.wikipedia.org");
  const [browserRunning, setBrowserRunning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [interactionLoading, setInteractionLoading] = useState(false);

  // Page information
  const [pageInfo, setPageInfo] = useState<BrowserInfo | null>(null);
  const [httpStatus, setHttpStatus] = useState<number | null>(null);

  // Screenshot state
  const [screenshotPath, setScreenshotPath] = useState("");
  const [screenshotVersion, setScreenshotVersion] = useState(0);
  const [showFullScreenshot, setShowFullScreenshot] = useState(false);

  // Live browser state
  const [liveScreenshot, setLiveScreenshot] = useState("");
  const [streamStatus, setStreamStatus] =
    useState<StreamStatus>("disconnected");

  // Interaction state
  const [typedText, setTypedText] = useState("");

  // General state
  const [error, setError] = useState("");
  const [activity, setActivity] = useState<string[]>([]);

  // References
  const previousImageUrl = useRef("");
  const liveImageRef = useRef<HTMLImageElement>(null);

  // Activity logger
  const addActivity = (message: string) => {
    setActivity((previous) => [
      `${new Date().toLocaleTimeString()} — ${message}`,
      ...previous,
    ]);
  };

  // API request helper
  const request = async (path: string, options?: RequestInit) => {
    const response = await fetch(`${API_URL}${path}`, options);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Request failed");
    }

    return data;
  };

  // POST JSON helper
  const postJSON = async (path: string, body?: object) => {
    return request(path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body ?? {}),
    });
  };

  // Restore an existing browser session after frontend reload
  useEffect(() => {
    let cancelled = false;

    const syncBrowserState = async () => {
      try {
        const result: BrowserInfo = await request("/api/browser/info");

        if (cancelled) return;

        setBrowserRunning(true);
        setPageInfo(result);
        setUrl(result.url);

        addActivity("Existing browser session restored");
      } catch {
        if (!cancelled) {
          setBrowserRunning(false);
        }
      }
    };

    syncBrowserState();

    return () => {
      cancelled = true;
    };
  }, []);

  // Start browser
  const startBrowser = async () => {
    setLoading(true);
    setError("");

    try {
      await request("/api/browser/start", {
        method: "POST",
      });

      setBrowserRunning(true);
      addActivity("Browser session started");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Browser startup failed"
      );
    } finally {
      setLoading(false);
    }
  };

  // Navigate to website
  const navigateBrowser = async () => {
    if (!url.trim()) {
      setError("Please enter a website URL.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result: NavigationResult = await postJSON(
        "/api/browser/navigate",
        { url: url.trim() }
      );

      setBrowserRunning(true);
      setPageInfo({
        url: result.url,
        title: result.title,
      });

      setHttpStatus(result.http_status);
      setUrl(result.url);

      addActivity(`Navigated to ${result.url}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Navigation failed"
      );

      addActivity("Navigation failed");
    } finally {
      setLoading(false);
    }
  };

  // Get browser information
  const getBrowserInfo = async () => {
    setLoading(true);
    setError("");

    try {
      const result: BrowserInfo = await request("/api/browser/info");

      setBrowserRunning(true);
      setPageInfo(result);
      setUrl(result.url);

      addActivity("Browser information refreshed");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to get browser info"
      );
    } finally {
      setLoading(false);
    }
  };

  // Capture screenshot
  const captureScreenshot = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await request("/api/browser/screenshot", {
        method: "POST",
      });

      setScreenshotPath(result.path);
      setScreenshotVersion(Date.now());

      addActivity("Screenshot captured");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Screenshot failed"
      );
    } finally {
      setLoading(false);
    }
  };

  // Close browser
  const closeBrowser = async () => {
    setLoading(true);
    setError("");

    try {
      await request("/api/browser/close", {
        method: "POST",
      });

      setBrowserRunning(false);
      setPageInfo(null);
      setHttpStatus(null);
      setScreenshotPath("");
      setScreenshotVersion(0);
      setLiveScreenshot("");
      setStreamStatus("disconnected");

      addActivity("Browser session closed");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Browser close failed"
      );
    } finally {
      setLoading(false);
    }
  };

  // Back, forward and refresh
  const browserAction = async (
    endpoint: "back" | "forward" | "refresh"
  ) => {
    setInteractionLoading(true);
    setError("");

    try {
      const result = await request(`/api/browser/${endpoint}`, {
        method: "POST",
      });

      if (result.url) {
        setUrl(result.url);

        setPageInfo({
          url: result.url,
          title: result.title,
        });
      }

      if (result.http_status !== undefined) {
        setHttpStatus(result.http_status);
      }

      addActivity(
        endpoint === "back"
          ? "Navigated backward"
          : endpoint === "forward"
          ? "Navigated forward"
          : "Browser refreshed"
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Browser action failed"
      );
    } finally {
      setInteractionLoading(false);
    }
  };

  // Click directly on the live browser viewport
  const handleBrowserClick = async (
    event: MouseEvent<HTMLImageElement>
  ) => {
    const image = liveImageRef.current;

    if (!image || interactionLoading) return;

    const rect = image.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    // Convert displayed image coordinates to browser coordinates.
    const x =
      ((event.clientX - rect.left) / rect.width) * VIEWPORT_WIDTH;

    const y =
      ((event.clientY - rect.top) / rect.height) * VIEWPORT_HEIGHT;

    if (
      x < 0 ||
      y < 0 ||
      x >= VIEWPORT_WIDTH ||
      y >= VIEWPORT_HEIGHT
    ) {
      return;
    }

    setInteractionLoading(true);
    setError("");

    try {
      await postJSON("/api/browser/click", {
        x: Math.round(x),
        y: Math.round(y),
      });

      addActivity(
        `Browser clicked at (${Math.round(x)}, ${Math.round(y)})`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Click failed");
    } finally {
      setInteractionLoading(false);
    }
  };

  // Type text into focused browser element
  const sendText = async () => {
    if (!typedText.trim()) return;

    setInteractionLoading(true);
    setError("");

    try {
      await postJSON("/api/browser/type", {
        text: typedText,
      });

      addActivity(`Typed ${typedText.length} characters`);
      setTypedText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Typing failed");
    } finally {
      setInteractionLoading(false);
    }
  };

  // Press keyboard key
  const pressBrowserKey = async (key: string) => {
    setInteractionLoading(true);
    setError("");

    try {
      await postJSON("/api/browser/key", { key });

      addActivity(`Pressed ${key}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Keyboard action failed"
      );
    } finally {
      setInteractionLoading(false);
    }
  };

  // Scroll browser
  const scrollBrowser = async (direction: "up" | "down") => {
    setInteractionLoading(true);
    setError("");

    try {
      await postJSON("/api/browser/scroll", {
        delta_x: 0,
        delta_y: direction === "down" ? 500 : -500,
      });

      addActivity(`Scrolled ${direction}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scroll failed");
    } finally {
      setInteractionLoading(false);
    }
  };

  // Live browser WebSocket
  useEffect(() => {
    if (!browserRunning) {
      setStreamStatus("disconnected");
      setLiveScreenshot("");
      return;
    }

    setStreamStatus("connecting");

    const socket = new WebSocket(
      "ws://127.0.0.1:8000/api/browser/stream"
    );

    socket.binaryType = "blob";

    socket.onopen = () => {
      setStreamStatus("connected");
    };

    socket.onmessage = (event) => {
      if (!(event.data instanceof Blob)) return;

      const imageUrl = URL.createObjectURL(event.data);

      if (previousImageUrl.current) {
        URL.revokeObjectURL(previousImageUrl.current);
      }

      previousImageUrl.current = imageUrl;
      setLiveScreenshot(imageUrl);
    };

    socket.onerror = () => {
      setStreamStatus("disconnected");
    };

    socket.onclose = () => {
      setStreamStatus("disconnected");
    };

    return () => {
      socket.close();

      if (previousImageUrl.current) {
        URL.revokeObjectURL(previousImageUrl.current);
        previousImageUrl.current = "";
      }
    };
  }, [browserRunning]);

  // Status color
  const statusColor = browserRunning
    ? "text-emerald-400"
    : "text-zinc-500";

  return (
    <div className="space-y-6 text-zinc-100">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <Monitor size={16} />
            AgentX / Browser Monitor
          </div>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            Browser Monitor
          </h1>

          <p className="mt-1 text-sm text-zinc-400">
            Control and monitor your autonomous browser session.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2">
          <CircleDot size={13} className={statusColor} />

          <span className="text-sm">
            {browserRunning ? "Browser connected" : "Browser offline"}
          </span>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <span>{error}</span>

          <button
            onClick={() => setError("")}
            className="ml-auto text-red-300 hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Browser controls */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-medium">Browser controls</h2>

            <p className="mt-1 text-xs text-zinc-500">
              Manage your Playwright browser session
            </p>
          </div>

          <Globe size={20} className="text-blue-400" />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={startBrowser}
            disabled={loading || browserRunning}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play size={16} />
            Start browser
          </button>

          <button
            onClick={closeBrowser}
            disabled={loading || !browserRunning}
            className="flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 text-sm hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Square size={15} />
            Close browser
          </button>

          <button
            onClick={getBrowserInfo}
            disabled={loading || !browserRunning}
            className="flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 text-sm hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RefreshCw size={15} />
            Refresh info
          </button>
        </div>
      </section>

      {/* Website navigation */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <h2 className="font-medium">Website navigation</h2>

        <p className="mt-1 text-xs text-zinc-500">
          Enter a website URL for the browser agent to visit.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-lg border border-zinc-700 bg-zinc-950 px-4">
            <Globe size={17} className="shrink-0 text-zinc-500" />

            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") navigateBrowser();
              }}
              placeholder="https://example.com"
              className="w-full bg-transparent py-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-600"
            />
          </div>

          <button
            onClick={navigateBrowser}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <ExternalLink size={16} />
            )}

            Navigate
          </button>
        </div>
      </section>

      {/* Live browser */}
      <section className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">

        {/* Live browser heading */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 px-5 py-4">
          <div>
            <h2 className="font-medium">Live browser</h2>

            <p className="mt-1 text-xs text-zinc-500">
              Interactive Playwright browser viewport
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                streamStatus === "connected"
                  ? "bg-emerald-400"
                  : streamStatus === "connecting"
                  ? "bg-amber-400"
                  : "bg-zinc-500"
              }`}
            />

            <span className="text-zinc-400">
              {streamStatus === "connected"
                ? "Live"
                : streamStatus === "connecting"
                ? "Connecting"
                : "Disconnected"}
            </span>
          </div>
        </div>

        {/* Browser toolbar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-800 bg-zinc-950 px-4 py-3">

          <button
            onClick={() => browserAction("back")}
            disabled={!browserRunning || interactionLoading}
            title="Go back"
            className="rounded-lg border border-zinc-700 p-2 hover:bg-zinc-800 disabled:opacity-40"
          >
            <ArrowLeft size={17} />
          </button>

          <button
            onClick={() => browserAction("forward")}
            disabled={!browserRunning || interactionLoading}
            title="Go forward"
            className="rounded-lg border border-zinc-700 p-2 hover:bg-zinc-800 disabled:opacity-40"
          >
            <ArrowRight size={17} />
          </button>

          <button
            onClick={() => browserAction("refresh")}
            disabled={!browserRunning || interactionLoading}
            title="Refresh page"
            className="rounded-lg border border-zinc-700 p-2 hover:bg-zinc-800 disabled:opacity-40"
          >
            <RefreshCw size={17} />
          </button>

          <div className="min-w-0 flex-1 truncate rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-400">
            {pageInfo?.url || url || "No page loaded"}
          </div>

          <span className="text-xs text-zinc-500">
            {VIEWPORT_WIDTH} × {VIEWPORT_HEIGHT}
          </span>
        </div>

        {/* Live viewport */}
        <div className="flex min-h-[420px] items-center justify-center bg-black p-3">
          {liveScreenshot ? (
            <img
              ref={liveImageRef}
              src={liveScreenshot}
              alt="Live Chromium browser"
              onClick={handleBrowserClick}
              draggable={false}
              className="block max-h-[650px] max-w-full cursor-crosshair object-contain"
              title="Click to interact with the browser"
            />
          ) : (
            <div className="text-center">
              <Monitor className="mx-auto h-10 w-10 text-zinc-700" />

              <p className="mt-4 text-sm text-zinc-400">
                {streamStatus === "connecting"
                  ? "Connecting to browser..."
                  : "Start the browser to view the live session"}
              </p>
            </div>
          )}
        </div>

        {/* Interaction controls */}
        <div className="space-y-4 border-t border-zinc-800 bg-zinc-950 p-4">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <MousePointer2 size={15} />
              Click directly on the live browser to interact
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => scrollBrowser("up")}
                disabled={!browserRunning || interactionLoading}
                className="flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs hover:bg-zinc-800 disabled:opacity-40"
              >
                <ArrowUp size={15} />
                Scroll up
              </button>

              <button
                onClick={() => scrollBrowser("down")}
                disabled={!browserRunning || interactionLoading}
                className="flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs hover:bg-zinc-800 disabled:opacity-40"
              >
                <ArrowDown size={15} />
                Scroll down
              </button>
            </div>
          </div>

          {/* Text input */}
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendText();
              }}
              placeholder="Click a field in the browser, then type here..."
              disabled={!browserRunning || interactionLoading}
              className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm outline-none placeholder:text-zinc-600 focus:border-blue-500 disabled:opacity-40"
            />

            <button
              onClick={sendText}
              disabled={
                !browserRunning ||
                interactionLoading ||
                !typedText.trim()
              }
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium hover:bg-blue-500 disabled:opacity-40"
            >
              {interactionLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}

              Type text
            </button>
          </div>

          {/* Keyboard buttons */}
          <div className="flex flex-wrap gap-2">
            {[
              "Enter",
              "Tab",
              "Escape",
              "Backspace",
              "ArrowUp",
              "ArrowDown",
            ].map((key) => (
              <button
                key={key}
                onClick={() => pressBrowserKey(key)}
                disabled={!browserRunning || interactionLoading}
                className="rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
              >
                {key}
              </button>
            ))}
          </div>

          <p className="text-xs text-zinc-500">
            Text is inserted into the currently focused browser element.
            Click a website input first. Avoid entering passwords or
            sensitive information in this development interface.
          </p>
        </div>
      </section>

      {/* Browser information and screenshot */}
      <div className="grid gap-4 md:grid-cols-2">

        {/* Page information */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-medium">Current page</h2>
            <Globe size={18} className="text-blue-400" />
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <p className="text-xs text-zinc-500">Page title</p>

              <p className="mt-1 break-words text-sm">
                {pageInfo?.title || "No page loaded"}
              </p>
            </div>

            <div>
              <p className="text-xs text-zinc-500">Current URL</p>

              <p className="mt-1 break-all text-sm text-blue-400">
                {pageInfo?.url || "—"}
              </p>
            </div>

            <div>
              <p className="text-xs text-zinc-500">HTTP status</p>

              <p className="mt-1 text-sm">
                {httpStatus ?? "Not available"}
              </p>
            </div>
          </div>
        </section>

        {/* Screenshot preview */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-medium">Screenshot</h2>

            <button
              onClick={() => setShowFullScreenshot(true)}
              disabled={!screenshotVersion}
              className="rounded-md p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-40"
              title="View full screenshot"
            >
              <Maximize2 size={18} />
            </button>
          </div>

          <div className="mt-5 flex min-h-64 items-center justify-center overflow-hidden rounded-lg border border-zinc-700 bg-black p-2">
            {screenshotVersion ? (
              <img
                src={`${API_URL}/api/browser/screenshot/image?v=${screenshotVersion}`}
                alt="Latest browser screenshot"
                className="block max-h-[480px] w-full object-contain"
              />
            ) : (
              <div className="flex h-64 flex-col items-center justify-center text-zinc-500">
                <Camera size={28} />

                <p className="mt-3 text-sm">
                  No screenshot captured
                </p>
              </div>
            )}
          </div>

          <button
            onClick={captureScreenshot}
            disabled={loading || !browserRunning}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 text-sm hover:bg-zinc-800 disabled:opacity-40"
          >
            <Camera size={16} />
            Capture screenshot
          </button>

          {screenshotPath && (
            <p className="mt-2 truncate text-xs text-zinc-500">
              {screenshotPath}
            </p>
          )}
        </section>
      </div>

      {/* Full-screen screenshot */}
      {showFullScreenshot && screenshotVersion > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6">
          <button
            onClick={() => setShowFullScreenshot(false)}
            className="absolute right-6 top-6 rounded-lg bg-zinc-800 p-2 text-white hover:bg-zinc-700"
          >
            <X size={22} />
          </button>

          <img
            src={`${API_URL}/api/browser/screenshot/image?v=${screenshotVersion}`}
            alt="Full browser screenshot"
            className="max-h-[90vh] max-w-[95vw] object-contain"
          />
        </div>
      )}

      {/* Activity log */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Browser activity</h2>

          <span className="text-xs text-zinc-500">
            {activity.length} events
          </span>
        </div>

        <div className="mt-4 max-h-64 space-y-3 overflow-y-auto">
          {activity.length === 0 ? (
            <p className="py-6 text-center text-sm text-zinc-500">
              Browser activity will appear here.
            </p>
          ) : (
            activity.map((item, index) => (
              <div
                key={`${item}-${index}`}
                className="flex items-start gap-3 border-b border-zinc-800 pb-3 text-sm"
              >
                <CircleDot
                  size={13}
                  className="mt-1 shrink-0 text-blue-400"
                />

                <span className="text-zinc-300">{item}</span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
