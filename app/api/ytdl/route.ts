import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";
import os from "os";

const getBinaryPath = () => path.join(process.cwd(), "bin", "yt-dlp.exe");
const getFfmpegPath = () => path.join(process.cwd(), "bin");

/**
 * PHASE 2: Retrieval (GET)
 * Streams the processed asset to the client and purges the temporary storage.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const jobId = searchParams.get("jobId");
  const fileName = searchParams.get("name") || "media_asset";

  if (!jobId) return new Response("Invalid Job Identifier", { status: 400 });

  const filePath = path.join(os.tmpdir(), `ytdl_${jobId}.mp4`);

  if (!fs.existsSync(filePath)) {
    return new Response("Asset not found or already purged", { status: 404 });
  }

  const stats = fs.statSync(filePath);
  const fileStream = fs.createReadStream(filePath);

  // Create a Web-compatible ReadableStream with explicit type handling
  const stream = new ReadableStream({
    start(controller) {
      fileStream.on("data", (chunk) => {
        // Resolve type conflict: Handle both Buffer and string chunks
        if (Buffer.isBuffer(chunk)) {
          controller.enqueue(new Uint8Array(chunk));
        } else {
          const encoder = new TextEncoder();
          controller.enqueue(encoder.encode(chunk as string));
        }
      });

      fileStream.on("end", () => {
        controller.close();
        // Self-destruct sequence: delete file after streaming completes
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (e) {
          console.error("Purge Error:", e);
        }
      });

      fileStream.on("error", (err) => controller.error(err));
    },
    cancel() {
      fileStream.destroy();
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (e) {}
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "video/mp4",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}.mp4"`,
      "Content-Length": stats.size.toString(),
      "Cache-Control": "no-store",
    },
  });
}

/**
 * PHASE 1: Processing (POST)
 * Handles "formats" (Inspection) and "download" (Commit Task).
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, action, format } = body;

    if (!url) return NextResponse.json({ success: false, error: "Source URL required" }, { status: 400 });

    const ytdlp = getBinaryPath();

    // CASE: SYSTEM INSPECTION
    if (action === "formats") {
      const result = await new Promise<string>((resolve, reject) => {
        const proc = spawn(ytdlp, ["-j", url]);
        let out = "";
        proc.stdout.on("data", (d) => (out += d.toString()));
        proc.on("close", (code) => code === 0 ? resolve(out) : reject(new Error("Inspection Failed")));
      });

      const data = JSON.parse(result);
      const formats = data.formats.map((f: any) => ({
        id: f.format_id,
        ext: f.ext,
        resolution: f.resolution || (f.width ? `${f.width}x${f.height}` : "audio only"),
        fps: f.fps ? String(Math.round(f.fps)) : "1",
        filesize: f.filesize || f.filesize_approx ? 
          `${((f.filesize || f.filesize_approx) / 1024 / 1024).toFixed(2)} MiB` : "N/A",
        vcodec: f.vcodec || "none",
        acodec: f.acodec || "none",
        info: f.format_note || "",
        type: f.vcodec === "none" ? "audio" : (f.acodec === "none" ? "video" : "both")
      }));

      return NextResponse.json({ success: true, title: data.title, formats });
    }

    // CASE: COMMIT TASK (DOWNLOAD TO TEMP)
    if (action === "download") {
      const jobId = Math.random().toString(36).substring(7);
      const tempPath = path.join(os.tmpdir(), `ytdl_${jobId}.mp4`);

      await new Promise((resolve, reject) => {
        const proc = spawn(ytdlp, [
          "-f", format,
          "--merge-output-format", "mp4",
          "--ffmpeg-location", getFfmpegPath(),
          "-o", tempPath,
          "--no-playlist",
          url
        ]);
        proc.on("close", (code) => code === 0 ? resolve(true) : reject(new Error("Encoding Error")));
      });

      return NextResponse.json({ 
        success: true, 
        jobId,
        message: "Asset synchronized and ready for retrieval" 
      });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}