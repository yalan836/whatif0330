import fs from "fs";
import os from "os";
import path from "path";

export const tempVideosDir = path.join(process.cwd(), "public", "temp_videos");
export const logsDir = path.join(os.tmpdir(), "whatif_video0317_logs");

export function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

ensureDir(tempVideosDir);
ensureDir(logsDir);

export async function fetchWithRetry(url: string, options: RequestInit = {}, retries = 3, backoff = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, options);
      return response;
    } catch (error: any) {
      if (error.name === "AbortError") {
        throw error;
      }
      if (i === retries - 1) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, backoff));
      backoff *= 2;
    }
  }
  throw new Error("Max retries reached");
}

export async function parseResponseBody(response: Response) {
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }
  const textData = await response.text();
  try {
    return JSON.parse(textData);
  } catch {
    return { message: textData };
  }
}
