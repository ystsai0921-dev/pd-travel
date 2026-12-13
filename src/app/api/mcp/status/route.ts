import { NextResponse } from "next/server";
import { mcpClient } from "@/lib/mcp";

export async function GET() {
  return NextResponse.json({
    ok: true,
    runtime: "web-fullstack-nextjs",
    mode: mcpClient.getMode(),
    checkedAt: new Date().toISOString(),
    servers: mcpClient.listServers(),
  });
}
