import type {
  CultureCalendarResult,
  CultureCheckParams,
  McpToolResponse,
} from "../types";

export function mockCheckCulture(
  params: CultureCheckParams
): McpToolResponse<CultureCalendarResult> {
  const dest = params.destination || "東京";
  const isKorea = /首爾|韓國|釜山|ICN/i.test(dest);
  const isThailand = /曼谷|清邁|泰國|BKK/i.test(dest);
  const isSapporo = /札幌|北海道|CTS/i.test(dest);
  const isOsaka = /大阪|關西|KIX/i.test(dest);

  const alerts = isKorea
    ? [
        {
          name: "首爾春季漢江市集與商圈促銷週",
          dateRange: `${params.startDate} ~ ${params.endDate}`,
          severity: "warning" as const,
          crowdAlert: "人潮預警：聖水洞與明洞週末 13:00–19:00 排隊時間約平日 2.5 倍。",
          avoidanceTip: "熱門烘焙店建議 10:30 開門前抵達，或改週二至週四造訪。",
          alternativeSpot: "改逛「延南洞」或「西村」獨立咖啡區，氛圍同樣好拍但更悠閒。",
        },
      ]
    : isThailand
      ? [
          {
            name: "曼谷週末大型文創夜市與宗教節慶日",
            dateRange: `${params.startDate} ~ ${params.endDate}`,
            severity: "high" as const,
            crowdAlert: "人潮與管制預警：部分佛日禁止餐廳與超商販售酒類，夜市 18:00 後易塞車。",
            avoidanceTip: "寺廟行程排在早上 08:30 前（避曬又少人），晚間優先搭 BTS / MRT 避塞車。",
            alternativeSpot: "避開超擠網美夜市，改訪當地人愛的「Save One Go」或「Srinakarin 火車夜市」。",
          },
        ]
      : isSapporo
        ? [
            {
              name: "北海道夏季薰衣草花季 × 札幌夏祭典高峰",
              dateRange: `${params.startDate} ~ ${params.endDate}`,
              severity: "high" as const,
              crowdAlert: "人潮預警：7 月中下旬正值富良野薰衣草滿開與大通公園啤酒節，國道與熱門花田 10:00–15:00 車潮擁擠。",
              avoidanceTip: "富良野／美瑛建議早上 08:00 前出發或改搭 JR 薰衣草特急；札幌市區湯咖哩避開 12:00 尖峰。",
              alternativeSpot: "冷門替代：改訪「中富良野町營薰衣草園」或札幌「圓山／定山溪」避開大量團客。",
            },
          ]
        : isOsaka
          ? [
              {
                name: "大阪夏季天神祭與商圈觀光高峰",
                dateRange: `${params.startDate} ~ ${params.endDate}`,
                severity: "high" as const,
                crowdAlert: "人潮預警：心齋橋、道頓堀與環球影城 11:00–20:00 人流密集，熱門餐廳排隊超過 1 小時。",
                avoidanceTip: "市場與神社排在早上 08:30 前，晚上優先預約或改往天滿／中崎町周邊用餐。",
                alternativeSpot: "冷門替代：以「木津市場」替代黑門市場、以「中崎町」替代擁擠的心齋橋主街。",
              },
            ]
          : [
              {
                name: `${dest} 季節祭典與連假人流高峰`,
                dateRange: `${params.startDate} ~ ${params.endDate}`,
                severity: "high" as const,
                crowdAlert: "人潮擁擠警告：核心觀光區 10:00–16:00 人流預計為平日 3.5 倍，熱門名店提早完售。",
                avoidanceTip: "建議調整順序：早上 07:30 先跑地標景點，中午退回住宅區巷弄用餐避開尖峰。",
                alternativeSpot: "同質性冷門替代：優先選擇非主幹道之在地生活感街區，人潮少 60%。",
              },
            ];

  const culturalTaboos = isKorea
    ? [
        "地鐵上的粉紅色「孕婦專座」與博愛座即使空著也請勿佔用。",
        "與長輩或正式場合遞接物品與信用卡建議雙手遞交以示禮貌。",
        "餐廳多採自助取水與餐具（常在桌邊抽屜內），結帳時自行到櫃檯即可。",
      ]
    : isThailand
      ? [
          "進入寺廟嚴禁無袖、短褲、短裙或拖鞋，建議隨身帶件薄長裙或披肩。",
          "切勿觸摸他人頭部（包含小孩），也不要用腳指物品或跨過門檻。",
          "按摩店與飯店行李員習慣給予 20–100 泰銖紙鈔小費（避免給硬幣）。",
        ]
      : [
          "宗教場所與傳統榻榻米餐廳入內需脫鞋，建議穿好穿脫且整潔的襪子。",
          "搭乘電車請將手機轉靜音並避免通話，部分街區禁止邊走邊吃。",
          "日本無小費文化，於櫃檯結帳或將現金放入小托盤即可（居酒屋可能有固定小菜費）。",
        ];

  return {
    server: "mcp-server-culture-calendar",
    tool: "check_festivals_and_crowds",
    mode: "mock",
    retrievedAt: new Date().toISOString(),
    sources: [
      {
        title: "National Public Holidays & Event Calendar (Mock)",
        url: "https://www.timeanddate.com/holidays/",
        provider: "TimeAndDate",
      },
      {
        title: "Official Tourism Board Advisory (Mock)",
        url: "https://www.japan.travel/",
        provider: "Official Tourism Board",
      },
    ],
    data: {
      destination: dest,
      alerts,
      culturalTaboos,
    },
  };
}
