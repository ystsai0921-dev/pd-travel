import type {
  KolPick,
  McpToolResponse,
  PitfallAlert,
  SentimentSearchParams,
  SocialSentimentResult,
} from "../types";

function ytSearch(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

function googleSearch(query: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

function buildCitySentiment(city: string): {
  kolPicks: KolPick[];
  pitfallRadar: PitfallAlert[];
} {
  if (/札幌|北海道/.test(city)) {
    return {
      kolPicks: [
        {
          title: "【札幌】不排隊私房湯咖哩、成吉思汗與早市實測",
          creator: "YouTube 旅人實測彙整",
          platform: "YouTube",
          summary: "實測場外市場與薄野巷弄在地名店，避開觀光客主街排隊人潮，價格親民約 20–25%。",
          sourceUrl: ytSearch("札幌 美食 湯咖哩 不排隊 推薦"),
          isDirectPost: false,
        },
        {
          title: "【札幌】Threads 旅人即時回報：新千歲伴手禮必搶清單與排隊實況",
          creator: "Threads 脆友即時情報",
          platform: "Threads",
          summary: "彙整近期脆友現場實拍：新千歲國內線必買起司塔、玉米麵包出爐時間與免稅排隊實況。",
          sourceUrl: googleSearch("(site:threads.net OR site:threads.com) 北海道 札幌 新千歲 必買 推薦"),
          isDirectPost: false,
        },
        {
          title: "【北海道】札幌→函館→大阪不走回頭路交通與伴手禮攻略",
          creator: "PTT / Dcard 網友精華",
          platform: "PTT/Dcard",
          summary: "整理新千歲／函館機場限定伴手禮（六花亭、北菓樓、LeTAO）與 JR 靠海座位秘訣。",
          sourceUrl: googleSearch("(site:ptt.cc OR site:dcard.tw) 北海道 札幌 函館 伴手禮 攻略"),
          isDirectPost: false,
        },
      ],
      pitfallRadar: [
        {
          placeName: "【札幌】二條市場觀光區高價海鮮丼",
          severity: "high",
          complaintFrequency: "高頻負評類型",
          honestSummary: "網友普遍反映市中心二條市場觀光溢價明顯、份量偏精巧且尖峰需排隊。",
          workaround: "改搭地鐵至「札幌中央批發市場場外市場」或函館朝市，價格更實在且選擇多。",
          sourceUrl: googleSearch("(site:threads.net OR site:threads.com OR site:ptt.cc OR site:dcard.tw) 札幌 二條市場 場外市場 比較 雷"),
          isDirectPost: false,
        },
        {
          placeName: "【札幌】人氣湯咖哩名店尖峰候位（GARAKU / Suage）",
          severity: "warning",
          complaintFrequency: "行前必查提醒",
          honestSummary: "12:00 與 18:30 尖峰常需候位 1.5–2 小時，帶青少年餓肚子排隊容易崩潰。",
          workaround: "務必 10:45 開門前先抽號碼牌吃第一輪，或改選 14:30 離峰時段。",
          sourceUrl: googleSearch("(site:threads.net OR site:threads.com OR site:ptt.cc OR site:dcard.tw) 札幌 湯咖哩 排隊 心得"),
          isDirectPost: false,
        },
      ],
    };
  }

  if (/大阪|關西/.test(city)) {
    return {
      kolPicks: [
        {
          title: "【大阪】日本環球影城 USJ 免買貴鬆鬆快通也能玩任天堂攻略",
          creator: "YouTube 旅人實測彙整",
          platform: "YouTube",
          summary: "詳解提早入園時間點、官方 App 抽整理券技巧，以及青少年必玩設施順遊路線。",
          sourceUrl: ytSearch("大阪 環球影城 USJ 任天堂 攻略 2026"),
          isDirectPost: false,
        },
        {
          title: "【大阪】Threads 脆友爆紅實測：免排隊好吃章魚燒、神級蛋包飯與藥妝比價",
          creator: "Threads 脆友即時情報",
          platform: "Threads",
          summary: "即時整理脆友回報的心齋橋／難波隱藏小店、USJ 現場排隊回報與最新免稅優惠券。",
          sourceUrl: googleSearch("(site:threads.net OR site:threads.com) 大阪 自由行 美食 推薦 避雷"),
          isDirectPost: false,
        },
        {
          title: "【大阪】天滿串炸、中崎町咖啡與梅田大站電梯轉乘指南",
          creator: "Instagram 旅遊攻略彙整",
          platform: "Instagram",
          summary: "整理梅田地下迷宮不迷路路線與在地人激推的天滿平價美食地圖。",
          sourceUrl: googleSearch("site:instagram.com 大阪 天滿 中崎町 美食 攻略"),
          isDirectPost: false,
        },
      ],
      pitfallRadar: [
        {
          placeName: "【大阪】黑門市場觀光高溢價攤位",
          severity: "high",
          complaintFrequency: "高頻負評類型",
          honestSummary: "PTT 與 Dcard 大量網友提醒黑門市場近年已高度觀光化，和牛串與海膽單價偏高。",
          workaround: "改訪在地廚師採買的「木津卸賣市場」吃鰻魚飯／海鮮丼，或去天滿市場吃平價串炸。",
          sourceUrl: googleSearch("(site:threads.net OR site:threads.com OR site:ptt.cc OR site:dcard.tw) 大阪 黑門市場 盤 雷 木津市場"),
          isDirectPost: false,
        },
        {
          placeName: "【大阪】USJ 沒提前綁定 App 進不去超級任天堂世界",
          severity: "high",
          complaintFrequency: "高頻慘痛提醒",
          honestSummary: "暑假旺季若 9:30 後才入園且未事先綁定 USJ App，任天堂整理券常秒殺而撲空。",
          workaround: "出發前先在台灣把 4 人門票全數掃進同一支手機的 USJ App，開園前 45 分抵達最保險。",
          sourceUrl: googleSearch("(site:threads.net OR site:threads.com OR site:ptt.cc OR site:dcard.tw) 大阪 環球影城 任天堂 整理券 失敗 心得"),
          isDirectPost: false,
        },
      ],
    };
  }

  // 通用城市
  return {
    kolPicks: [
      {
        title: `【${city}】不排隊私房早午餐與在地老店實測`,
        creator: "YouTube 旅人實測彙整",
        platform: "YouTube",
        summary: "聚焦當地人常去的巷弄名店，平均候位不到 10 分鐘，價格比觀光主街親民約 25%。",
        sourceUrl: ytSearch(`${city} 私房 美食 不排隊 推薦`),
        isDirectPost: false,
      },
      {
        title: `【${city}】Threads 脆友近期實測與即時排隊回報`,
        creator: "Threads 脆友即時情報",
        platform: "Threads",
        summary: "彙整脆友最新現場實拍美食、伴手禮庫存與交通避坑提醒。",
        sourceUrl: googleSearch(`(site:threads.net OR site:threads.com) ${city} 自由行 美食 推薦`),
        isDirectPost: false,
      },
      {
        title: `【${city}】自由行交通省力攻略與必買伴手禮指南`,
        creator: "PTT / Dcard 網友精華",
        platform: "PTT/Dcard",
        summary: "整理大站電梯出口動線與免排隊伴手禮分店庫存時段。",
        sourceUrl: googleSearch(`(site:ptt.cc OR site:dcard.tw) ${city} 自由行 攻略 推薦`),
        isDirectPost: false,
      },
    ],
    pitfallRadar: [
      {
        placeName: `【${city}】社群爆紅排隊網美甜點／餐廳`,
        severity: "high",
        complaintFrequency: "高頻負評類型",
        honestSummary: "現場抽號碼牌常需候位 2 小時以上，內用空間偏擠且低消高。",
        workaround: "改去百貨分店外帶，或直接預約評分 3.7+ 的在地老字號名店。",
        sourceUrl: googleSearch(`(site:ptt.cc OR site:dcard.tw) ${city} 踩雷 排隊 心得`),
        isDirectPost: false,
      },
    ],
  };
}

export function mockAnalyzeSentiment(
  params: SentimentSearchParams
): McpToolResponse<SocialSentimentResult> {
  const cities =
    params.destinations && params.destinations.length > 0
      ? Array.from(new Set(params.destinations))
      : [params.destination || "札幌"];

  const kolPicks: KolPick[] = [];
  const pitfallRadar: PitfallAlert[] = [];

  for (const city of cities) {
    const res = buildCitySentiment(city);
    kolPicks.push(...res.kolPicks);
    pitfallRadar.push(...res.pitfallRadar);
  }

  const label = cities.join(" & ");

  return {
    server: "mcp-server-social-sentiment",
    tool: "analyze_social_sentiment",
    mode: "mock",
    retrievedAt: new Date().toISOString(),
    sources: [
      {
        title: `YouTube ${label} 旅遊實測檢索`,
        url: ytSearch(`${label} 自由行 美食 推薦`),
        provider: "YouTube Search",
      },
      {
        title: `Threads / PTT / Dcard ${label} 避雷討論檢索`,
        url: googleSearch(`(site:threads.net OR site:threads.com OR site:ptt.cc OR site:dcard.tw) ${label} 旅遊 避雷 負評`),
        provider: "Threads / PTT / Dcard",
      },
    ],
    data: {
      destination: label,
      kolPicks,
      pitfallRadar,
    },
  };
}
