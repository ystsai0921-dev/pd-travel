export interface AirportEntry {
  code: string;
  cityZh: string;
  airportZh: string;
  countryZh: string;
  keywords: string[]; // 英文名、別名、區域（如 北海道、九州）
}

export const AIRPORTS: AirportEntry[] = [
  // 台灣
  { code: "TPE", cityZh: "台北", airportZh: "桃園國際機場", countryZh: "台灣", keywords: ["taipei", "taoyuan", "台灣", "桃園"] },
  { code: "TSA", cityZh: "台北", airportZh: "松山機場", countryZh: "台灣", keywords: ["taipei", "songshan", "松山"] },
  { code: "RMQ", cityZh: "台中", airportZh: "清泉崗機場", countryZh: "台灣", keywords: ["taichung", "台中"] },
  { code: "KHH", cityZh: "高雄", airportZh: "小港國際機場", countryZh: "台灣", keywords: ["kaohsiung", "小港", "高雄"] },

  // 日本
  { code: "TYO", cityZh: "東京", airportZh: "東京全機場（成田／羽田）", countryZh: "日本", keywords: ["tokyo", "日本", "關東"] },
  { code: "NRT", cityZh: "東京", airportZh: "成田國際機場", countryZh: "日本", keywords: ["tokyo", "narita", "成田"] },
  { code: "HND", cityZh: "東京", airportZh: "羽田國際機場", countryZh: "日本", keywords: ["tokyo", "haneda", "羽田"] },
  { code: "KIX", cityZh: "大阪", airportZh: "關西國際機場", countryZh: "日本", keywords: ["osaka", "kansai", "關西", "京都", "神戶"] },
  { code: "ITM", cityZh: "大阪", airportZh: "伊丹機場（大阪國內線）", countryZh: "日本", keywords: ["osaka", "itami", "伊丹"] },
  { code: "CTS", cityZh: "札幌", airportZh: "新千歲機場", countryZh: "日本", keywords: ["sapporo", "hokkaido", "北海道", "新千歲"] },
  { code: "HKD", cityZh: "函館", airportZh: "函館機場", countryZh: "日本", keywords: ["hakodate", "hokkaido", "北海道", "函館"] },
  { code: "FUK", cityZh: "福岡", airportZh: "福岡機場", countryZh: "日本", keywords: ["fukuoka", "kyushu", "九州"] },
  { code: "OKA", cityZh: "沖繩", airportZh: "那霸機場", countryZh: "日本", keywords: ["okinawa", "naha", "那霸", "琉球"] },
  { code: "NGO", cityZh: "名古屋", airportZh: "中部國際機場", countryZh: "日本", keywords: ["nagoya", "chubu", "中部"] },
  { code: "SDJ", cityZh: "仙台", airportZh: "仙台機場", countryZh: "日本", keywords: ["sendai", "東北"] },

  // 韓國
  { code: "ICN", cityZh: "首爾", airportZh: "仁川國際機場", countryZh: "韓國", keywords: ["seoul", "incheon", "仁川", "韓國"] },
  { code: "GMP", cityZh: "首爾", airportZh: "金浦國際機場", countryZh: "韓國", keywords: ["seoul", "gimpo", "金浦"] },
  { code: "PUS", cityZh: "釜山", airportZh: "金海國際機場", countryZh: "韓國", keywords: ["busan", "gimhae", "釜山"] },
  { code: "CJU", cityZh: "濟州", airportZh: "濟州國際機場", countryZh: "韓國", keywords: ["jeju", "濟州島"] },

  // 東南亞 & 港澳
  { code: "BKK", cityZh: "曼谷", airportZh: "素萬那普機場", countryZh: "泰國", keywords: ["bangkok", "suvarnabhumi", "泰國"] },
  { code: "DMK", cityZh: "曼谷", airportZh: "廊曼國際機場", countryZh: "泰國", keywords: ["bangkok", "don mueang", "廊曼"] },
  { code: "CNX", cityZh: "清邁", airportZh: "清邁國際機場", countryZh: "泰國", keywords: ["chiang mai", "泰國"] },
  { code: "HKT", cityZh: "普吉島", airportZh: "普吉國際機場", countryZh: "泰國", keywords: ["phuket", "普吉"] },
  { code: "SIN", cityZh: "新加坡", airportZh: "樟宜國際機場", countryZh: "新加坡", keywords: ["singapore", "changi", "樟宜"] },
  { code: "HKG", cityZh: "香港", airportZh: "香港國際機場", countryZh: "香港", keywords: ["hong kong", "赤鱲角"] },
  { code: "MFM", cityZh: "澳門", airportZh: "澳門國際機場", countryZh: "澳門", keywords: ["macau", "macao"] },
  { code: "KUL", cityZh: "吉隆坡", airportZh: "吉隆坡國際機場", countryZh: "馬來西亞", keywords: ["kuala lumpur", "馬來西亞"] },
  { code: "SGN", cityZh: "胡志明市", airportZh: "新山一國際機場", countryZh: "越南", keywords: ["ho chi minh", "saigon", "越南", "西貢"] },
  { code: "HAN", cityZh: "河內", airportZh: "內排國際機場", countryZh: "越南", keywords: ["hanoi", "越南"] },
  { code: "DAD", cityZh: "峴港", airportZh: "峴港國際機場", countryZh: "越南", keywords: ["da nang", "越南"] },
  { code: "DPS", cityZh: "峇里島", airportZh: "伍拉賴國際機場", countryZh: "印尼", keywords: ["bali", "denpasar", "印尼"] },

  // 歐洲 / 美洲 / 澳洲
  { code: "CDG", cityZh: "巴黎", airportZh: "戴高樂國際機場", countryZh: "法國", keywords: ["paris", "france", "法國"] },
  { code: "LHR", cityZh: "倫敦", airportZh: "希斯洛國際機場", countryZh: "英國", keywords: ["london", "heathrow", "英國"] },
  { code: "FCO", cityZh: "羅馬", airportZh: "費米齊諾機場", countryZh: "義大利", keywords: ["rome", "italy", "義大利"] },
  { code: "AMS", cityZh: "阿姆斯特丹", airportZh: "史基浦機場", countryZh: "荷蘭", keywords: ["amsterdam", "荷蘭"] },
  { code: "FRA", cityZh: "法蘭克福", airportZh: "法蘭克福機場", countryZh: "德國", keywords: ["frankfurt", "德國"] },
  { code: "SYD", cityZh: "雪梨", airportZh: "雪梨國際機場", countryZh: "澳洲", keywords: ["sydney", "australia", "澳洲"] },
  { code: "MEL", cityZh: "墨爾本", airportZh: "墨爾本機場", countryZh: "澳洲", keywords: ["melbourne", "澳洲"] },
  { code: "LAX", cityZh: "洛杉磯", airportZh: "洛杉磯國際機場", countryZh: "美國", keywords: ["los angeles", "usa", "美國"] },
  { code: "SFO", cityZh: "舊金山", airportZh: "舊金山國際機場", countryZh: "美國", keywords: ["san francisco", "美國"] },
  { code: "JFK", cityZh: "紐約", airportZh: "甘迺迪國際機場", countryZh: "美國", keywords: ["new york", "美國"] },
  { code: "YVR", cityZh: "溫哥華", airportZh: "溫哥華國際機場", countryZh: "加拿大", keywords: ["vancouver", "canada", "加拿大"] },
];

export function findAirportByCode(code: string): AirportEntry | undefined {
  const normalized = code.trim().toUpperCase();
  return AIRPORTS.find((a) => a.code === normalized);
}

export function searchAirports(query: string): AirportEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return AIRPORTS.slice(0, 10);

  return AIRPORTS.filter((a) => {
    if (a.code.toLowerCase().includes(q)) return true;
    if (a.cityZh.toLowerCase().includes(q)) return true;
    if (a.airportZh.toLowerCase().includes(q)) return true;
    if (a.countryZh.toLowerCase().includes(q)) return true;
    return a.keywords.some((k) => k.toLowerCase().includes(q));
  }).slice(0, 8);
}

export function formatAirportDisplay(code: string): string {
  const found = findAirportByCode(code);
  return found ? `${found.code} · ${found.cityZh}（${found.airportZh}）` : code;
}
