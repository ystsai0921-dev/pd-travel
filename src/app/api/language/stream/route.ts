import { NextRequest } from "next/server";
import { z } from "zod";
import { mcpClient } from "@/lib/mcp";

const StreamTurnSchema = z.object({
  scenarioId: z.string().min(1),
  targetLanguage: z.string().min(2).max(5).default("en"),
  userMessage: z.string().min(1).max(500),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = StreamTurnSchema.safeParse(body);

  if (!parsed.success) {
    return new Response(
      JSON.stringify({ ok: false, error: "請輸入對話內容再送出" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const mcpRes = await mcpClient.sendLanguageRoleplayTurn(parsed.data);
  const { aiReply, romanization, translationZh, feedback } = mcpRes.data;

  // Stream AI reply token-by-token over Server-Sent Events (SSE)
  const encoder = new TextEncoder();
  const chunks = Array.from(aiReply);

  const stream = new ReadableStream({
    async start(controller) {
      for (let i = 0; i < chunks.length; i += 2) {
        const token = chunks.slice(i, i + 2).join("");
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "token", token })}\n\n`)
        );
        await new Promise((r) => setTimeout(r, 18));
      }

      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({
            type: "done",
            romanization,
            translationZh,
            feedback,
            retrievedAt: mcpRes.retrievedAt,
            mode: mcpRes.mode,
          })}\n\n`
        )
      );
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
