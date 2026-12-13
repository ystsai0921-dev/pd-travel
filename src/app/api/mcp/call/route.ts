import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { mcpClient } from "@/lib/mcp";

const McpCallSchema = z.object({
  server: z.enum([
    "mcp-server-flight-transit",
    "mcp-server-local-poi",
    "mcp-server-culture-calendar",
    "mcp-server-social-sentiment",
    "mcp-server-language-tutor",
  ]),
  tool: z.string().min(1),
  params: z.record(z.unknown()).optional().default({}),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = McpCallSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid MCP call payload", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { server, tool, params } = parsed.data;

    switch (server) {
      case "mcp-server-flight-transit": {
        const result = await mcpClient.searchFlightDeals({
          legs: Array.isArray(params.legs)
            ? (params.legs as { from: string; to: string; date: string }[])
            : [
                { from: "TPE", to: "TYO", date: "2026-05-10" },
                { from: "TYO", to: "TPE", date: "2026-05-15" },
              ],
          passengers: typeof params.passengers === "number" ? params.passengers : 1,
          flexibleDays: typeof params.flexibleDays === "number" ? params.flexibleDays : 3,
          preferences: typeof params.preferences === "string" ? params.preferences : undefined,
        });
        return NextResponse.json({ ok: true, result });
      }
      case "mcp-server-local-poi": {
        const result = await mcpClient.searchLocalPoi({
          destination: typeof params.destination === "string" ? params.destination : "東京",
          days: typeof params.days === "number" ? params.days : 5,
        });
        return NextResponse.json({ ok: true, result });
      }
      case "mcp-server-culture-calendar": {
        const result = await mcpClient.checkCultureCalendar({
          destination: typeof params.destination === "string" ? params.destination : "東京",
          startDate: typeof params.startDate === "string" ? params.startDate : "2026-05-10",
          endDate: typeof params.endDate === "string" ? params.endDate : "2026-05-15",
        });
        return NextResponse.json({ ok: true, result });
      }
      case "mcp-server-social-sentiment": {
        const result = await mcpClient.analyzeSocialSentiment({
          destination: typeof params.destination === "string" ? params.destination : "東京",
        });
        return NextResponse.json({ ok: true, result });
      }
      case "mcp-server-language-tutor": {
        if (tool === "roleplay_turn") {
          const result = await mcpClient.sendLanguageRoleplayTurn({
            scenarioId:
              typeof params.scenarioId === "string" ? params.scenarioId : "airport-checkin",
            targetLanguage:
              typeof params.targetLanguage === "string" ? params.targetLanguage : "en",
            userMessage:
              typeof params.userMessage === "string"
                ? params.userMessage
                : "A window seat, please.",
          });
          return NextResponse.json({ ok: true, result });
        }
        const result = await mcpClient.listLanguageScenarios();
        return NextResponse.json({ ok: true, result });
      }
    }
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unexpected server error",
      },
      { status: 500 }
    );
  }
}
