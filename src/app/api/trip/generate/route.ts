import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateUnifiedTripReport } from "@/lib/trip/generate-report";

const GenerateTripSchema = z.object({
  originCode: z.string().min(2).max(10).default("TPE"),
  destinationCodes: z.array(z.string().min(2).max(10)).min(1).max(4),
  startDate: z.string().min(8),
  endDate: z.string().min(8),
  passengers: z.number().int().min(1).max(9).default(4),
  companionType: z
    .enum(["solo", "couple", "family", "family_teens", "seniors"])
    .default("family_teens"),
  dietaryRestrictions: z.array(z.string()).default([]),
  transferDay: z.number().int().min(2).max(13).optional(),
  domesticTransferMode: z
    .enum(["hkd-itm", "cts-itm", "cts-kix", "shinkansen", "ferry", "auto"])
    .optional(),
  selectedFlight: z
    .object({
      airline: z.string().min(1).max(80),
      outboundFlightNo: z.string().max(20).optional(),
      outboundDepartTime: z.string().min(4).max(10),
      outboundArriveTime: z.string().min(4).max(10),
      returnFlightNo: z.string().max(20).optional(),
      returnDepartTime: z.string().min(4).max(10),
      returnArriveTime: z.string().min(4).max(10),
      totalPriceTwd: z.number().nonnegative().optional(),
      notes: z.string().max(200).optional(),
    })
    .optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = GenerateTripSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "請確認地點與日期格式正確", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const report = await generateUnifiedTripReport(parsed.data);
    return NextResponse.json({ ok: true, report });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "生成失敗" },
      { status: 500 }
    );
  }
}
