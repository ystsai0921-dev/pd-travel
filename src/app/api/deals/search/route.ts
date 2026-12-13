import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { mcpClient } from "@/lib/mcp";

const SearchDealsSchema = z.object({
  legs: z
    .array(
      z.object({
        from: z.string().min(2).max(10),
        to: z.string().min(2).max(10),
        date: z.string().min(8),
      })
    )
    .min(1)
    .max(6),
  passengers: z.number().int().min(1).max(9).default(1),
  flexibleDays: z.number().int().min(0).max(7).default(3),
  preferences: z.string().max(300).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = SearchDealsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "請確認出發地、目的地與日期格式正確", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const result = await mcpClient.searchFlightDeals(parsed.data);
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "查詢失敗" },
      { status: 500 }
    );
  }
}
