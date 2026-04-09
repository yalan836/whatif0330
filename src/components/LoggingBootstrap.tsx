"use client";

import { useEffect } from "react";
import { createId, redactSensitive } from "@/src/shared/logging";
import { Logger } from "@/src/utils/logger";

function getUrl(input: RequestInfo | URL) {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.toString();
  if ("url" in input) return input.url;
  return String(input);
}

export function LoggingBootstrap() {
  useEffect(() => {
    const nativeFetch = window.fetch.bind(window);
    (window as any).__NATIVE_FETCH__ = nativeFetch;

    const patchedFetch: typeof window.fetch = async (input, init) => {
      const url = getUrl(input);
      const shouldSkip = url.includes("/api/logs/interaction") || url.includes("/api/logs/test");
      const method = (init?.method || (input instanceof Request ? input.method : "GET")).toUpperCase();
      const traceId = createId();
      const requestId = createId();
      const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
      headers.set("x-trace-id", traceId);
      headers.set("x-request-id", requestId);
      const sessionId = typeof window !== "undefined" ? window.localStorage.getItem("whatif_session_id") : null;
      if (sessionId) {
        headers.set("x-session-id", sessionId);
      }
      const userId = typeof window !== "undefined" ? window.localStorage.getItem("whatif_user_id") : null;
      if (userId) {
        headers.set("x-user-id", userId);
      }

      const startedAt = Date.now();
      if (!shouldSkip) {
        Logger.breadcrumb("http.request", `${method} ${url}`, {
          method,
          url,
        });
      }

      try {
        const response = await nativeFetch(input, { ...(init || {}), headers });
        const latencyMs = Date.now() - startedAt;
        if (!shouldSkip) {
          const details = {
            method,
            url,
            statusCode: response.status,
            latencyMs,
          };
          if (response.ok) {
            void Logger.info("http.client.response", "Client request completed", details, traceId, requestId);
          } else {
            void Logger.warn("http.client.response", "Client request failed", details, traceId, requestId);
          }
        }
        return response;
      } catch (error) {
        if (!shouldSkip) {
          void Logger.error(
            "http.client.exception",
            "Client request exception",
            redactSensitive({
              method,
              url,
              latencyMs: Date.now() - startedAt,
              error: error instanceof Error ? { message: error.message, stack: error.stack } : String(error),
            }),
            traceId,
            requestId
          );
        }
        throw error;
      }
    };

    window.fetch = patchedFetch;

    const onError = (event: ErrorEvent) => {
      void Logger.error("frontend.unhandled_error", "Unhandled JavaScript error", {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        stack: event.error?.stack,
      });
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      void Logger.error("frontend.unhandled_rejection", "Unhandled Promise rejection", {
        reason: typeof event.reason === "string" ? event.reason : JSON.stringify(redactSensitive(event.reason)),
      });
    };

    const onResourceError = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (!("tagName" in target)) return;
      const element = target as HTMLImageElement | HTMLLinkElement | HTMLScriptElement;
      const src = (element as any).src || (element as any).href;
      if (!src) return;
      void Logger.warn("frontend.resource_error", "Static resource load failed", {
        tagName: element.tagName,
        url: src,
      });
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const label = target.innerText?.trim()?.slice(0, 80) || target.getAttribute("aria-label") || target.tagName;
      Logger.breadcrumb("ui.click", label, {
        tagName: target.tagName,
      });
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);
    window.addEventListener("error", onResourceError, true);
    window.addEventListener("click", onClick, true);

    void Logger.info("frontend.bootstrap", "Logging bootstrap initialized", {
      appVersion: "next-migration-1",
      route: window.location.pathname,
    });

    return () => {
      window.fetch = nativeFetch;
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
      window.removeEventListener("error", onResourceError, true);
      window.removeEventListener("click", onClick, true);
    };
  }, []);

  return null;
}
