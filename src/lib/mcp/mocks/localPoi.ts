import type {
  McpToolResponse,
  PoiItem,
  PoiSearchParams,
  PoiSearchResult,
} from "../types";

export interface DailyTimelineEntry {
  time: string;
  activity: string;
  detail: string;
  estimatedCostTwd?: number;
  navUrl?: string; // 單站一鍵 Google Maps 導航
  transitFromPrev?: string; // 與前一站之間的交通方式與預估時間
}

export interface DailyScheduleSlot {
  day: number;
  city: string;
  theme: string;
  morning: string;
  afternoon: string;
  evening: string;
  companionNote: string;
  // 點選展開後的進階詳情
  featuredPoiIds: string[];
  timeline: DailyTimelineEntry[];
  transitGuide: string;
  estimatedDailyBudgetTwd: number;
  proTip: string;
  rainyBackup: string;
  googleMapsUrl: string;
}

export interface ExtendedPoiSearchResult extends PoiSearchResult {
  companionType: NonNullable<PoiSearchParams["companionType"]>;
  appliedDietaryFilters: string[];
  highlightPoiIds: string[]; // 全行程精選 6 大亮點
  dailyItinerary: DailyScheduleSlot[];
}

const CITY_POI_DB: Record<string, PoiItem[]> = {
  札幌: [
    {
      id: "cts-1",
      name: "圓山公園 & 北海道神宮晨間散策",
      category: "attraction",
      area: "札幌・圓山",
      openingHours: "07:00 – 17:00",
      crowdLevel: "low",
      localRatioPercent: 81,
      mustTry: ["神宮限定判官餅", "森林步道遇見野生松鼠"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 180,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Hokkaido_Jingu.JPG/960px-Hokkaido_Jingu.JPG",
      description:
        "被大片原始林包圍的北海道總鎮守，清晨微涼空氣中漫步表參道格外清幽。園區內六花亭神宮茶屋現烤的熱呼呼「判官餅」外酥內軟，只有這裡吃得到，非常適合全家當作抵達北海道的晨間開場。",
      accessInfo: "札幌地鐵東西線「圓山公園站」3 號出口步行約 12 分鐘。",
      bestVisitTime: "早上 07:30 – 09:30（人最少、最容易在樹林間看到野生蝦夷松鼠）。",
      insiderTip: "六花亭神宮茶屋早上 09:00 開門，建議參拜完順路排隊買熱騰騰判官餅配免費焙茶！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=北海道神宮",
    },
    {
      id: "cts-2",
      name: "在地人氣北海道湯咖哩名店（GARAKU / Suage）",
      category: "food",
      area: "札幌・狸小路／薄野",
      openingHours: "11:30 – 21:00（建議開店前抽號碼牌）",
      crowdLevel: "moderate",
      localRatioPercent: 72,
      mustTry: ["炙燒知床嫩雞腿湯咖哩", "季節北海道蔬菜湯咖哩"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      reservationUrl: "https://tabelog.com/",
      estimatedCostTwd: 380,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/%E3%82%B9%E3%83%BC%E3%83%97%E3%82%AB%E3%83%AC%E3%83%BC_Soup_Curry.jpg/960px-%E3%82%B9%E3%83%BC%E3%83%97%E3%82%AB%E3%83%AC%E3%83%BC_Soup_Curry.jpg",
      description:
        "札幌靈魂美食！以和風高湯與數十種香料慢熬的清爽湯底，搭配外皮炙燒微焦的北海道嫩雞腿與滿滿甜美在地蔬菜（南瓜、蓮藕、馬鈴薯），可自由選擇辣度與飯量，青少年也能吃得超飽足。",
      accessInfo: "地鐵南北線「薄野站」或「大通站」步行 4–6 分鐘。",
      bestVisitTime: "10:45 抽號碼牌吃第一輪，或 14:30 離峰時段候位最短。",
      insiderTip: "強烈推薦加點「炙燒起司飯（Cheese Rice）」，把起司飯浸入湯咖哩吃法超銷魂！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Soup+Curry+GARAKU+Sapporo",
    },
    {
      id: "cts-3",
      name: "小樽運河 & 堺町通玻璃工藝半日遊",
      category: "attraction",
      area: "北海道・小樽（JR 35 分）",
      openingHours: "09:00 – 18:00",
      crowdLevel: "moderate",
      localRatioPercent: 48,
      mustTry: ["LeTAO 雙層起司蛋糕", "北菓樓夢不思議泡芙"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮"],
      estimatedCostTwd: 450,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Otaru_Canal_20140817.jpg/960px-Otaru_Canal_20140817.jpg",
      description:
        "保留明治至大正時期石造倉庫群的浪漫港町。沿運河散步後直走堺町通，一路集結北一硝子玻璃工藝館、小樽音樂盒堂與三大甜點名店（LeTAO、六花亭、北菓樓），好拍又好買。",
      accessInfo: "從札幌站搭 JR 快速 Airport 號約 35 分鐘至「南小樽站」下車一路順逛回「小樽站」。",
      bestVisitTime: "上午 09:30 抵達逛街，傍晚點燈時在淺草橋拍運河最美。",
      insiderTip: "搭 JR 往小樽記得坐「右側靠窗位」，途中會貼著蔚藍日本海行駛，視野超壯觀！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=小樽運河",
    },
    {
      id: "cts-4",
      name: "富良野富田農場 & 美瑛青池（夏季限定花海）",
      category: "attraction",
      area: "北海道・富良野／美瑛",
      openingHours: "08:30 – 17:30（7 月薰衣草滿開）",
      crowdLevel: "high",
      localRatioPercent: 52,
      mustTry: ["薰衣草霜淇淋", "夕張哈密瓜切片"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 600,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/%E3%83%95%E3%82%A1%E3%83%BC%E3%83%A0%E5%AF%8C%E7%94%B0_%28Farm_Tomita%29_%40_%E5%AF%8C%E8%89%AF%E9%87%8E_%28Furano%29_-_panoramio_%281%29.jpg/960px-%E3%83%95%E3%82%A1%E3%83%BC%E3%83%A0%E5%AF%8C%E7%94%B0_%28Farm_Tomita%29_%40_%E5%AF%8C%E8%89%AF%E9%87%8E_%28Furano%29_-_panoramio_%281%29.jpg",
      description:
        "7 月中下旬正是北海道最夢幻的彩色花田與薰衣草滿開期！富田農場免門票就能欣賞漫山遍野的紫色花海，順遊美瑛夢幻牛奶藍青池與四季彩之丘，是夏季造訪北海道的必收名場面。",
      accessInfo: "札幌搭 JR「富良野薰衣草特急」或 4 人家庭包車／自駕一日遊最省時彈性。",
      bestVisitTime: "早上 08:30 搶先入園（10:30 後大型遊覽車團客湧入）。",
      insiderTip: "4 人同行非常適合租車自駕或預約一日包車，可自由串連富田農場、美瑛拼布之路與青池！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=富田農場+富良野",
    },
    {
      id: "cts-5",
      name: "札幌場外市場 & 在地海鮮食堂",
      category: "food",
      area: "札幌・二十四軒",
      openingHours: "07:00 – 15:00",
      crowdLevel: "moderate",
      localRatioPercent: 79,
      mustTry: ["現烤花魚定食", "北海道海膽干貝丼"],
      dietaryFriendly: ["不吃牛", "不吃豬", "無堅果"],
      estimatedCostTwd: 720,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Jumbo_kaisendon.JPG/960px-Jumbo_kaisendon.JPG",
      description:
        "緊鄰札幌中央批發市場，比市中心二條市場更寬敞、在地人採買比例更高！除了澎湃海鮮丼，也能買到當季現切夕張哈密瓜與水煮北海道玉米。",
      accessInfo: "地鐵東西線「二十四軒站」5 號出口步行約 7 分鐘。",
      bestVisitTime: "早上 08:00 – 10:00 當作超豐盛早午餐。",
      insiderTip: "若家裡有人不敢吃生魚片，這裡的炭烤北海道花魚定食與炸蝦定食同樣超強！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=札幌市中央卸売市場場外市場",
    },
    {
      id: "cts-6",
      name: "藻岩山纜車 × 札幌百萬夜景",
      category: "attraction",
      area: "札幌・藻岩山",
      openingHours: "10:30 – 22:00（最後上山 21:30）",
      crowdLevel: "moderate",
      localRatioPercent: 55,
      mustTry: ["日本新三大夜景展望台", "敲響幸福之鐘"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 460,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/City_nightscape_of_Sapporo_from_Mt._Moiwa_20260703b.jpg/960px-City_nightscape_of_Sapporo_from_Mt._Moiwa_20260703b.jpg",
      description:
        "搭市電再轉雙段空中纜車登上標高 531 公尺山頂，360 度俯瞰棋盤狀閃耀的札幌夜景，夏季吹著微風看夜景超舒服。",
      accessInfo: "札幌市電「纜車入口站」下車轉免費接駁巴士至山麓站。",
      bestVisitTime: "日落前 40 分鐘上山，一次收下黃昏藍調與萬家燈火。",
      insiderTip: "山頂即使 7 月晚間也較涼，幫青少年帶件薄風衣最剛好！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=藻岩山纜車",
    },
    {
      id: "cts-7",
      name: "薄野成吉思汗達摩烤肉（北海道名物）",
      category: "food",
      area: "札幌・薄野",
      openingHours: "17:00 – 23:00",
      crowdLevel: "high",
      localRatioPercent: 74,
      mustTry: ["現切嫩肩小羔羊肉", "炭火烤洋蔥與北海道白飯"],
      dietaryFriendly: ["不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 680,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Cooking_yakitori.jpg/960px-Cooking_yakitori.jpg",
      description:
        "札幌必吃靈魂炭火烤肉！使用新鮮北海道成吉思汗烤盤，肉質鮮嫩幾乎沒有羊騷味，配醬汁與白飯讓青少年大喊超下飯。",
      accessInfo: "地鐵南北線「薄野站」步行 4 分鐘（4.4 店空間較寬敞）。",
      bestVisitTime: "16:40 先到分店排第一輪，免等超過 1 小時。",
      insiderTip: "烤肉油煙較重，店內提供置物櫃放外套與包包，穿輕便服裝前往最自在。",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=成吉思汗+だるま+札幌",
    },
    {
      id: "cts-8",
      name: "白色戀人公園歐風城堡 & 手作餅乾",
      category: "attraction",
      area: "札幌・宮之澤",
      openingHours: "10:00 – 17:00",
      crowdLevel: "moderate",
      localRatioPercent: 45,
      mustTry: ["親手彩繪愛心白色戀人餅乾", "英式玫瑰花園拍照"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮"],
      reservationUrl: "https://www.shiroikoibitopark.jp/",
      estimatedCostTwd: 320,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Shiroi_Koibito_Park_20260703g.jpg/960px-Shiroi_Koibito_Park_20260703g.jpg",
      description:
        "童話般的紅磚歐式莊園與巧克力工廠！除了參觀生產線，7 月中庭玫瑰盛開超好拍，也能預約餅乾彩繪體驗與吃限定白巧克力霜淇淋。",
      accessInfo: "札幌地鐵東西線「宮之澤站」步行約 7 分鐘。",
      bestVisitTime: "上午 10:00 開園時段，避開午後團客。",
      insiderTip: "整點時鐘樓會有機械人偶遊行表演，記得抬頭看！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=白色戀人公園",
    },
    {
      id: "cts-9",
      name: "大通公園 & 札幌電視塔夏季啤酒節",
      category: "attraction",
      area: "札幌・大通",
      openingHours: "09:00 – 22:00",
      crowdLevel: "moderate",
      localRatioPercent: 78,
      mustTry: ["現烤奶油北海道玉米", "電視塔高空展望"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 250,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Sapporo_TV_Tower_and_Odori_Park_01.jpg/960px-Sapporo_TV_Tower_and_Odori_Park_01.jpg",
      description:
        "貫穿札幌市中心的 1.5 公里綠意公園，7 月中下旬正值超熱鬧的札幌夏祭露天座位區，大人小酌、青少年吃烤玉米配炸雞超愜意。",
      accessInfo: "地鐵「大通站」出站即達。",
      bestVisitTime: "傍晚 16:30 – 19:00 氣氛最棒。",
      insiderTip: "公園攤車現煮與醬油炭烤的北海道甜玉米必吃，香甜多汁！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=大通公園+札幌",
    },
    {
      id: "cts-10",
      name: "札幌元祖味噌拉麵（拉麵橫丁／信玄）",
      category: "food",
      area: "札幌・薄野",
      openingHours: "11:30 – 23:00",
      crowdLevel: "moderate",
      localRatioPercent: 76,
      mustTry: ["濃厚奶油玉米味噌拉麵", "炙燒叉燒炒飯"],
      dietaryFriendly: ["不吃牛", "無海鮮", "無堅果"],
      estimatedCostTwd: 280,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Miso_ramen_of_Sapporo_02.jpg/960px-Miso_ramen_of_Sapporo_02.jpg",
      description:
        "北海道味噌拉麵發源地！大火炒香豆芽菜與濃厚味噌湯頭，搭配Q彈捲黃麵與奶油塊，逛完街來一碗超級療癒。",
      accessInfo: "地鐵南北線「薄野站」3 號出口步行 3 分鐘。",
      bestVisitTime: "14:00 離峰或 20:30 宵夜時段。",
      insiderTip: "「麵屋雪風」與「信玄」是當地人最愛排隊名店，炒飯也超推！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=元祖さっぽろラーメン横丁",
    },
    {
      id: "cts-11",
      name: "狸小路商店街 & 藥妝潮玩採買",
      category: "attraction",
      area: "札幌・狸小路 1–7 丁目",
      openingHours: "10:00 – 22:00（唐吉訶德營業至深夜）",
      crowdLevel: "moderate",
      localRatioPercent: 68,
      mustTry: ["免稅藥妝一次購足", "扭蛋機與動漫周邊專賣店"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 400,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Tanukikoji_01.jpg/960px-Tanukikoji_01.jpg",
      description:
        "全長近 1 公里的有頂棚拱廊商店街，晴天雨天都好逛！從藥妝、伴手禮土產店到青少年最愛的遊戲中心、扭蛋與古著店應有盡有。",
      accessInfo: "地鐵「大通站」或「薄野站」步行 3 分鐘。",
      bestVisitTime: "晚間 19:00 – 21:30 晚餐後順逛。",
      insiderTip: "狸小路 5–7 丁目藏有超多在地特色咖啡廳與獨立拉麵店，比前段更不擠！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=狸小路商店街",
    },
    {
      id: "cts-12",
      name: "登別地獄谷 & 溫泉街散策",
      category: "attraction",
      area: "北海道・登別",
      openingHours: "全天開放（溫泉街 09:00 – 20:00）",
      crowdLevel: "moderate",
      localRatioPercent: 58,
      mustTry: ["火山地熱冒煙步道", "天然足湯泡腳體驗"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 200,
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/8/8c/Jigokudani_hotspring_in_Nagano_Japan_001.jpg",
      description:
        "從札幌南下往函館途中的超震撼火山地貌！沿木棧道近距離欣賞滾燙硫磺泉湧出，順走大湯沼川天然足湯，是非常有記憶點的地理活教室。",
      accessInfo: "札幌搭 JR 北斗特急約 75 分鐘至「登別站」，轉道南巴士 15 分鐘。",
      bestVisitTime: "上午 09:30 – 11:30。",
      insiderTip: "記得帶一條小毛巾，泡完大湯沼川天然足湯可以擦腳！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=登別地獄谷",
    },
    {
      id: "cts-13",
      name: "洞爺湖畔遊船 & 夏季夜間花火",
      category: "attraction",
      area: "北海道・洞爺湖",
      openingHours: "08:30 – 21:00（夏季每晚 20:45 煙火）",
      crowdLevel: "low",
      localRatioPercent: 64,
      mustTry: ["中島遊覽船餵海鷗", "湖畔第一排看夏季花火"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 380,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/130922_Lake_Toya_Toyako_Hokkaido_Japan03s3.jpg/960px-130922_Lake_Toya_Toyako_Hokkaido_Japan03s3.jpg",
      description:
        "湛藍火山口湖泊搭配羊蹄山倒影美如明信片！4 月底至 10 月底每晚湖面施放 20 分鐘夏季煙火，全家坐在湖邊吹晚風看煙火超難忘。",
      accessInfo: "JR「洞爺站」轉巴士約 20 分鐘至洞爺湖溫泉街。",
      bestVisitTime: "下午搭船遊湖，留到晚上 20:45 看花火。",
      insiderTip: "溫泉街的「岡田屋」白色紅豆湯與「望羊蹄」漢堡排超受歡迎！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=洞爺湖溫泉",
    },
    {
      id: "cts-14",
      name: "函館山纜車 × 世界三大百萬夜景",
      category: "attraction",
      area: "北海道・函館",
      openingHours: "10:00 – 22:00",
      crowdLevel: "high",
      localRatioPercent: 46,
      mustTry: ["雙海灣沙漏形百萬夜景", "金森紅磚倉庫夕陽散步"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 420,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/View_from_Mount_Hakodate_Japan01o.jpg/960px-View_from_Mount_Hakodate_Japan01o.jpg",
      description:
        "津輕海峽與函館灣夾出的獨特雙弧海岸線夜景，被譽為世界三大夜景之一！順遊函館後隔天即可直接從函館機場 (HKD) 飛往大阪伊丹 (ITM)。",
      accessInfo: "函館市電「十字街站」步行 10 分鐘至纜車山麓站。",
      bestVisitTime: "日落前 45 分鐘卡位展望台，避開天黑後 1 小時的下山排隊潮。",
      insiderTip: "傍晚先逛山腳的「元町教堂群」與「八幡坂」再搭纜車上山最順路！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=函館山展望台",
    },
    {
      id: "cts-15",
      name: "函館朝市釣活烏賊 & 幸運小丑漢堡",
      category: "food",
      area: "北海道・函館站前",
      openingHours: "06:00 – 14:00（幸運小丑 10:00 – 22:00）",
      crowdLevel: "moderate",
      localRatioPercent: 66,
      mustTry: ["現釣現切透明活烏賊", "函館限定中華炸雞漢堡"],
      dietaryFriendly: ["不吃牛", "無堅果"],
      estimatedCostTwd: 450,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Hakodate_Morning_Market%2C_Hakodate_Asaichi%2C_Hakodate%2C_2014.jpg/960px-Hakodate_Morning_Market%2C_Hakodate_Asaichi%2C_Hakodate%2C_2014.jpg",
      description:
        "函館最強美食雙組合！早上帶青少年在朝市體驗親手釣活烏賊、現場做成晶瑩生魚片，中午再去吃只有函館才有的超人氣「幸運小丑漢堡」。",
      accessInfo: "JR「函館站」出站步行 2 分鐘即達朝市。",
      bestVisitTime: "早上 07:30 – 09:30 烏賊最活跳、排隊最短。",
      insiderTip: "幸運小丑漢堡必點招牌「中華炸雞漢堡」配「起司肉醬薯條」，份量超大 CP 值爆表！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=函館朝市",
    },
  ],
  大阪: [
    {
      id: "kix-1",
      name: "中崎町復古昭和選物與咖啡巷弄",
      category: "attraction",
      area: "大阪・梅田旁中崎町",
      openingHours: "11:00 – 19:00",
      crowdLevel: "low",
      localRatioPercent: 79,
      mustTry: ["古民家鬆餅", "獨立二手選物店"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮"],
      estimatedCostTwd: 380,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Osaka-subway-T19-Nakazakicho-station-platform.jpg/960px-Osaka-subway-T19-Nakazakicho-station-platform.jpg",
      description:
        "離繁華梅田只要步行 10 分鐘，卻藏著二戰前保留至今的木造老宅巷弄！滿滿文青古著店、獨立咖啡廳與手作甜點，青少年超愛在這裡挖寶拍街拍，避開心齋橋的壓迫感。",
      accessInfo: "大阪地鐵谷町線「中崎町站」2 號或 4 號出口即達。",
      bestVisitTime: "下午 13:00 – 16:30（多數小店中午過後陸續開門）。",
      insiderTip: "部分老屋店鋪只收現金，記得身上備好小額日幣鈔票！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=中崎町+大阪",
    },
    {
      id: "kix-2",
      name: "天滿市場在地立吞串炸 & 大阪燒",
      category: "food",
      area: "大阪・天滿",
      openingHours: "16:00 – 23:00",
      crowdLevel: "moderate",
      localRatioPercent: 88,
      mustTry: ["季節蔬菜串炸", "鮮蝦串炸", "現煎蔥燒"],
      dietaryFriendly: ["不吃牛", "無堅果"],
      reservationUrl: "https://tabelog.com/",
      estimatedCostTwd: 620,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Kushikatsu_Tanaka_America-Mura.jpg/960px-Kushikatsu_Tanaka_America-Mura.jpg",
      description:
        "大阪人下班真正會去的美食一級戰區！天滿商店街與周邊巷弄聚集數百家平價串炸、章魚燒與鐵板大阪燒，價格比道頓堀實惠許多、煙火氣十足。",
      accessInfo: "JR 大阪環狀線「天滿站」或地鐵「扇町站」步行 2 分鐘。",
      bestVisitTime: "17:30 剛開門時免排隊，4 人同行最容易找到有座位的鐵板店。",
      insiderTip: "記得大阪串炸經典禮儀：沾醬禁止二次回沾（現在多已改為淋醬瓶，更衛生安心）。",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=天満市場+大阪",
    },
    {
      id: "kix-3",
      name: "勝尾寺達摩祈福山林散策",
      category: "attraction",
      area: "大阪・箕面市",
      openingHours: "08:00 – 17:00",
      crowdLevel: "moderate",
      localRatioPercent: 62,
      mustTry: ["滿山可愛達摩拍照", "限定勝利達摩御守"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 150,
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/3/34/Katsuoji-daruma.jpg",
      description:
        "以「勝運祈福」聞名的千年山寺，整個寺院的石階、橋柱與山林間擺滿數以千計的小達摩，視覺超療癒！非常適合帶青少年來求學業、比賽或人生目標順利，園區還有集章明信片互動超好玩。",
      accessInfo: "地鐵御堂筋線直通北大阪急行至「箕面萱野站」，轉乘公車約 20 分鐘直達。",
      bestVisitTime: "早上 08:30 – 10:30（山林涼爽且光線柔和好拍）。",
      insiderTip: "入園門票附贈 6 關集章明信片，走完一圈蓋滿 6 個章會合成超精美插畫紀念卡！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=勝尾寺+大阪",
    },
    {
      id: "kix-4",
      name: "木津卸賣市場晨間食堂（比黑門更在地）",
      category: "food",
      area: "大阪・大國町",
      openingHours: "06:00 – 13:00（週三公休）",
      crowdLevel: "low",
      localRatioPercent: 84,
      mustTry: ["新鮮季節水果", "炭烤鰻魚飯／海鮮丼"],
      dietaryFriendly: ["不吃牛", "不吃豬", "無堅果"],
      estimatedCostTwd: 550,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Kuromon_Ichiba_Market_at_Lalaport_Kadoma2.jpg/960px-Kuromon_Ichiba_Market_at_Lalaport_Kadoma2.jpg",
      description:
        "大阪在地廚師採購食材的真實批發市場！少了黑門市場的高觀光溢價，能用實惠價格吃到超厚切鰻魚飯、海鮮丼與當季水蜜桃、麝香葡萄。",
      accessInfo: "大阪地鐵御堂筋線／四橋線「大國町站」1 號出口步行 3 分鐘。",
      bestVisitTime: "早上 07:30 – 09:30（熱門食堂 11 點後常售完）。",
      insiderTip: "出發前務必確認休市日（週三與週日大多休息），避免撲空！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=大阪木津卸売市場",
    },
    {
      id: "kix-5",
      name: "日本環球影城 USJ（任天堂／哈利波特）",
      category: "attraction",
      area: "大阪・此花區",
      openingHours: "08:30 – 21:00（依官方日曆浮動）",
      crowdLevel: "high",
      localRatioPercent: 54,
      mustTry: ["超級任天堂世界瑪利歐賽車", "哈利波特奶油啤酒"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      reservationUrl: "https://www.usj.co.jp/web/zh/tw",
      estimatedCostTwd: 2100,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Illuminated_Tenn%C5%8Dji_Park_and_Abeno_Harukas%2C_November_2015%2C_Osaka.jpg/960px-Illuminated_Tenn%C5%8Dji_Park_and_Abeno_Harukas%2C_November_2015%2C_Osaka.jpg",
      description:
        "親子（青少年）關西行必排高能一整天！從超級任天堂世界、咚奇剛國度到哈利波特魔法世界，沉浸感與刺激度滿分。",
      accessInfo: "JR 夢咲線「環球城站」步行 3 分鐘。",
      bestVisitTime: "開園前 45 分鐘抵達排隊，一入園馬上用官方 App 抽任天堂整理券。",
      insiderTip: "4 人同行建議提早 2 個月買好門票，若預算允許加購快速通關可省下 4 小時排隊！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Universal+Studios+Japan",
    },
    {
      id: "kix-6",
      name: "大阪海遊館 & 天保山摩天輪",
      category: "attraction",
      area: "大阪・港區天保山",
      openingHours: "10:00 – 20:00",
      crowdLevel: "moderate",
      localRatioPercent: 60,
      mustTry: ["太平洋巨型鯨鯊水槽", "海港夕陽摩天輪"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      reservationUrl: "https://www.kaiyukan.com/language/chinese_traditional/",
      estimatedCostTwd: 580,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Octopus_sinensis_%28Osaka_Aquarium_KAIYUKAN%29.jpg/960px-Octopus_sinensis_%28Osaka_Aquarium_KAIYUKAN%29.jpg",
      description:
        "世界最大級室內水族館之一，7 月炎夏吹冷氣看超巨型鯨鯊、企鵝與海豹悠游超療癒，旁邊天保山美食街有復古「浪花美食橫丁」。",
      accessInfo: "大阪地鐵中央線「大阪港站」1 號出口步行 5 分鐘。",
      bestVisitTime: "平日上午 10:00 或傍晚 17:00 後看夜間點燈水槽。",
      insiderTip: "官網提前線上購票指定時段入場，不用現場大排長龍！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=大阪海遊館",
    },
    {
      id: "kix-7",
      name: "大阪城公園 & 天守閣歷史散策",
      category: "attraction",
      area: "大阪・中央區",
      openingHours: "09:00 – 17:00（公園全天開放）",
      crowdLevel: "moderate",
      localRatioPercent: 52,
      mustTry: ["天守閣 8 樓全景展望", "護城河御座船體驗"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 150,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Osaka_Castle_Outer_Moat_and_Osaka_Business_Park%2C_November_2016.jpg/960px-Osaka_Castle_Outer_Moat_and_Osaka_Business_Park%2C_November_2016.jpg",
      description:
        "豐臣秀吉時代的象徵名城，護城河巨石城牆氣勢磅礴。城內展覽結合戰國歷史與互動模型，旁邊 JO-TERRACE 也有超多質感咖啡餐廳。",
      accessInfo: "JR 環狀線「大阪城公園站」或地鐵「谷町四丁目站」步行 10 分鐘。",
      bestVisitTime: "早上 09:00 開門即登城，避開中午酷暑。",
      insiderTip: "不想走太多路可以搭園內可愛電動小火車「Road Train」直達天守閣入口！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=大阪城天守閣",
    },
    {
      id: "kix-8",
      name: "梅田藍天大廈空中庭園展望台",
      category: "attraction",
      area: "大阪・梅田",
      openingHours: "09:30 – 22:30",
      crowdLevel: "moderate",
      localRatioPercent: 56,
      mustTry: ["360 度無玻璃遮蔽露天屋頂", "發光星空步道"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 380,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Umeda_Sky_Building%2C_Osaka%2C_November_2016_-02.jpg/960px-Umeda_Sky_Building%2C_Osaka%2C_November_2016_-02.jpg",
      description:
        "獲選世界代表性建築的雙塔奇觀！搭乘高空透明電扶梯登上 173 公尺露天屋頂，傍晚吹風俯瞰淀川夕陽與大阪百萬夜景超震撼。",
      accessInfo: "JR「大阪站」或阪急「梅田站」步行約 9 分鐘。",
      bestVisitTime: "傍晚 18:00 上樓一次看夕陽與夜景。",
      insiderTip: "地下一樓「瀧見小路」重現昭和懷舊美食街，看完夜景可直接吃喝豚排或大阪燒！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=梅田藍天大廈",
    },
    {
      id: "kix-9",
      name: "心齋橋 & 美國村潮流古著街區",
      category: "attraction",
      area: "大阪・心齋橋／難波",
      openingHours: "11:00 – 21:00",
      crowdLevel: "high",
      localRatioPercent: 58,
      mustTry: ["PARCO 動漫潮玩樓層（吉卜力／寶可夢）", "美國村街頭古著與球鞋"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 450,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Shinsaibashi_Suji_Shopping_Street_Osaka_Japan_by_Don_Ramey_Logan.jpg/960px-Shinsaibashi_Suji_Shopping_Street_Osaka_Japan_by_Don_Ramey_Logan.jpg",
      description:
        "青少年天堂！心齋橋 PARCO 集結寶可夢中心、吉卜力、Jump Shop 等熱門 IP，過馬路到美國村更能逛滿街潮牌、滑板店與塗鴉街拍。",
      accessInfo: "地鐵御堂筋線「心齋橋站」直結。",
      bestVisitTime: "平日 11:00 – 15:00 逛街品質最好。",
      insiderTip: "心齋橋大丸百貨 9 樓的寶可夢中心與任天堂旗艦店可一次逛完，記得帶護照免稅！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=心齋橋PARCO",
    },
    {
      id: "kix-10",
      name: "道頓堀運河夜景 & 在地章魚燒名店",
      category: "food",
      area: "大阪・道頓堀",
      openingHours: "11:00 – 23:00",
      crowdLevel: "high",
      localRatioPercent: 44,
      mustTry: ["現煎外酥內軟章魚燒（Wanaka／甲賀流）", "跑跑人看板夜景合照"],
      dietaryFriendly: ["不吃牛", "不吃豬", "無堅果"],
      estimatedCostTwd: 320,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Honkeohtako%27s_takoyaki%2C_Osaka%3B_December_2013_%2807%29.jpg/960px-Honkeohtako%27s_takoyaki%2C_Osaka%3B_December_2013_%2807%29.jpg",
      description:
        "大阪最具代表性的霓虹運河夜色！避開地雷觀光店，直攻在地人認可的「章魚燒道樂 Wanaka」與法善寺橫丁老店，感受關西獨有活力。",
      accessInfo: "地鐵「難波站」14 號出口步行 3 分鐘。",
      bestVisitTime: "晚間 19:30 – 21:00 運河倒影最美。",
      insiderTip: "想拍跑跑人看板不用在戎橋上人擠人，走到橋下河岸步道角度更開闊！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=道頓堀+わなか",
    },
    {
      id: "kix-11",
      name: "新世界通天閣 & 巨型滑梯體驗",
      category: "attraction",
      area: "大阪・新世界",
      openingHours: "10:00 – 20:00",
      crowdLevel: "moderate",
      localRatioPercent: 62,
      mustTry: ["TOWER SLIDER 60 公尺高速旋轉滑梯", "昭和霓虹復古街景"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 280,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Night_of_Tsutenkaku_%26_Shinsekai_Osaka_2026-11.jpg/960px-Night_of_Tsutenkaku_%26_Shinsekai_Osaka_2026-11.jpg",
      description:
        "充滿浮誇立體招牌的大阪懷舊下町！通天閣新增超刺激的「TOWER SLIDER」10 秒俯衝透明溜滑梯，青少年玩完絕對尖叫大笑。",
      accessInfo: "地鐵堺筋線「惠美須町站」3 號出口步行 3 分鐘。",
      bestVisitTime: "傍晚 16:30 先玩滑梯，接著看點燈後的新世界街景。",
      insiderTip: "玩滑梯建議穿長褲、不要帶帽子，並可順遊隔壁天王寺動物園或阿倍野。",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=通天閣",
    },
    {
      id: "kix-12",
      name: "阿倍野 HARUKAS 300 展望台 & 天王寺美食",
      category: "attraction",
      area: "大阪・天王寺",
      openingHours: "09:00 – 22:00",
      crowdLevel: "moderate",
      localRatioPercent: 66,
      mustTry: ["300 公尺高空落地玻璃景觀", "近鐵百貨地下美食街"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 380,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Illuminated_Tenn%C5%8Dji_Park_and_Abeno_Harukas%2C_November_2015%2C_Osaka.jpg/960px-Illuminated_Tenn%C5%8Dji_Park_and_Abeno_Harukas%2C_November_2015%2C_Osaka.jpg",
      description:
        "關西第一高樓摩天展望台，58 樓還有挑高空中庭園咖啡座可以吹著冷氣看大阪平原全景，樓下百貨與 Q's Mall 超好逛。",
      accessInfo: "JR／地鐵「天王寺站」直結。",
      bestVisitTime: "晴朗傍晚 17:30 – 19:30。",
      insiderTip: "天王寺站本身就有 JR HARUKA 直達關西機場，最後一天住或逛這裡超順！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=阿倍野HARUKAS",
    },
    {
      id: "kix-13",
      name: "京都嵐山竹林小徑 & 渡月橋半日遊",
      category: "attraction",
      area: "關西・京都嵐山（大阪出發 45 分）",
      openingHours: "全天開放（商店街 09:30 – 17:30）",
      crowdLevel: "high",
      localRatioPercent: 42,
      mustTry: ["清晨無人竹林秘境", "% Arabica 渡月橋景觀咖啡"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 450,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Bamboo_Forest%2C_Arashiyama%2C_Kyoto%2C_Japan.jpg/960px-Bamboo_Forest%2C_Arashiyama%2C_Kyoto%2C_Japan.jpg",
      description:
        "從大阪梅田搭阪急電車不到 1 小時就能切換到古都山水！漫步高聳翠綠的嵐山竹林、天龍寺與渡月橋，還可體驗嵐山小火車。",
      accessInfo: "阪急「大阪梅田站」搭京都線於桂站轉乘至「嵐山站」約 50 分鐘。",
      bestVisitTime: "早上 08:00 前抵達竹林小徑（9:30 後人潮暴增）。",
      insiderTip: "想搭嵯峨野嵐山小火車務必提早 1 個月於官網預訂 5 號透明富貴號車廂！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=嵐山竹林小徑",
    },
    {
      id: "kix-14",
      name: "臨空城 Rinku Premium Outlets 返程採買",
      category: "attraction",
      area: "大阪・臨空城（關西機場前一站）",
      openingHours: "10:00 – 20:00",
      crowdLevel: "moderate",
      localRatioPercent: 60,
      mustTry: ["海景大型 Outlet 運動潮牌掃貨", "離機場僅 1 站最後衝刺"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 500,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Rinku_premium_outlets01s3200.jpg/960px-Rinku_premium_outlets01s3200.jpg",
      description:
        "距離關西機場只有一站電車（5 分鐘）的海景美式 Outlet！超過 250 個品牌（Nike、Adidas、Beams、Polo 等），最後一天回台前先寄放行李掃貨超完美。",
      accessInfo: "南海電鐵／JR「臨空城站」步行 6 分鐘。",
      bestVisitTime: "返程日上午 10:00 開門直接開逛，逛完直接搭一站到機場。",
      insiderTip: "車站與 Outlet 內都有大型投幣寄物櫃，先拿護照去服務中心領外國人折價券！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Rinku+Premium+Outlets",
    },
  ],
  東京: [
    {
      id: "tyo-1",
      name: "谷中銀座老街 & 晨間散策",
      category: "attraction",
      area: "東京・日暮里／谷中",
      openingHours: "08:00 – 18:00（部分店鋪週一休）",
      crowdLevel: "low",
      localRatioPercent: 82,
      mustTry: ["現炸手工可樂餅", "老屋焙茶霜淇淋"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮"],
      estimatedCostTwd: 300,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Yanaka_Ginza_2.jpg/960px-Yanaka_Ginza_2.jpg",
      description:
        "保留下町昭和風情的貓咪商店街，走下「夕陽階梯」就能感受東京難得的慢步調與職人老店魅力。",
      accessInfo: "JR 山手線「日暮里站」西口步行 5 分鐘。",
      bestVisitTime: "下午 15:00 – 17:30（順便欣賞夕陽階梯日落）。",
      insiderTip: "周邊多數小吃店需在店門口吃完再走，避免邊走邊吃喔。",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=谷中銀座商店街",
    },
    {
      id: "tyo-2",
      name: "清澄白河職人手沖咖啡聚落",
      category: "food",
      area: "東京・清澄白河",
      openingHours: "09:00 – 17:30",
      crowdLevel: "moderate",
      localRatioPercent: 74,
      mustTry: ["淺焙單品手沖", "季節水果布丁"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 320,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Japanese_drip_coffee.jpg/960px-Japanese_drip_coffee.jpg",
      description:
        "東京最著名的烘焙咖啡一級戰區，由倉庫改建的挑高咖啡館林立，搭配清澄庭園散步超愜意。",
      accessInfo: "半藏門線／大江戶線「清澄白河站」步行 5 分鐘。",
      bestVisitTime: "平日上午 09:30 – 11:30。",
      insiderTip: "除了 Blue Bottle，周邊的 Arise Coffee 與 Koffee Mameya 更受咖啡迷推崇。",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=清澄白河+咖啡",
    },
    {
      id: "tyo-3",
      name: "吉祥寺巷弄炭火燒鳥居酒屋",
      category: "food",
      area: "東京・吉祥寺口琴橫丁",
      openingHours: "17:00 – 23:00",
      crowdLevel: "moderate",
      localRatioPercent: 86,
      mustTry: ["塩烤土雞腿串", "明太子玉子燒", "自家製梅酒"],
      dietaryFriendly: ["不吃牛", "不吃豬", "無堅果"],
      reservationUrl: "https://tabelog.com/",
      estimatedCostTwd: 850,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Cooking_yakitori.jpg/960px-Cooking_yakitori.jpg",
      description:
        "連續多年獲選東京人最想居住街區，傍晚點燈後的口琴橫丁充滿在地燒鳥香氣與親切小店。",
      accessInfo: "JR 中央線「吉祥寺站」北口步行 2 分鐘。",
      bestVisitTime: "17:30 剛營業時最容易入座。",
      insiderTip: "帶青少年建議選擇禁菸座位區或可線上預訂的家庭友善串燒店。",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=吉祥寺+ハモニカ横丁",
    },
  ],
  首爾: [
    {
      id: "icn-1",
      name: "聖水洞設計師選物與烘焙街區",
      category: "attraction",
      area: "首爾・聖水洞",
      openingHours: "11:00 – 21:00",
      crowdLevel: "moderate",
      localRatioPercent: 76,
      mustTry: ["海鹽奶油可頌", "香氛快閃店"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮"],
      estimatedCostTwd: 420,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Snowy_shopping_street_in_Seongsu-dong.jpg/960px-Snowy_shopping_street_in_Seongsu-dong.jpg",
      description:
        "有「首爾布魯克林」之稱的紅磚老工廠文創區，匯集最新潮流快閃店、設計師潮牌與人氣鹽可頌。",
      accessInfo: "地鐵 2 號線「聖水站」3 號或 4 號出口步行 5 分鐘。",
      bestVisitTime: "平日 11:30 – 15:00。",
      insiderTip: "熱門快閃店可先用 Naver Map 查看現場候位情況。",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Seongsu-dong+Seoul",
    },
    {
      id: "icn-2",
      name: "乙支路老字號韓式人蔘雞湯",
      category: "food",
      area: "首爾・乙支路",
      openingHours: "11:00 – 21:30",
      crowdLevel: "moderate",
      localRatioPercent: 84,
      mustTry: ["濃郁紫蘇蔘雞湯", "爽脆蘿蔔泡菜"],
      dietaryFriendly: ["不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 460,
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/9/9e/Korean_soup-Samgyetang-13.jpg",
      description:
        "湯頭醇厚溫潤、全雞燉到用筷子一撥就骨肉分離，搭配糯米與人蔘香氣，老少咸宜超補元氣。",
      accessInfo: "地鐵 2/3 號線「乙支路三街站」步行 5 分鐘。",
      bestVisitTime: "11:30 或 14:00 避開上班族午餐潮。",
      insiderTip: "怕太燙可先將雞肉夾到小碟沾鹽巴胡椒吃，湯頭更鮮甜！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Samgyetang+Euljiro+Seoul",
    },
  ],
  曼谷: [
    {
      id: "bkk-1",
      name: "Ari 文青巷弄咖啡與設計小店",
      category: "attraction",
      area: "曼谷・Ari 區",
      openingHours: "09:30 – 20:00",
      crowdLevel: "low",
      localRatioPercent: 80,
      mustTry: ["泰式手標特調拿鐵", "芒果糯米飯"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮"],
      estimatedCostTwd: 260,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Mango_Sticky_Rice_and_Thai_Milk_tea.jpg/960px-Mango_Sticky_Rice_and_Thai_Milk_tea.jpg",
      description:
        "綠蔭滿滿的曼谷質感住宅文青區，充滿獨棟庭園咖啡廳與特色選物店，輕鬆避開觀光區喧囂。",
      accessInfo: "BTS 空鐵「Ari 站」3 號出口步行 4 分鐘。",
      bestVisitTime: "上午 10:00 – 13:00（天氣較涼爽）。",
      insiderTip: "搭配 BTS 移動完全不怕塞車！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Ari+Bangkok",
    },
    {
      id: "bkk-2",
      name: "朱拉隆功大學美食街（Banthat Thong）",
      category: "food",
      area: "曼谷・Siam 周邊",
      openingHours: "16:30 – 23:30",
      crowdLevel: "moderate",
      localRatioPercent: 83,
      mustTry: ["炭烤吐司牛奶冰", "泰式炒河粉／打拋雞"],
      dietaryFriendly: ["不吃牛", "無堅果"],
      estimatedCostTwd: 280,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Pad_Thai_in_Thai_Cooking_School_in_Sukhothai.jpg/960px-Pad_Thai_in_Thai_Cooking_School_in_Sukhothai.jpg",
      description:
        "曼谷在地大學生與年輕人最愛的宵夜美食一條街，米其林必比登平價小吃密度超高。",
      accessInfo: "BTS National Stadium 站步行約 10 分鐘或搭 Grab。",
      bestVisitTime: "傍晚 17:30 先開吃，避開 19:30 後人潮。",
      insiderTip: "熱門牛奶冰店可用 QueQ App 提前線上取號！",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Banthat+Thong+Road+Bangkok",
    },
  ],
};

const COMPANION_NOTES: Record<NonNullable<PoiSearchParams["companionType"]>, string> = {
  solo: "獨旅模式：安排高彈性單人友善吧檯餐廳與自由散策動線。",
  couple: "情侶模式：精選高顏值景觀咖啡、夕陽展望與浪漫晚餐預約點。",
  family: "親子（幼童）模式：控制每日步行量、避開長時間排隊並保留午休緩衝。",
  family_teens: "親子（青少年）模式：兼顧高互動景點、潮流逛街動線與高 CP 值飽足美食，行程充實有亮點。",
  seniors: "長輩模式：優先選有電梯地鐵站與平緩步道，中午安排舒適有座餐廳。",
};

function resolveCityKey(destination: string): string {
  if (/札幌|北海道|新千歲|CTS/i.test(destination)) return "札幌";
  if (/大阪|關西|KIX|京都|神戶/i.test(destination)) return "大阪";
  if (/首爾|韓國|ICN|GMP|釜山/i.test(destination)) return "首爾";
  if (/曼谷|泰國|BKK|清邁/i.test(destination)) return "曼谷";
  if (/東京|TYO|NRT|HND/i.test(destination)) return "東京";
  return destination;
}

function buildGenericCityPois(city: string): PoiItem[] {
  return [
    {
      id: `gen-${city}-1`,
      name: `${city} 歷史舊城區晨間散策`,
      category: "attraction",
      area: `${city}・舊城區`,
      openingHours: "08:00 – 18:00",
      crowdLevel: "low",
      localRatioPercent: 78,
      mustTry: ["在地特色點心", "老街職人咖啡"],
      dietaryFriendly: ["素食友善", "不吃牛", "不吃豬", "無海鮮", "無堅果"],
      estimatedCostTwd: 300,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Yanaka_Ginza_2.jpg/960px-Yanaka_Ginza_2.jpg",
      description: `深入 ${city} 最具生活感的舊城老街，避開觀光團主幹道，感受當地真實街景與建築魅力。`,
      accessInfo: `${city} 市中心地鐵或公車核心站步行 5–10 分鐘。`,
      bestVisitTime: "上午 08:30 – 11:00。",
      insiderTip: "建議放慢腳步探索巷弄獨立小店，常有意外驚喜！",
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${city} 舊城區`)}`,
    },
    {
      id: `gen-${city}-2`,
      name: `${city} 在地市場人氣食堂`,
      category: "food",
      area: `${city}・市中心`,
      openingHours: "11:00 – 21:00",
      crowdLevel: "moderate",
      localRatioPercent: 84,
      mustTry: ["當地招牌定食", "季節限定料理"],
      dietaryFriendly: ["不吃牛", "不吃豬", "無堅果"],
      estimatedCostTwd: 480,
      imageUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Cooking_yakitori.jpg/960px-Cooking_yakitori.jpg",
      description: `深受 ${city} 當地居民喜愛的市場人氣餐廳，食材新鮮、價格透明實惠。`,
      accessInfo: `${city} 市中心主要車站周邊步行可達。`,
      bestVisitTime: "11:30 或 17:30 避開用餐尖峰。",
      insiderTip: "可先於 Google Maps 查看最新照片菜單，點餐更安心。",
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${city} 美食 市場`)}`,
    },
  ];
}

function getPoisForCity(cityName: string, dietary: string[]): PoiItem[] {
  const key = resolveCityKey(cityName);
  const base = CITY_POI_DB[key] ?? buildGenericCityPois(cityName);
  const filtered = base.filter((item) => {
    if (item.category === "attraction" || dietary.length === 0) return true;
    return dietary.every((rule) => item.dietaryFriendly.includes(rule));
  });
  return filtered.length > 0 ? filtered : base;
}

export function mockSearchPoi(
  params: PoiSearchParams
): McpToolResponse<ExtendedPoiSearchResult> {
  const rawCities =
    params.destinations && params.destinations.length > 0
      ? params.destinations
      : [params.destination || "札幌"];
  const cities = Array.from(new Set(rawCities.map((c) => resolveCityKey(c))));
  const companion = params.companionType ?? "couple";
  const dietary = params.dietaryRestrictions ?? [];
  const totalDays = Math.min(14, Math.max(1, params.days || 5));

  // 合併所有停留城市的真實景點與美食卡片（完整保留，讓每天都能精準關聯深度圖文）
  const allItems: PoiItem[] = [];
  const cityPoiMap: Record<string, PoiItem[]> = {};
  for (const city of cities) {
    const items = getPoisForCity(city, dietary);
    cityPoiMap[city] = items;
    allItems.push(...items);
  }

  // 全行程精選 6 大必去亮點（跨城平均挑選，若含大阪必將 USJ 環球影城列為必去亮點）
  const highlightPoiIds: string[] = [];
  const perCityQuota = Math.max(1, Math.ceil(6 / cities.length));
  for (const city of cities) {
    const cItems = cityPoiMap[city] ?? [];
    const prioritized =
      city === "大阪"
        ? [
            ...cItems.filter((i) => i.id === "kix-5"),
            ...cItems.filter((i) => i.id !== "kix-5"),
          ]
        : cItems;
    for (const item of prioritized.slice(0, perCityQuota)) {
      if (highlightPoiIds.length < 6 && !highlightPoiIds.includes(item.id)) {
        highlightPoiIds.push(item.id);
      }
    }
  }
  for (const item of allItems) {
    if (highlightPoiIds.length >= 6) break;
    if (!highlightPoiIds.includes(item.id)) {
      highlightPoiIds.push(item.id);
    }
  }

  // 依城市數平分天數，多點行程自動插入跨城移動日，並為「每一天」挑選 6 項專屬推薦
  const dailyItinerary: DailyScheduleSlot[] = [];
  const daysPerCity = Math.max(1, Math.floor(totalDays / cities.length));

  for (let dayNum = 1; dayNum <= totalDays; dayNum++) {
    const cityIdx = Math.min(
      cities.length - 1,
      Math.floor((dayNum - 1) / daysPerCity)
    );
    const city = cities[cityIdx];
    const prevCity = cityIdx > 0 ? cities[cityIdx - 1] : null;
    const isTransferDay =
      cities.length > 1 &&
      cityIdx > 0 &&
      dayNum === cityIdx * daysPerCity + 1;

    const cityItems = cityPoiMap[city] ?? allItems;
    // 依序輪替每日焦點景點與美食，並組出該日專屬 6 項深度推薦（不重複）
    const cityDayOffset = dayNum - 1 - cityIdx * daysPerCity;
    const spot = cityItems[(cityDayOffset * 2) % cityItems.length];
    const food =
      cityItems.find(
        (i, idx) => i.category === "food" && idx >= cityDayOffset % cityItems.length && i.id !== spot.id
      ) ??
      cityItems.find((i) => i.category === "food" && i.id !== spot.id) ??
      cityItems[(cityDayOffset * 2 + 1) % cityItems.length];

    const dayPicks: string[] = [spot.id];
    if (!dayPicks.includes(food.id)) dayPicks.push(food.id);
    // 跨城移動日混合前城收尾＋新城開場；一般日挑選同城 6 項（景點＋美食均衡）
    const candidatePool =
      isTransferDay && prevCity
        ? [...(cityPoiMap[prevCity] ?? []).slice(-3), ...cityItems]
        : [
            ...cityItems.slice(cityDayOffset % cityItems.length),
            ...cityItems.slice(0, cityDayOffset % cityItems.length),
            ...allItems,
          ];
    for (const c of candidatePool) {
      if (dayPicks.length >= 6) break;
      if (!dayPicks.includes(c.id)) {
        dayPicks.push(c.id);
      }
    }
    const featuredPoiIds = dayPicks;

    const cityTransitDefault =
      city === "札幌"
        ? "札幌市區優先搭地鐵南北線／東西線（用手機 Suica/ICOCA 感應）；跨區至小樽或富良野搭 JR 北海道特急。"
        : city === "大阪"
          ? "大阪市區以地鐵御堂筋線／谷町線為主，搭配手機 ICOCA 或大阪周遊卡最省力。"
          : `${city} 市區建議使用當地交通 IC 卡搭乘地鐵與公車，避開尖峰時段塞車。`;

    const rainyBackupDefault =
      city === "札幌"
        ? "雨天備案：改逛札幌車站地下街（APIA / Stellar Place / 大丸百貨）或狸小路有頂棚商店街，全程不淋雨。"
        : city === "大阪"
          ? "雨天備案：改逛梅田地下街／LUCUA、心齋橋筋有頂棚商店街，或海遊館室內行程。"
          : `雨天備案：改訪 ${city} 車站共構大型商場、地下街或美術館等室內景點。`;

    const makeNavUrl = (place: string) =>
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}&travelmode=transit`;

    const dayMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
      `${city} ${spot.name}`
    )}&destination=${encodeURIComponent(`${city} ${food.name}`)}&travelmode=transit`;

    const dailyBudget = (spot.estimatedCostTwd ?? 350) + (food.estimatedCostTwd ?? 550) + 450;

    // 計算各景點出發與站間真實交通時間
    const getSpotTransit = (spotId: string, cityName: string) => {
      const map: Record<string, { toSpot: string; toLunch: string; toAfternoon: string; toDinner: string }> = {
        "cts-1": { toSpot: "🚇 地鐵東西線「大通 → 圓山公園」約 15 分（含步行）", toLunch: "🚇 地鐵東西線回大通／薄野約 18 分", toAfternoon: "🚶 步行逛狸小路／大通約 8 分", toDinner: "🚶 步行至晚餐餐廳約 10 分" },
        "cts-3": { toSpot: "🚆 JR 快速 Airport 號「札幌 → 南小樽」約 35 分", toLunch: "🚶 沿堺町通散步前往午餐約 12 分", toAfternoon: "🚶 步行至小樽運河＆倉庫群約 10 分", toDinner: "🚆 JR 快速返回札幌站＋地鐵約 48 分" },
        "cts-4": { toSpot: "🚗 自駕／包車（或 JR 薰衣草特急）往富良野約 2 小時", toLunch: "🚗 開車往美瑛／富良野市區用餐約 25 分", toAfternoon: "🚗 前往美瑛青池＆拼布之路約 30 分", toDinner: "🚗 返回札幌市區約 2 小時 10 分（建議 19:00 用餐）" },
        "cts-5": { toSpot: "🚇 地鐵東西線「大通 → 二十四軒」＋步行約 20 分", toLunch: "🚇 地鐵轉往市中心約 18 分", toAfternoon: "🚇 搭市電／地鐵前往下午景點約 20 分", toDinner: "🚶 步行前往晚餐約 10 分" },
        "cts-12": { toSpot: "🚆 JR 北斗特急「札幌 → 登別」＋巴士約 1 小時 35 分", toLunch: "🚶 步行至溫泉街用餐約 8 分", toAfternoon: "🚆 搭 JR 續往洞爺湖／市區約 50 分", toDinner: "🚶 步行至飯店或餐廳約 10 分" },
        "kix-1": { toSpot: "🚇 地鐵谷町線至「中崎町站」約 12 分", toLunch: "🚶 巷弄步行前往早午餐／咖啡約 6 分", toAfternoon: "🚶 步行往梅田商圈約 10 分", toDinner: "🚇 JR／地鐵往天滿或難波約 15 分" },
        "kix-3": { toSpot: "🚇 御堂筋線「梅田 → 箕面萱野」轉公車約 50 分", toLunch: "🚌 公車＋地鐵返回梅田／新大阪約 50 分", toAfternoon: "🚇 地鐵往心齋橋／梅田逛街約 15 分", toDinner: "🚇 地鐵前往晚餐街區約 12 分" },
        "kix-13": { toSpot: "🚆 阪急電車「大阪梅田 → 桂轉乘 → 嵐山」約 55 分", toLunch: "🚶 沿竹林步行至渡月橋周邊約 12 分", toAfternoon: "🚶 逛天龍寺與嵐山老街約 10 分", toDinner: "🚆 阪急電車返回大阪梅田約 55 分" },
      };
      return (
        map[spotId] ?? {
          toSpot: `🚇 搭 ${cityName} 地鐵／電車前往（約 20–25 分）`,
          toLunch: "🚶 周邊步行約 8–10 分",
          toAfternoon: `🚇 地鐵移動至下午街區（約 15–20 分）`,
          toDinner: `🚇 地鐵／步行前往晚餐餐廳（約 15 分）`,
        }
      );
    };

    // 大阪行程預設安排一整天「日本環球影城 USJ」（排在大阪第 2 天，避開抵達與返程日）
    const osakaDays = [];
    for (let d = 1; d <= totalDays; d++) {
      const cIdx = Math.min(cities.length - 1, Math.floor((d - 1) / daysPerCity));
      if (cities[cIdx] === "大阪") osakaDays.push(d);
    }
    const defaultUsjDay =
      osakaDays.length >= 3
        ? osakaDays[1]
        : osakaDays.length === 2
          ? osakaDays[0]
          : osakaDays[0];
    const isDefaultUsjDay = city === "大阪" && !isTransferDay && dayNum !== totalDays && dayNum === defaultUsjDay;

    if (dayNum === 1) {
      dailyItinerary.push({
        day: dayNum,
        city,
        theme: `抵達 ${city} · 輕量在地暖身`,
        morning: `機場快線進 ${city} 市區飯店寄放行李（約 40 分車程），整理裝備`,
        afternoon: `輕鬆造訪「${spot.name}」（在地人比例 ${spot.localRatioPercent}%）`,
        evening: `晚餐推薦「${food.name}」，必點：${food.mustTry.slice(0, 2).join("、")}`,
        companionNote: COMPANION_NOTES[companion],
        featuredPoiIds,
        timeline: [
          { time: "13:00", activity: `抵達 ${city} 機場與入境提領行李`, detail: "提前準備好 Visit Japan Web QR Code，入境＋領行李預估 50–60 分鐘。", navUrl: makeNavUrl(`${city} 機場`) },
          { time: "14:10", transitFromPrev: city === "札幌" ? "🚆 JR 快速 Airport 號（新千歲 → 札幌站）約 37 分" : `🚆 機場快線直達 ${city} 市區約 40 分`, activity: "抵達市區飯店辦理寄放行李", detail: "先寄放行李並確認周邊超商與地鐵出口位置。", estimatedCostTwd: 260, navUrl: makeNavUrl(`${city} 車站`) },
          { time: "15:20", transitFromPrev: "🚇 地鐵＋步行前往暖身景點約 20 分", activity: `暖身行程：${spot.name}`, detail: `營業時間 ${spot.openingHours}；必看／必試：${spot.mustTry.join("、")}。`, estimatedCostTwd: spot.estimatedCostTwd ?? 250, navUrl: makeNavUrl(`${city} ${spot.name}`) },
          { time: "18:15", transitFromPrev: "🚇 地鐵／步行前往晚餐餐廳約 18 分", activity: `首日晚餐：${food.name}`, detail: `在地人比例 ${food.localRatioPercent}%，必點 ${food.mustTry.join("、")}。`, estimatedCostTwd: food.estimatedCostTwd ?? 550, navUrl: makeNavUrl(`${city} ${food.name}`) },
        ],
        transitGuide: cityTransitDefault,
        estimatedDailyBudgetTwd: dailyBudget,
        proTip: "第一天已預留入境 1 小時與機場進市區 40 分鐘交通緩衝，避免排太滿。",
        rainyBackup: rainyBackupDefault,
        googleMapsUrl: dayMapsUrl,
      });
    } else if (isTransferDay && prevCity) {
      dailyItinerary.push({
        day: dayNum,
        city: `${prevCity} → ${city}`,
        theme: `跨城移動日：${prevCity} 飛往 ${city}`,
        morning: `${prevCity} 飯店退房、搭車至機場（約 40 分）辦理國內線報到`,
        afternoon: `搭乘國內線班機由 ${prevCity} 抵達 ${city}（飛行約 2 小時＋進市區 35 分）`,
        evening: `初探 ${city} 晚餐：「${food.name}」，必點：${food.mustTry[0]}`,
        companionNote: COMPANION_NOTES[companion],
        featuredPoiIds,
        timeline: [
          { time: "09:30", activity: `${prevCity} 飯店退房與最後伴手禮採買`, detail: "液體類與大件戰利品記得先裝進托運行李箱。" },
          { time: "10:40", transitFromPrev: "🚆 JR 快速 Airport 號（或函館市區巴士）往機場約 35–40 分", activity: `抵達 ${prevCity} 國內線航廈辦理報到`, detail: "日本國內線建議起飛前 60 分鐘抵達，新千歲機場國內線美食街超好逛！", navUrl: makeNavUrl(`${prevCity} 機場`) },
          { time: "13:00", transitFromPrev: "✈️ 國內線直飛（新千歲 CTS / 函館 HKD → 大阪伊丹 ITM）約 1 小時 40 分 – 2 小時", activity: `抵達 ${city} 機場提領行李`, detail: "飛伊丹機場 (ITM) 領行李與搭巴士動線超快！" },
          { time: "15:35", transitFromPrev: "🚌 伊丹機場利木津巴士直達梅田／難波約 30–35 分", activity: `抵達 ${city} 市區飯店 Check-in 休息`, detail: "4 人行李直接放巴士下層免扛樓梯，稍作休息後輕裝出門。", navUrl: makeNavUrl(`${city} 市中心`) },
          { time: "18:00", transitFromPrev: "🚇 大阪地鐵／步行前往晚餐約 15 分", activity: `${city} 首餐：${food.name}`, detail: `必點：${food.mustTry.join("、")}。`, estimatedCostTwd: food.estimatedCostTwd ?? 600, navUrl: makeNavUrl(`${city} ${food.name}`) },
        ],
        transitGuide: `若飛抵大阪伊丹機場 (ITM)，搭利木津巴士約 30 分鐘直達梅田／難波；飛抵關西機場 (KIX) 則搭南海電鐵 Rapi:t（38 分）或 JR HARUKA（35–50 分）。`,
        estimatedDailyBudgetTwd: 1100,
        proTip: "跨城日已計入前後機場接駁、安檢候機與 2 小時飛行時間，晚上只排市區輕鬆吃美食最剛好！",
        rainyBackup: rainyBackupDefault,
        googleMapsUrl: dayMapsUrl,
      });
    } else if (isDefaultUsjDay) {
      const usjFeatured = [
        "kix-5",
        ...featuredPoiIds.filter((id) => id !== "kix-5"),
      ].slice(0, 6);
      dailyItinerary.push({
        day: dayNum,
        city: "大阪",
        theme: "日本環球影城 USJ 全日狂歡（任天堂／哈利波特）",
        morning: "07:45 搭 JR 夢咲線（約 15–20 分）搶先抵達 USJ，入園抽任天堂整理券",
        afternoon: "暢玩超級任天堂世界、哈利波特魔法世界與好萊塢雲霄飛車",
        evening: "19:00 環球城步行街晚餐，搭 JR 返回市區飯店（約 20 分）",
        companionNote: COMPANION_NOTES[companion],
        featuredPoiIds: usjFeatured,
        timeline: [
          { time: "07:45", transitFromPrev: "🚆 JR 環狀線轉夢咲線「大阪 → 環球城站」約 15 分＋步行 5 分", activity: "抵達日本環球影城 USJ 提早排隊入園", detail: "開園前 45 分鐘抵達最有利，一過閘門立刻用 USJ 官方 App 抽超級任天堂世界整理券！", estimatedCostTwd: 2100, navUrl: makeNavUrl("Universal Studios Japan") },
          { time: "09:30", transitFromPrev: "🚶 園區內步行至超級任天堂世界約 10 分", activity: "超級任天堂世界 & 奇諾比奧咖啡店", detail: "必玩瑪利歐賽車、咚奇剛瘋狂礦車與能量手環互動挑戰，青少年絕對玩瘋！", estimatedCostTwd: 550 },
          { time: "13:30", transitFromPrev: "🚶 園區內步行至哈利波特園區約 8 分", activity: "哈利波特魔法世界 & 禁忌之旅", detail: "必喝無酒精奶油啤酒，順逛活米村魔杖互動區。", estimatedCostTwd: 320 },
          { time: "16:30", transitFromPrev: "🚶 步行至好萊塢／小小兵／侏羅紀區約 8 分", activity: "飛天翼龍／好萊塢美夢 & 伴手禮掃貨", detail: "傍晚排隊時間通常縮短，可二刷熱門設施並順便辦園區免稅。", estimatedCostTwd: 300 },
          { time: "19:15", transitFromPrev: "🚶 離園步行 3 分至 Universal CityWalk（回市區 JR 約 20 分）", activity: "Universal CityWalk 晚餐與輕鬆返程", detail: "園區外有大阪章魚燒博物館、Shake Shack、豬排與拉麵，吃完直接搭 JR 回飯店。", estimatedCostTwd: 500, navUrl: makeNavUrl("Universal CityWalk Osaka") },
        ],
        transitGuide: "從梅田（JR 大阪站）搭直通車約 12 分鐘直達「環球城站」；從難波搭阪神難波線至西九條轉 JR 夢咲線約 25 分鐘。",
        estimatedDailyBudgetTwd: 3770,
        proTip: "大阪親子（青少年）必排王牌行程！4 人同行建議提早 2 個月買票，並先在台灣裝好 USJ 官方 App 綁定 4 張門票 QR Code。",
        rainyBackup: "USJ 大多數王牌設施（瑪利歐賽車、哈利波特禁忌之旅、小小兵、名偵探柯南 4D）皆為室內，備好輕便雨衣照樣玩得超盡興！",
        googleMapsUrl: makeNavUrl("Universal Studios Japan"),
      });
    } else if (dayNum === totalDays) {
      dailyItinerary.push({
        day: dayNum,
        city,
        theme: `${city} 伴手禮採買 · 從容返程`,
        morning: `飯店退房寄放行李，順逛周邊百貨或臨空城 Outlet（離機場 5 分鐘）`,
        afternoon: `搭機場特快（約 40–50 分）提前 2.5 小時抵達 ${city} 機場辦理登機與退稅`,
        evening: `滿載而歸搭機返台`,
        companionNote: COMPANION_NOTES[companion],
        featuredPoiIds,
        timeline: [
          { time: "09:30", activity: "飯店退房與行李秤重確認", detail: "確認免稅消耗品密封袋未拆封，行動電源全數手提登機。" },
          { time: "10:30", transitFromPrev: city === "大阪" ? "🚆 南海電鐵往「臨空城站」約 35 分（或留市區百貨 10 分）" : "🚇 地鐵往車站共構百貨約 15 分", activity: "最後補貨與輕鬆早午餐", detail: "藥妝、零食或臨空城 Outlet 最後衝刺，車站內皆有大型寄物櫃。", estimatedCostTwd: 450, navUrl: makeNavUrl(city === "大阪" ? "Rinku Premium Outlets" : `${city} 車站 百貨`) },
          { time: "13:15", transitFromPrev: city === "大阪" ? "🚆 臨空城站 → 關西機場僅 1 站（5 分鐘）；市區直達約 40–50 分" : `🚆 機場特快前往 ${city} 國際航廈約 40 分`, activity: `抵達 ${city} 國際航廈辦理托運與退稅`, detail: "建議提早 2.5–3 小時抵達，預留排隊過安檢時間。", estimatedCostTwd: 320, navUrl: makeNavUrl(`${city} 國際機場`) },
          { time: "16:00", activity: "免稅店最後採買並登機返台", detail: "白色戀人、ROYCE、薯條三兄弟等熱門零食也可於出境免稅店一次購足。" },
        ],
        transitGuide: cityTransitDefault,
        estimatedDailyBudgetTwd: 900,
        proTip: "護照與退稅單據集中在同一個隨身透明夾，過海關與登機門最不會手忙腳亂。",
        rainyBackup: "回程日可直接在車站共構百貨或機場航廈內購物用餐，完全不受天氣影響。",
        googleMapsUrl: `https://www.google.com/maps/search/${encodeURIComponent(`${city} 機場`)}`,
      });
    } else {
      const tr = getSpotTransit(spot.id, city);
      const isLongExcursion = spot.id === "cts-4" || spot.id === "cts-12";
      dailyItinerary.push({
        day: dayNum,
        city,
        theme: `${spot.area} 深度散策 × 在地美食`,
        morning: `08:30 出發前往「${spot.name}」（${tr.toSpot.replace(/^[^\s]+\s/, "")}）`,
        afternoon: `漫步 ${spot.area} 特色街區與咖啡店，計入往返交通留足休息緩衝`,
        evening: `晚餐推薦「${food.name}」，必點：${food.mustTry.slice(0, 2).join("、")}`,
        companionNote: COMPANION_NOTES[companion],
        featuredPoiIds,
        timeline: [
          { time: "08:30", transitFromPrev: tr.toSpot, activity: `錯峰造訪：${spot.name}`, detail: `營業時間 ${spot.openingHours}；早點出發拍照人少！必體驗：${spot.mustTry.join("、")}。`, estimatedCostTwd: spot.estimatedCostTwd ?? 350, navUrl: makeNavUrl(`${city} ${spot.name}`) },
          { time: isLongExcursion ? "12:30" : "12:00", transitFromPrev: tr.toLunch, activity: `${spot.area} 周邊人氣午餐`, detail: "已預留移動時間，建議錯開尖峰用餐，4 人同行較不用久候。", estimatedCostTwd: 420, navUrl: makeNavUrl(`${spot.area} 美食`) },
          { time: isLongExcursion ? "14:15" : "14:00", transitFromPrev: tr.toAfternoon, activity: `${spot.area} 街區探索與自由逛街`, detail: "安排潮流選物、甜點午茶或特色體驗，青少年也能各自逛得盡興。", estimatedCostTwd: 350, navUrl: makeNavUrl(`${spot.area}`) },
          { time: isLongExcursion ? "19:00" : "18:00", transitFromPrev: tr.toDinner, activity: `晚餐推薦：${food.name}`, detail: `在地人比例 ${food.localRatioPercent}%；必點：${food.mustTry.join("、")}。${food.reservationUrl ? "建議提前線上訂位。" : ""}`, estimatedCostTwd: food.estimatedCostTwd ?? 600, navUrl: makeNavUrl(`${city} ${food.name}`) },
        ],
        transitGuide: cityTransitDefault,
        estimatedDailyBudgetTwd: dailyBudget,
        proTip: `${COMPANION_NOTES[companion]} 本日時間軸已預先計入各站交通時間，轉乘從容不趕場。`,
        rainyBackup: rainyBackupDefault,
        googleMapsUrl: dayMapsUrl,
      });
    }
  }

  return {
    server: "mcp-server-local-poi",
    tool: "search_poi_and_food",
    mode: "mock",
    retrievedAt: new Date().toISOString(),
    sources: [
      {
        title: "Google Maps Places API (Mock)",
        url: "https://maps.google.com/",
        provider: "Google Maps",
      },
      {
        title: "Tabelog / Local Dining Index (Mock)",
        url: "https://tabelog.com/",
        provider: "Local Dining DB",
      },
    ],
    data: {
      destination: cities.join(" → "),
      companionType: companion,
      appliedDietaryFilters: dietary,
      highlightPoiIds,
      items: allItems,
      dailyItinerary,
    },
  };
}
