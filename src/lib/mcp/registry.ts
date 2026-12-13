import type { McpServerDescriptor, McpServerId } from "./types";

export const MCP_SERVER_REGISTRY: Record<McpServerId, McpServerDescriptor> = {
  "mcp-server-flight-transit": {
    id: "mcp-server-flight-transit",
    displayName: "Flight & Transit Deal Engine",
    description: "航空比價、多點組合 (A-B-C-A)、彈性日期搜尋與地面交通攻略",
    endpointUrl:
      process.env.MCP_SERVER_FLIGHT_TRANSIT_URL ?? "http://localhost:4001/mcp",
    defaultPort: 4001,
    status: "mock-ready",
    tools: ["search_deals", "analyze_price_trend"],
  },
  "mcp-server-local-poi": {
    id: "mcp-server-local-poi",
    displayName: "Local POI & Dining",
    description: "景點營業時間、即時人流預估、在地人比例與飲食禁忌過濾",
    endpointUrl:
      process.env.MCP_SERVER_LOCAL_POI_URL ?? "http://localhost:4002/mcp",
    defaultPort: 4002,
    status: "mock-ready",
    tools: ["search_poi_and_food"],
  },
  "mcp-server-culture-calendar": {
    id: "mcp-server-culture-calendar",
    displayName: "Culture & Crowd Calendar",
    description: "全球國定假日、地方祭典交叉比對、人潮預警與文化禁忌提醒",
    endpointUrl:
      process.env.MCP_SERVER_CULTURE_CALENDAR_URL ?? "http://localhost:4003/mcp",
    defaultPort: 4003,
    status: "mock-ready",
    tools: ["check_festivals_and_crowds"],
  },
  "mcp-server-social-sentiment": {
    id: "mcp-server-social-sentiment",
    displayName: "KOL & Pitfall Radar",
    description: "社群情感分析：KOL 真心推薦與「誠實豆沙包」高頻率負評避坑",
    endpointUrl:
      process.env.MCP_SERVER_SOCIAL_SENTIMENT_URL ?? "http://localhost:4004/mcp",
    defaultPort: 4004,
    status: "mock-ready",
    tools: ["analyze_social_sentiment"],
  },
  "mcp-server-language-tutor": {
    id: "mcp-server-language-tutor",
    displayName: "Situational Language Tutor",
    description: "旅遊英語（預設）+ 目的地當地語言動態解鎖，實戰情境口說對話",
    endpointUrl:
      process.env.MCP_SERVER_LANGUAGE_TUTOR_URL ?? "http://localhost:4005/mcp",
    defaultPort: 4005,
    status: "mock-ready",
    tools: ["list_scenarios", "roleplay_turn"],
  },
};

export function listMcpServers(): McpServerDescriptor[] {
  return Object.values(MCP_SERVER_REGISTRY);
}
