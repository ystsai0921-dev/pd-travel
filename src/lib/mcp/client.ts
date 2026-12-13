import { MCP_SERVER_REGISTRY, listMcpServers } from "./registry";
import type {
  CultureCalendarResult,
  CultureCheckParams,
  FlightDealAnalysis,
  FlightSearchParams,
  LanguageScenario,
  McpRuntimeMode,
  McpServerDescriptor,
  McpServerId,
  McpToolResponse,
  PoiSearchParams,
  PoiSearchResult,
  RoleplayTurnParams,
  RoleplayTurnResponse,
  SentimentSearchParams,
  SocialSentimentResult,
} from "./types";
import { mockSearchDeals, type ExtendedFlightDealAnalysis } from "./mocks/flightTransit";
import { isAmadeusConfigured, searchAmadeusLiveDeals } from "./live/amadeus";
import { mockSearchPoi, type ExtendedPoiSearchResult } from "./mocks/localPoi";
import { mockCheckCulture } from "./mocks/cultureCalendar";
import { mockAnalyzeSentiment } from "./mocks/socialSentiment";
import {
  mockListScenarios,
  mockRoleplayTurn,
  type RichLanguageScenario,
} from "./mocks/languageTutor";

/**
 * Unified MCP Host / Client Layer
 *
 * - Runs entirely on the web server (Next.js Route Handlers / Server Components),
 *   so end users never need to install any local CLI or runtime.
 * - Defaults to `mock` mode with realistic structured data & provenance timestamps.
 * - When `MCP_MODE=live`, dispatches standard JSON-RPC 2.0 `tools/call` requests
 *   to the configured remote MCP Server HTTP/Streamable-HTTP endpoint, and falls
 *   back gracefully to mock data if the remote endpoint is unavailable.
 */
export class UnifiedMcpClient {
  private readonly mode: McpRuntimeMode;

  constructor(mode?: McpRuntimeMode) {
    const envMode = process.env.MCP_MODE === "live" ? "live" : "mock";
    this.mode = mode ?? envMode;
  }

  getMode(): McpRuntimeMode {
    return this.mode;
  }

  listServers(): McpServerDescriptor[] {
    return listMcpServers().map((server) => ({
      ...server,
      status: this.mode === "live" ? "connected" : "mock-ready",
    }));
  }

  async callTool<TParams, TResult>(
    serverId: McpServerId,
    toolName: string,
    params: TParams,
    mockResolver: () => McpToolResponse<TResult>
  ): Promise<McpToolResponse<TResult>> {
    if (this.mode === "live") {
      const server = MCP_SERVER_REGISTRY[serverId];
      try {
        const res = await fetch(server.endpointUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: `${serverId}-${Date.now()}`,
            method: "tools/call",
            params: { name: toolName, arguments: params },
          }),
          signal: AbortSignal.timeout(8000),
        });

        if (res.ok) {
          const payload = (await res.json()) as {
            result?: McpToolResponse<TResult>;
          };
          if (payload.result) {
            return {
              ...payload.result,
              mode: "live",
              retrievedAt: payload.result.retrievedAt ?? new Date().toISOString(),
            };
          }
        }
      } catch {
        // Fallback to mock response so UI stays responsive during development
      }
    }

    return mockResolver();
  }

  // Typed convenience methods for each of the 5 MCP Servers
  async searchFlightDeals(
    params: FlightSearchParams
  ): Promise<McpToolResponse<ExtendedFlightDealAnalysis>> {
    // 若已設定 Amadeus API Key，優先直接查詢真實即時航班票價
    if (isAmadeusConfigured()) {
      try {
        return await searchAmadeusLiveDeals(params);
      } catch {
        // 即時 API 逾時或無班次時自動降級為模擬試算 + 四大比價網精準直連
      }
    }

    return this.callTool(
      "mcp-server-flight-transit",
      "search_deals",
      params,
      () => mockSearchDeals(params)
    );
  }

  searchLocalPoi(
    params: PoiSearchParams
  ): Promise<McpToolResponse<ExtendedPoiSearchResult>> {
    return this.callTool(
      "mcp-server-local-poi",
      "search_poi_and_food",
      params,
      () => mockSearchPoi(params)
    );
  }

  checkCultureCalendar(
    params: CultureCheckParams
  ): Promise<McpToolResponse<CultureCalendarResult>> {
    return this.callTool(
      "mcp-server-culture-calendar",
      "check_festivals_and_crowds",
      params,
      () => mockCheckCulture(params)
    );
  }

  analyzeSocialSentiment(
    params: SentimentSearchParams
  ): Promise<McpToolResponse<SocialSentimentResult>> {
    return this.callTool(
      "mcp-server-social-sentiment",
      "analyze_social_sentiment",
      params,
      () => mockAnalyzeSentiment(params)
    );
  }

  listLanguageScenarios(): Promise<McpToolResponse<RichLanguageScenario[]>> {
    return this.callTool(
      "mcp-server-language-tutor",
      "list_scenarios",
      {},
      () => mockListScenarios()
    );
  }

  sendLanguageRoleplayTurn(
    params: RoleplayTurnParams
  ): Promise<McpToolResponse<RoleplayTurnResponse>> {
    return this.callTool(
      "mcp-server-language-tutor",
      "roleplay_turn",
      params,
      () => mockRoleplayTurn(params)
    );
  }
}

export const mcpClient = new UnifiedMcpClient();
