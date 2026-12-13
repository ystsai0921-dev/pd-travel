import { NextRequest } from "next/server";

const ALLOWED_LANGS = new Set(["en", "ja", "ko", "th", "fr"]);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lang = (searchParams.get("lang") || "en").toLowerCase();
  const text = (searchParams.get("text") || "").trim();

  if (!ALLOWED_LANGS.has(lang) || !text || text.length > 300) {
    return new Response(JSON.stringify({ ok: false, error: "Invalid TTS parameters" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const ttsUrl = new URL("https://translate.googleapis.com/translate_tts");
    ttsUrl.searchParams.set("ie", "UTF-8");
    ttsUrl.searchParams.set("client", "gtx");
    ttsUrl.searchParams.set("tl", lang);
    ttsUrl.searchParams.set("q", text);

    const upstream = await fetch(ttsUrl.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!upstream.ok) {
      return new Response("TTS upstream unavailable", { status: 502 });
    }

    const audioBuffer = await upstream.arrayBuffer();
    if (audioBuffer.byteLength === 0) {
      return new Response("Empty TTS audio", { status: 502 });
    }

    return new Response(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new Response("TTS request failed", { status: 502 });
  }
}
