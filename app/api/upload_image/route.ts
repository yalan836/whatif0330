import { createRequestContext, logServer, respondError, respondJson } from "@/src/server/logger";

export async function POST(req: Request) {
  const ctx = createRequestContext(req);
  logServer("INFO", "http.request", "Incoming image upload request", ctx);
  try {
    const { image } = await req.json();
    if (!image) {
      return respondError(ctx, "No image provided", 400);
    }

    const base64Data = String(image).replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");
    let url = "";

    try {
      const formData = new FormData();
      formData.append("file", new File([buffer], "image.png", { type: "image/png" }));
      const upstreamStartedAt = Date.now();
      const uploadRes = await fetch("https://tmpfiles.org/api/v1/upload", {
        method: "POST",
        headers: {
          "User-Agent": "Mozilla/5.0",
        },
        body: formData as any,
      });
      if (!uploadRes.ok) {
        throw new Error(await uploadRes.text());
      }
      logServer("INFO", "external.response", "tmpfiles upload success", ctx, {
        upstreamUrl: "https://tmpfiles.org/api/v1/upload",
        statusCode: uploadRes.status,
        latencyMs: Date.now() - upstreamStartedAt,
      });
      const data = (await uploadRes.json()) as any;
      url = data.data.url.replace("tmpfiles.org/", "tmpfiles.org/dl/");
    } catch {
      const formData = new FormData();
      formData.append("reqtype", "fileupload");
      formData.append("fileToUpload", new File([buffer], "image.png", { type: "image/png" }));
      const fallbackStartedAt = Date.now();
      const uploadRes = await fetch("https://catbox.moe/user/api.php", {
        method: "POST",
        headers: {
          "User-Agent": "Mozilla/5.0",
        },
        body: formData as any,
      });
      if (!uploadRes.ok) {
        const rawText = await uploadRes.text();
        logServer("WARN", "external.response", "catbox upload failed", ctx, {
          upstreamUrl: "https://catbox.moe/user/api.php",
          statusCode: uploadRes.status,
          latencyMs: Date.now() - fallbackStartedAt,
          responseData: rawText.slice(0, 400),
        });
        return respondError(ctx, rawText, 500);
      }
      logServer("INFO", "external.response", "catbox upload success", ctx, {
        upstreamUrl: "https://catbox.moe/user/api.php",
        statusCode: uploadRes.status,
        latencyMs: Date.now() - fallbackStartedAt,
      });
      url = await uploadRes.text();
    }

    return respondJson(ctx, { url: url.trim() });
  } catch (error: any) {
    return respondError(ctx, error?.message || "Upload failed", 500, error);
  }
}
