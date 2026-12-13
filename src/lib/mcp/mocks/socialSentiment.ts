import type {
  McpToolResponse,
  SentimentSearchParams,
  SocialSentimentResult,
} from "../types";

function ytSearch(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

function googleSearch(query: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

export function mockAnalyzeSentiment(
  params: SentimentSearchParams
): McpToolResponse<SocialSentimentResult> {
  const dest = params.destination || "東京";

  return {
    server: "mcp-server-social-sentiment",
    tool: "analyze_social_sentiment",
    mode: "mock",
    retrievedAt: new Date().toISOString(),
    sources: [
      {
        title: `YouTube ${dest} 旅遊實測檢索`,
        url: ytSearch(`${dest} 自由行 美食 推薦 2026`),
        provider: "YouTube Search",
      },
      {
        title: `PTT / Dcard ${dest} 避雷討論檢索`,
        url: googleSearch(`(site:ptt.cc OR site:dcard.tw) ${dest} 旅遊 避雷 負評`),
        provider: "PTT / Dcard",
      },
    ],
    data: {
      destination: dest,
      kolPicks: [
        {
          title: `${dest} 不排隊私房早午餐與在地老店實測`,
          creator: "YouTube 旅人實測彙整",
          platform: "YouTube",
          summary: "聚焦當地人常去的巷弄名店，平均候位不到 10 分鐘，價格比觀光主街親民約 25%。",
          sourceUrl: ytSearch(`${dest} 私房 美食 早午餐 不排隊 推薦`),
          isDirectPost: false,
        },
        {
          title: `${dest} 自由行交通省力攻略：大站電梯與轉乘動線`,
          creator: "Instagram 旅遊攻略彙整",
          platform: "Instagram",
          summary: "整理轉乘最少樓梯的車廂與電梯出口，帶大行李、長輩或嬰兒車必看。",
          sourceUrl: googleSearch(`site:instagram.com ${dest} 自由行 交通 攻略 電梯`),
          isDirectPost: false,
        },
        {
          title: `${dest} 伴手禮不排隊購買指南與分店實測`,
          creator: "PTT / Dcard 網友精華",
          platform: "PTT/Dcard",
          summary: "整理機場免稅店與百貨地下街分店庫存時段，省下大把排隊時間。",
          sourceUrl: googleSearch(`(site:ptt.cc OR site:dcard.tw) ${dest} 伴手禮 推薦 免排隊`),
          isDirectPost: false,
        },
      ],
      pitfallRadar: [
        {
          placeName: `${dest} 社群爆紅排隊網美甜點／鬆餅店`,
          severity: "high",
          complaintFrequency: "高頻負評類型",
          honestSummary: "現場抽號碼牌常需候位 2 小時以上，內用空間偏擠且低消高，實際口味與一般名店差距不大。",
          workaround: "改去百貨分店外帶，或直接預約評分 3.7+ 的在地老字號洋菓子店。",
          sourceUrl: googleSearch(`(site:ptt.cc OR site:dcard.tw) ${dest} 網美店 排隊 雷 心得`),
          isDirectPost: false,
        },
        {
          placeName: `${dest} 觀光主街高價海產／景觀餐廳`,
          severity: "high",
          complaintFrequency: "高頻負評類型",
          honestSummary: "網友常反映觀光區部分店家價格偏高、份量縮水，或尖峰時段服務急促。",
          workaround: "選擇明碼標價或先於 Google Maps / Tabelog 查看近 3 個月最新評論再入店。",
          sourceUrl: googleSearch(`(site:ptt.cc OR site:dcard.tw) ${dest} 餐廳 踩雷 觀光客 價格`),
          isDirectPost: false,
        },
        {
          placeName: `${dest} 熱門地標與展望台（尖峰施工／整修查詢）`,
          severity: "warning",
          complaintFrequency: "行前必查提醒",
          honestSummary: "部分熱門地標偶有外牆整修鷹架或臨時預約制變更，現場撲空率高。",
          workaround: "出發前一週先查官網公告，或改訪視野開闊的免費市政展望室。",
          sourceUrl: googleSearch(`${dest} 景點 整修 施工 公告 預約`),
          isDirectPost: false,
        },
      ],
    },
  };
}
