import fs from "fs";
import path from "path";
import ffmpeg from "fluent-ffmpeg";
import ffmpegStatic from "@ffmpeg-installer/ffmpeg";
import ffprobeStatic from "@ffprobe-installer/ffprobe";
import { randomUUID } from "crypto";
import { ensureDir, tempVideosDir } from "@/src/server/utils";
import { createRequestContext, logServer, respondError, respondJson } from "@/src/server/logger";

ffmpeg.setFfmpegPath(ffmpegStatic.path);
ffmpeg.setFfprobePath(ffprobeStatic.path);

export async function POST(req: Request) {
  const ctx = createRequestContext(req);
  logServer("INFO", "http.request", "Incoming video join request", ctx);
  try {
    const { videoUrls } = await req.json();
    if (!Array.isArray(videoUrls) || videoUrls.length === 0) {
      return respondError(ctx, "videoUrls array is required", 400);
    }

    const sessionId = randomUUID();
    const sessionDir = path.join(tempVideosDir, sessionId);
    ensureDir(sessionDir);

    const localPaths: string[] = [];
    for (let i = 0; i < videoUrls.length; i++) {
      const fetchStartedAt = Date.now();
      const response = await fetch(videoUrls[i]);
      if (!response.ok) {
        logServer("WARN", "external.response", "Failed to fetch input video", ctx, {
          upstreamUrl: videoUrls[i],
          statusCode: response.status,
          latencyMs: Date.now() - fetchStartedAt,
          index: i,
        });
        return respondError(ctx, `Failed to fetch video ${i}`, 500);
      }
      const buffer = await response.arrayBuffer();
      const localPath = path.join(sessionDir, `video_${i}.mp4`);
      fs.writeFileSync(localPath, Buffer.from(buffer));
      localPaths.push(localPath);
    }

    const outputPath = path.join(sessionDir, "final.mp4");
    if (localPaths.length === 1) {
      fs.copyFileSync(localPaths[0], outputPath);
      return respondJson(ctx, { url: `/temp_videos/${sessionId}/final.mp4` }, 200, {
        fragments: 1,
      });
    }

    let command = ffmpeg();
    localPaths.forEach((p) => {
      command = command.input(p);
    });

    let filterComplex = "";
    for (let i = 0; i < localPaths.length; i++) {
      filterComplex += `[${i}:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=24,format=yuv420p,settb=1/90000[v${i}_norm];`;
    }

    let concatInputs = "";
    for (let i = 0; i < localPaths.length; i++) {
      concatInputs += `[v${i}_norm]`;
    }
    filterComplex += `${concatInputs}concat=n=${localPaths.length}:v=1:a=0[outv]`;

    const ffmpegStartedAt = Date.now();
    await new Promise((resolve, reject) => {
      command
        .complexFilter(filterComplex, ["outv"])
        .outputOptions(["-vsync", "2", "-an"])
        .on("end", () => resolve(null))
        .on("error", (err, _, stderr) => reject(new Error(`${err.message}\n${stderr}`)))
        .save(outputPath);
    });
    logServer("INFO", "video.join.success", "Video join completed", ctx, {
      fragments: localPaths.length,
      latencyMs: Date.now() - ffmpegStartedAt,
    });

    return respondJson(ctx, { url: `/temp_videos/${sessionId}/final.mp4` }, 200, {
      fragments: localPaths.length,
    });
  } catch (error: any) {
    return respondError(ctx, error?.message || "Video join failed", 500, error);
  }
}
