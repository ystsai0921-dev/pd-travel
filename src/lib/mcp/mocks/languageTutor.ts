import type {
  LanguageScenario,
  McpToolResponse,
  RoleplayTurnParams,
  RoleplayTurnResponse,
} from "../types";

export interface DestinationLanguagePreset {
  destination: string;
  langCode: "ja" | "ko" | "th" | "fr";
  langLabel: string;
  speechLocale: string;
}

export const DESTINATION_LANGUAGE_PRESETS: DestinationLanguagePreset[] = [
  { destination: "東京 / 大阪（日本）", langCode: "ja", langLabel: "旅遊日語 (JA)", speechLocale: "ja-JP" },
  { destination: "首爾 / 釜山（韓國）", langCode: "ko", langLabel: "旅遊韓語 (KO)", speechLocale: "ko-KR" },
  { destination: "曼谷 / 清邁（泰國）", langCode: "th", langLabel: "旅遊泰語 (TH)", speechLocale: "th-TH" },
  { destination: "巴黎（法國）", langCode: "fr", langLabel: "旅遊法語 (FR)", speechLocale: "fr-FR" },
];

export interface RichLanguageScenario extends LanguageScenario {
  category: "機場交通" | "餐飲購物" | "住宿緊急";
  quickRepliesEn: string[];
  quickRepliesLocal: Record<string, string[]>;
  starterByLang: Record<string, { text: string; romanization?: string; zh: string }>;
}

export const DEFAULT_LANGUAGE_SCENARIOS: RichLanguageScenario[] = [
  {
    id: "airport-checkin",
    title: "機場報到與選位",
    role: "航空公司地勤",
    category: "機場交通",
    difficulty: "beginner",
    languages: ["en", "ja", "ko", "th", "fr"],
    starterPromptEn: "Hi there! Passport please. Would you like a window or aisle seat?",
    starterPromptLocal: "いらっしゃいませ！パスポートをお願いします。窓側と通路側、どちらがよろしいですか？",
    quickRepliesEn: ["A window seat, please!", "Aisle seat, and just one carry-on."],
    quickRepliesLocal: {
      ja: ["窓側でお願いします！", "通路側がいいです。預け荷物は1つです。"],
      ko: ["창가 자리로 주세요!", "통로 쪽 자리 부탁드려요."],
      th: ["ขอที่นั่งริมหน้าต่างครับ/ค่ะ", "ขอริมทางเดินครับ/ค่ะ"],
      fr: ["Côté hublot, s'il vous plaît !", "Côté couloir, merci."],
    },
    starterByLang: {
      en: { text: "Hi there! Passport please. Would you like a window or aisle seat?", zh: "你好！請給我護照。想要靠窗還是靠走道呢？" },
      ja: { text: "いらっしゃいませ！パスポートをお願いします。窓側と通路側、どちらがよろしいですか？", romanization: "Irasshaimase! Pasupōto o onegaishimasu. Madogawa to tsūrogawa, dochira ga yoroshii desu ka?", zh: "您好！請出示護照。靠窗還是靠走道比較好呢？" },
      ko: { text: "안녕하세요! 여권 보여주시겠어요? 창가 자리와 통로 자리 중 어디가 좋으세요?", romanization: "Annyeonghaseyo! Yeogwon boyeojusigesseoyo? Changga jariwa tongno jari jung eodiga joeuseyo?", zh: "您好！可以看一下護照嗎？靠窗還是靠走道好呢？" },
      th: { text: "สวัสดีครับ ขอดูพาสปอร์ตหน่อยครับ อยากนั่งริมหน้าต่างหรือริมทางเดินครับ?", romanization: "Sawatdee khrap, kho du passport noi khrap. Yak nang rim natang rue rim thang doen khrap?", zh: "您好，請出示護照。想坐靠窗還是靠走道呢？" },
      fr: { text: "Bonjour ! Votre passeport, s'il vous plaît. Plutôt hublot ou couloir ?", zh: "您好！請出示護照。喜歡靠窗還是靠走道呢？" },
    },
  },
  {
    id: "customs-immigration",
    title: "海關入境盤問",
    role: "海關審查官",
    category: "機場交通",
    difficulty: "survival",
    languages: ["en", "ja", "ko", "th", "fr"],
    starterPromptEn: "Morning! What's the purpose of your visit, and how many days are you staying?",
    starterPromptLocal: "滞在目的と、何日間の予定か教えてください。",
    quickRepliesEn: ["Just sightseeing for 5 days.", "Tourism! Staying at a hotel in Shinjuku."],
    quickRepliesLocal: {
      ja: ["観光です。5日間の予定です。", "旅行で来ました！ホテルに泊まります。"],
      ko: ["관광하러 왔어요. 5일 동안 머물 거예요.", "여행이에요! 명동 호텔에 묵어요."],
      th: ["มาเที่ยวครับ/ค่ะ พัก 5 วัน", "มาท่องเที่ยวครับ/ค่ะ"],
      fr: ["Pour le tourisme, je reste 5 jours.", "En vacances ! Je dors à l'hôtel."],
    },
    starterByLang: {
      en: { text: "Morning! What's the purpose of your visit, and how many days are you staying?", zh: "早安！請問入境目的與預計停留幾天？" },
      ja: { text: "滞在目的と、何日間の予定か教えてください。", romanization: "Taizai mokuteki to, nan-nichikan no yotei ka oshiete kudasai.", zh: "請問停留目的與預計待幾天？" },
      ko: { text: "방문 목적이 무엇인가요? 며칠 동안 머무실 예정인가요?", romanization: "Bangmun mokjeogi mueosingayo? Myeochil dongan meomusil yejeongingayo?", zh: "請問訪問目的是什麼？預計停留幾天？" },
      th: { text: "มาทำอะไรครับ และจะพักกี่วันครับ?", romanization: "Ma tham arai khrap lae ja phak ki wan khrap?", zh: "請問來訪目的與預計停留幾天？" },
      fr: { text: "Bonjour. Quel est le motif de votre séjour et combien de jours restez-vous ?", zh: "您好，請問入境目的以及會停留幾天？" },
    },
  },
  {
    id: "restaurant-order",
    title: "餐廳點餐與客製化（去冰／不辣／過敏）",
    role: "餐廳服務生",
    category: "餐飲購物",
    difficulty: "beginner",
    languages: ["en", "ja", "ko", "th", "fr"],
    starterPromptEn: "Welcome in! Ready to order, or do you need a few more minutes?",
    starterPromptLocal: "ご注文はお決まりですか？おすすめは本日の定食ですよ！",
    quickRepliesEn: ["I'll have the house special, less spicy please.", "No ice in my iced tea, and I'm allergic to peanuts."],
    quickRepliesLocal: {
      ja: ["おすすめを1つください。氷なしでお願いします！", "辛さ控えめでできますか？"],
      ko: ["추천 메뉴 하나 주세요. 안 맵게 해주세요!", "얼음 빼고 주세요!"],
      th: ["เอาเมนูแนะนำ 1 ที่ครับ/ค่ะ ไม่เผ็ดนะครับ/คะ", "ไม่ใส่น้ำแข็งครับ/ค่ะ"],
      fr: ["Je prends le plat du jour, s'il vous plaît.", "Sans glaçons, merci !"],
    },
    starterByLang: {
      en: { text: "Welcome in! Ready to order, or do you need a few more minutes?", zh: "歡迎光臨！準備好點餐了嗎，還是再看一下菜單？" },
      ja: { text: "ご注文はお決まりですか？おすすめは本日の定食ですよ！", romanization: "Go-chūmon wa okimari desu ka? Osusume wa honjitsu no teishoku desu yo!", zh: "決定好要點什麼了嗎？今天推薦招牌定食喔！" },
      ko: { text: "주문하시겠어요? 오늘의 추천 메뉴가 정말 맛있어요!", romanization: "Jumunhasigesseoyo? Oneurui chucheon menyuga jeongmal masisseoyo!", zh: "要點餐了嗎？今天的推薦菜超好吃喔！" },
      th: { text: "พร้อมสั่งอาหารหรือยังครับ? วันนี้มีเมนูแนะนำอร่อยมากครับ", romanization: "Phrom sang ahan rue yang khrap? Wan ni mi menu naenam aroi mak khrap.", zh: "準備好點餐了嗎？今天的推薦料理超美味喔！" },
      fr: { text: "Bienvenue ! Vous êtes prêt à commander ou vous voulez encore un instant ?", zh: "歡迎！準備好點餐了嗎，還是需要再看一會兒？" },
    },
  },
  {
    id: "cafe-order",
    title: "咖啡廳客製化點單",
    role: "咖啡師",
    category: "餐飲購物",
    difficulty: "beginner",
    languages: ["en", "ja", "ko", "th", "fr"],
    starterPromptEn: "Hey! What can I get started for you? For here or to go?",
    starterPromptLocal: "こんにちは！ご注文をどうぞ。店内でお召し上がりですか？",
    quickRepliesEn: ["One iced oat milk latte to go, please!", "For here, and half sweet if possible."],
    quickRepliesLocal: {
      ja: ["アイスラテをテイクアウトでお願いします！", "店内で。甘さ控えめできますか？"],
      ko: ["아이스 아메리카노 테이크아웃이요!", "덜 달게 해주세요."],
      th: ["ลาเต้เย็นหวานน้อย 1 แก้ว กลับบ้านครับ/ค่ะ", "ทานที่นี่ครับ/ค่ะ"],
      fr: ["Un café crème à emporter, s'il vous plaît !", "Sur place, merci."],
    },
    starterByLang: {
      en: { text: "Hey! What can I get started for you? For here or to go?", zh: "嗨！今天想喝點什麼？內用還是外帶呢？" },
      ja: { text: "こんにちは！ご注文をどうぞ。店内でお召し上がりですか？", romanization: "Konnichiwa! Go-chūmon o dōzo. Tennai de omeshiagari desu ka?", zh: "你好！請問要點什麼？內用嗎？" },
      ko: { text: "어서 오세요! 무엇을 드릴까요? 드시고 가세요?", romanization: "Eoseo oseyo! Mueoseul deurilkkayo? Deusigo gaseyo?", zh: "歡迎光臨！想喝什麼呢？內用嗎？" },
      th: { text: "สวัสดีครับ รับเครื่องดื่มอะไรดีครับ ทานนี่หรือกลับบ้านครับ?", romanization: "Sawatdee khrap, rap khrueangduem arai di khrap, than ni rue klap ban khrap?", zh: "你好！想點什麼飲料？內用還是外帶？" },
      fr: { text: "Bonjour ! Qu'est-ce qui vous ferait plaisir ? Sur place ou à emporter ?", zh: "您好！想喝點什麼？內用還是外帶？" },
    },
  },
  {
    id: "hotel-checkin",
    title: "飯店 Check-in 與寄放行李",
    role: "飯店櫃檯人員",
    category: "住宿緊急",
    difficulty: "beginner",
    languages: ["en", "ja", "ko", "th", "fr"],
    starterPromptEn: "Welcome! Checking in today? May I have your name?",
    starterPromptLocal: "いらっしゃいませ！チェックインでしょうか？お名前を伺えますか？",
    quickRepliesEn: ["I'm a bit early—can I store my luggage here?", "Yes! Under Tsai, two nights."],
    quickRepliesLocal: {
      ja: ["チェックイン前ですが、荷物を預けられますか？", "予約したツァイです。2泊です。"],
      ko: ["체크인 전인데 짐을 좀 맡길 수 있을까요?", "예약했어요! 2박이에요."],
      th: ["ฝากกระเป๋าก่อนเช็คอินได้ไหมครับ/คะ?", "จองไว้ 2 คืนครับ/ค่ะ"],
      fr: ["Puis-je laisser mes bagages avant le check-in ?", "Oui, j'ai réservé pour deux nuits."],
    },
    starterByLang: {
      en: { text: "Welcome! Checking in today? May I have your name?", zh: "歡迎蒞臨！今天辦理入住嗎？請問貴姓大名？" },
      ja: { text: "いらっしゃいませ！チェックインでしょうか？お名前を伺えますか？", romanization: "Irasshaimase! Chekku-in deshō ka? Onamae o ukagaemasu ka?", zh: "歡迎！要辦理入住嗎？請問您的大名？" },
      ko: { text: "환영합니다! 체크인 도와드릴까요? 성함이 어떻게 되세요?", romanization: "Hwanyeonghamnida! Chekeuin dowadeurilkkayo? Seonghami eotteoke doeseyo?", zh: "歡迎！要辦入住嗎？請問大名？" },
      th: { text: "ยินดีต้อนรับครับ เช็คอินใช่ไหมครับ ขอทราบชื่อหน่อยครับ?", romanization: "Yindi tonrap khrap, check-in chai mai khrap, kho sap chue noi khrap?", zh: "歡迎光臨！請問要辦理入住嗎？請問貴姓？" },
      fr: { text: "Bienvenue ! Vous venez pour le check-in ? C'est à quel nom ?", zh: "歡迎！要辦理入住嗎？請問預訂大名？" },
    },
  },
  {
    id: "hotel-complaint",
    title: "飯店房況客訴（冷氣／換房）",
    role: "飯店值班經理",
    category: "住宿緊急",
    difficulty: "intermediate",
    languages: ["en", "ja", "ko", "th", "fr"],
    starterPromptEn: "Front desk speaking! How can I help you with your room?",
    starterPromptLocal: "フロントでございます。お部屋で何かお困りでしょうか？",
    quickRepliesEn: ["The AC isn't cooling well. Could someone check it?", "It's quite noisy outside—any chance of a quieter room?"],
    quickRepliesLocal: {
      ja: ["エアコンが効かないみたいです。見てもらえますか？", "もう少し静かな部屋に変更できますか？"],
      ko: ["에어컨이 잘 안 나와요. 확인해 주실 수 있나요?", "조금 더 조용한 방으로 바꿀 수 있을까요?"],
      th: ["แอร์ไม่เย็นเลยครับ/ค่ะ ช่วยมาดูให้หน่อยได้ไหม?", "ขอเปลี่ยนเป็นห้องที่เงียบกว่านี้ได้ไหมครับ/คะ?"],
      fr: ["La climatisation ne marche pas bien, vous pouvez vérifier ?", "C'est un peu bruyant, puis-je changer de chambre ?"],
    },
    starterByLang: {
      en: { text: "Front desk speaking! How can I help you with your room?", zh: "櫃檯您好！請問房間有什麼需要協助的地方嗎？" },
      ja: { text: "フロントでございます。お部屋で何かお困りでしょうか？", romanization: "Furonto de gozaimasu. Oheya de nanika okomari deshō ka?", zh: "櫃檯您好，請問房間有遇到什麼問題嗎？" },
      ko: { text: "프런트입니다. 객실에 불편한 점이 있으신가요?", romanization: "Peureonteuimnida. Gaeksire bulpyeonhan jeomi isseusingayo?", zh: "櫃檯您好，請問房間有什麼不方便的地方嗎？" },
      th: { text: "ฟรอนต์ครับ ห้องพักมีปัญหาอะไรให้ช่วยไหมครับ?", romanization: "Front khrap, hongphak mi panha arai hai chuai mai khrap?", zh: "櫃檯您好，請問房間有什麼需要幫忙的嗎？" },
      fr: { text: "Réception, bonjour ! Comment puis-je vous aider pour votre chambre ?", zh: "櫃檯您好！請問房間有什麼需要協助的嗎？" },
    },
  },
  {
    id: "shopping-taxfree",
    title: "購物退稅與試穿尺寸",
    role: "門市店員",
    category: "餐飲購物",
    difficulty: "beginner",
    languages: ["en", "ja", "ko", "th", "fr"],
    starterPromptEn: "Finding everything okay? If you're over the limit, we can do tax-free!",
    starterPromptLocal: "免税をご希望ですか？サイズ違いもお探ししますよ！",
    quickRepliesEn: ["Do you have this in a medium? And yes, tax-free please!", "Can I try this on?"],
    quickRepliesLocal: {
      ja: ["これのMサイズはありますか？免税もお願いします！", "試着してもいいですか？"],
      ko: ["이거 M 사이즈 있나요? 택스프리도 해주세요!", "입어봐도 될까요?"],
      th: ["อันนี้มีไซส์ M ไหมครับ/คะ? ทำ Tax Refund ด้วยครับ/ค่ะ", "ขอลองใส่ได้ไหมครับ/คะ?"],
      fr: ["Vous l'avez en taille M ? Et je voudrais la détaxe, merci !", "Je peux l'essayer ?"],
    },
    starterByLang: {
      en: { text: "Finding everything okay? If you're over the limit, we can do tax-free!", zh: "逛得還順利嗎？消費滿額可以幫你辦退稅喔！" },
      ja: { text: "免税をご希望ですか？サイズ違いもお探ししますよ！", romanization: "Menzei o gokibō desu ka? Saizu-chigai mo osagashi shimasu yo!", zh: "需要辦理退稅嗎？也可以幫你找其他尺寸喔！" },
      ko: { text: "찾으시는 거 있으세요? 텍스프리도 바로 가능해요!", romanization: "Chajeusineun geo isseuseyo? Tekseupeurido baro ganeunghaeyo!", zh: "在找什麼款式嗎？這裡也可以直接退稅喔！" },
      th: { text: "หาอะไรอยู่ถามได้นะครับ ซื้อครบทำ Tax Refund ได้เลยครับ!", romanization: "Ha arai yu tham dai na khrap, sue khrop tham Tax Refund dai loei khrap!", zh: "想找什麼都可以問喔，滿額可直接退稅！" },
      fr: { text: "Vous trouvez votre bonheur ? On propose aussi la détaxe !", zh: "逛得還順利嗎？我們店裡也提供退稅喔！" },
    },
  },
  {
    id: "market-bargain",
    title: "夜市／市集友善殺價",
    role: "市集攤販老闆",
    category: "餐飲購物",
    difficulty: "intermediate",
    languages: ["en", "ja", "ko", "th", "fr"],
    starterPromptEn: "Great eye! Handmade scarf—450 baht for you. Interested?",
    starterPromptLocal: "いい色でしょ？2つ買ってくれたら少し安くするよ！",
    quickRepliesEn: ["It's super cute! Could you do 350 if I buy two?", "Any discount if I pay cash?"],
    quickRepliesLocal: {
      ja: ["可愛いですね！2つ買ったら少し安くなりますか？", "現金なら割引ありますか？"],
      ko: ["너무 예뻐요! 두 개 사면 좀 깎아 주실 수 있어요?", "현금으로 하면 할인돼요?"],
      th: ["น่ารักมากครับ/ค่ะ ซื้อ 2 ชิ้นลดให้หน่อยได้ไหมครับ/คะ?", "ลดอีกนิดได้ไหมครับ/คะ?"],
      fr: ["C'est très joli ! Vous faites un petit prix si j'en prends deux ?", "Possible de faire une remise ?"],
    },
    starterByLang: {
      en: { text: "Great eye! Handmade scarf—450 baht for you. Interested?", zh: "眼光真好！手工圍巾算你 450 泰銖，有喜歡嗎？" },
      ja: { text: "いい色でしょ？2つ買ってくれたら少し安くするよ！", romanization: "Ii iro desho? Futatsu katte kuretara sukoshi yasuku suru yo!", zh: "顏色很美吧？買兩個可以算你便宜一點喔！" },
      ko: { text: "이거 진짜 잘 나가요! 두 개 하시면 좀 챙겨드릴게요.", romanization: "Igeo jinjja jal nagayo! Du gae hasimyeon jom chaenggyeodeurilgeyo.", zh: "這款超熱賣！帶兩個的話可以給你優惠喔！" },
      th: { text: "ตาถึงมากครับ ผ้าพันคอทำมือ 450 บาทครับ สนใจไหม?", romanization: "Ta thueng mak khrap, pha phan kho tham mue 450 baht khrap, sonjai mai?", zh: "好眼光！手工圍巾 450 泰銖，喜歡嗎？" },
      fr: { text: "Très bon choix ! C'est fait main, 30 euros. Ça vous tente ?", zh: "眼光真好！手工製作 30 歐元，喜歡嗎？" },
    },
  },
  {
    id: "asking-directions",
    title: "問路與地鐵轉乘確認",
    role: "熱心當地路人",
    category: "機場交通",
    difficulty: "beginner",
    languages: ["en", "ja", "ko", "th", "fr"],
    starterPromptEn: "Sure thing! Where are you trying to get to?",
    starterPromptLocal: "はい、どちらへ行きたいですか？",
    quickRepliesEn: ["Does this train stop at Shibuya?", "Which exit is closest to the main street?"],
    quickRepliesLocal: {
      ja: ["この電車は渋谷に止まりますか？", "一番近い出口はどれですか？"],
      ko: ["이 열차 홍대입구역에 서나요?", "어느 출구로 나가야 가까워요?"],
      th: ["รถไฟขบวนนี้จอดสถานีสยามไหมครับ/คะ?", "ออกทางออกไหนใกล้สุดครับ/คะ?"],
      fr: ["Ce métro s'arrête bien à Louvre-Rivoli ?", "Quelle sortie est la plus proche ?"],
    },
    starterByLang: {
      en: { text: "Sure thing! Where are you trying to get to?", zh: "當然沒問題！請問你想去哪裡呢？" },
      ja: { text: "はい、どちらへ行きたいですか？", romanization: "Hai, dochira e ikitai desu ka?", zh: "好的，請問您想去哪裡呢？" },
      ko: { text: "네! 어디로 가시려고요?", romanization: "Ne! Eodiro gasiryeogoyo?", zh: "好喔！請問您要去哪裡？" },
      th: { text: "ได้ครับ จะไปที่ไหนครับ?", romanization: "Dai khrap, ja pai thi nai khrap?", zh: "沒問題！請問要去哪裡呢？" },
      fr: { text: "Bien sûr ! Où voulez-vous aller ?", zh: "當然！請問您想去哪裡？" },
    },
  },
  {
    id: "medical-pharmacy",
    title: "藥局買藥與緊急就醫說明",
    role: "藥局藥師",
    category: "住宿緊急",
    difficulty: "survival",
    languages: ["en", "ja", "ko", "th", "fr"],
    starterPromptEn: "Hi, not feeling well? Tell me your symptoms and I'll help you out.",
    starterPromptLocal: "どうされましたか？どんな症状がありますか？",
    quickRepliesEn: ["I have a mild fever and sore throat. Any non-drowsy medicine?", "My stomach feels upset after eating."],
    quickRepliesLocal: {
      ja: ["喉が痛くて少し熱があります。眠くならない薬はありますか？", "お腹の調子が悪いです。"],
      ko: ["목이 아프고 열이 조금 나요. 안 졸린 약 있을까요?", "속이 좀 안 좋아요."],
      th: ["เจ็บคอแล้วก็ตัวร้อนนิดหน่อยครับ/ค่ะ มียาที่ไม่ง่วงไหม?", "ปวดท้องครับ/ค่ะ"],
      fr: ["J'ai mal à la gorge et un peu de fièvre. Quelque chose sans somnolence ?", "J'ai mal au ventre."],
    },
    starterByLang: {
      en: { text: "Hi, not feeling well? Tell me your symptoms and I'll help you out.", zh: "嗨，身體不舒服嗎？跟我說說症狀，我來幫你找藥。" },
      ja: { text: "どうされましたか？どんな症状がありますか？", romanization: "Dō saremashita ka? Donna shōjō ga arimasu ka?", zh: "請問怎麼了？有什麼症狀呢？" },
      ko: { text: "어디가 불편하세요? 증상을 말씀해 주세요.", romanization: "Eodiga bulpyeonhaseyo? Jeungsangeul malsseumhae juseyo.", zh: "哪裡不舒服嗎？請告訴我症狀。" },
      th: { text: "ไม่สบายตรงไหนครับ? บอกอาการได้เลยครับ", romanization: "Mai sabai trong nai khrap? Bok akan dai loei khrap.", zh: "哪裡不舒服呢？請告訴我症狀。" },
      fr: { text: "Bonjour, vous ne vous sentez pas bien ? Quels sont vos symptômes ?", zh: "您好，身體不舒服嗎？有哪些症狀呢？" },
    },
  },
  {
    id: "lost-item",
    title: "遺失物協尋（手機／錢包忘在車上）",
    role: "車站服務中心人員",
    category: "住宿緊急",
    difficulty: "survival",
    languages: ["en", "ja", "ko", "th", "fr"],
    starterPromptEn: "Don't panic—we'll check right away! What did you leave behind, and on which line?",
    starterPromptLocal: "落ち着いてくださいね！何を、どの電車に忘れましたか？",
    quickRepliesEn: ["I left my black backpack on the Yamanote Line about 10 minutes ago.", "I dropped my wallet near Gate 3."],
    quickRepliesLocal: {
      ja: ["10分ほど前に山手線に黒いリュックを忘れました！", "改札の近くで財布を落としました。"],
      ko: ["10분 전에 2호선에 검은색 가방을 두고 내렸어요!", "지갑을 잃어버렸어요."],
      th: ["ลืมกระเป๋าสีดำไว้บนรถไฟฟ้าเมื่อ 10 นาทีก่อนครับ/ค่ะ!", "ทำกระเป๋าสตางค์หายครับ/ค่ะ"],
      fr: ["J'ai oublié mon sac à dos noir dans la ligne 1 il y a 10 minutes !", "J'ai perdu mon portefeuille."],
    },
    starterByLang: {
      en: { text: "Don't panic—we'll check right away! What did you leave behind, and on which line?", zh: "別緊張，我們馬上幫你查！請問掉了什麼東西、在哪條路線上？" },
      ja: { text: "落ち着いてくださいね！何を、どの電車に忘れましたか？", romanization: "Ochitsuite kudasai ne! Nani o, dono densha ni wasuremashita ka?", zh: "先別慌喔！請問掉了什麼，忘在哪一班車上呢？" },
      ko: { text: "너무 걱정 마세요! 어떤 물건을 어느 노선에 두고 내리셨나요?", romanization: "Neomu geokjeong maseyo! Eotteon mulgeoneul eoneu noseone dugo naerisyeonnayo?", zh: "別太擔心！請問是哪件物品忘在哪條路線上？" },
      th: { text: "ใจเย็นๆ นะครับ ลืมของอะไรไว้บนสายไหนครับ?", romanization: "Jai yen yen na khrap, luem khong arai wai bon sai nai khrap?", zh: "別緊張喔！請問掉了什麼東西、在哪條線上？" },
      fr: { text: "Pas de panique, on vérifie tout de suite ! Qu'avez-vous oublié et sur quelle ligne ?", zh: "別慌張，我們立刻幫您查！掉了什麼、在哪條線呢？" },
    },
  },
];

export function mockListScenarios(): McpToolResponse<RichLanguageScenario[]> {
  return {
    server: "mcp-server-language-tutor",
    tool: "list_scenarios",
    mode: "mock",
    retrievedAt: new Date().toISOString(),
    sources: [
      {
        title: "PD Travel Situational Conversation Bank (11 Scenarios)",
        url: "https://pd-travel.local/language",
        provider: "PD Travel Tutor",
      },
    ],
    data: DEFAULT_LANGUAGE_SCENARIOS,
  };
}

export function mockRoleplayTurn(
  params: RoleplayTurnParams
): McpToolResponse<RoleplayTurnResponse> {
  const lang = params.targetLanguage || "en";
  const msg = params.userMessage.trim();
  const wordCount = msg.split(/\s+/).filter(Boolean).length;
  const polite = /please|thank|sorry|excuse|お願い|すみません|주세요|감사|ครับ|ค่ะ|s'il vous plaît|merci/i.test(
    msg
  );

  // Dynamic, encouraging, short, colloquial replies per language
  const score = Math.min(98, 82 + (polite ? 9 : 3) + Math.min(7, wordCount));

  const replyMap: Record<
    string,
    { aiReply: string; romanization?: string; translationZh: string; grammarFix: string; nativeTip: string }
  > = {
    en: {
      aiReply:
        params.scenarioId === "restaurant-order"
          ? "You got it! Coming right up. Anything to drink with that?"
          : params.scenarioId === "hotel-checkin"
            ? "Of course! We'll keep your bags safe right here. Have fun exploring!"
            : params.scenarioId === "medical-pharmacy"
              ? "Got it—this one is gentle and non-drowsy. Take two after meals, okay?"
              : "Sounds great, totally got you! Anything else I can help with today?",
      translationZh:
        params.scenarioId === "restaurant-order"
          ? "沒問題，馬上幫你準備！要配點飲料嗎？"
          : params.scenarioId === "hotel-checkin"
            ? "當然可以！行李幫你收好囉，先安心去逛吧！"
            : params.scenarioId === "medical-pharmacy"
              ? "了解！這款溫和又不嗜睡，飯後吃兩顆就好喔。"
              : "太棒了，完全了解！今天還有什麼能幫你的嗎？",
      grammarFix: polite
        ? "語氣很有禮貌、意思一眼就懂，超棒！"
        : "對方完全聽得懂！句尾加個「please」或「thanks」會更親切自然。",
      nativeTip: "道地短句小撇步：旅途中不用講長句子，善用「Could I get...」「Sounds good!」就超像母語者。",
    },
    ja: {
      aiReply: "かしこまりました！すぐにご用意しますね。他に何かございますか？",
      romanization: "Kashikomarimashita! Sugu ni goyōi shimasu ne. Hoka ni nanika gozaimasu ka?",
      translationZh: "沒問題！馬上幫您準備喔。還需要什麼嗎？",
      grammarFix: polite
        ? "超自然又有禮貌！日本店員聽到一定會很開心。"
        : "意思很清楚！加上「お願いします (onegai shimasu)」會更道地。",
      nativeTip: "旅日必備萬用句：「これでお願いします (Kore de onegaishimasu)」指著東西說就搞定！",
    },
    ko: {
      aiReply: "네, 알겠습니다! 바로 준비해 드릴게요. 더 필요한 거 있으세요?",
      romanization: "Ne, algesseumnida! Baro junbihae deurilgeyo. Deo piryohan geo isseuseyo?",
      translationZh: "好的沒問題！馬上幫您準備，還需要什麼嗎？",
      grammarFix: polite
        ? "發音和語氣都很自然，超讚！"
        : "很棒！句尾用「주세요 (juseyo)」就禮貌又好記。",
      nativeTip: "韓國日常神句：結尾加上「감사합니다 (Gamsahamnida)」瞬間拉近距離！",
    },
    th: {
      aiReply: "ได้เลยครับ! รอสักครู่นะครับ รับอะไรเพิ่มไหมครับ?",
      romanization: "Dai loei khrap! Ro sak khru na khrap. Rap arai phoem mai khrap?",
      translationZh: "沒問題！請稍等一下喔，還需要加點什麼嗎？",
      grammarFix: polite
        ? "太棒了！有加禮貌語尾聽起來超親切！"
        : "很清楚！男生句尾加「ครับ (khrap)」、女生加「ค่ะ (kha)」會超道地。",
      nativeTip: "泰國旅遊必殺技：微笑搭配「ขอบคุณครับ/ค่ะ (Khop khun khrap/kha)」最受歡迎！",
    },
    fr: {
      aiReply: "Parfait ! Je m'en occupe tout de suite. Autre chose avec ceci ?",
      translationZh: "太好了！我馬上幫您處理。還需要其他東西嗎？",
      grammarFix: polite
        ? "非常優雅自然！法國人最重視禮貌開場，你做得超好。"
        : "溝通完全沒問題！開頭先說聲「Bonjour」會更有好感喔。",
      nativeTip: "法國必學口頭禪：「S'il vous plaît」加「Merci beaucoup」，走到哪都吃香！",
    },
  };

  const chosen = replyMap[lang] ?? replyMap.en;

  return {
    server: "mcp-server-language-tutor",
    tool: "roleplay_turn",
    mode: "mock",
    retrievedAt: new Date().toISOString(),
    sources: [
      {
        title: "PD Travel AI Language Coach (Conversational Mode)",
        url: "https://pd-travel.local/language",
        provider: "PD Travel Tutor",
      },
    ],
    data: {
      scenarioId: params.scenarioId,
      targetLanguage: lang,
      aiReply: chosen.aiReply,
      romanization: chosen.romanization,
      translationZh: chosen.translationZh,
      feedback: {
        naturalnessScore: score,
        grammarFix: chosen.grammarFix,
        nativeTip: chosen.nativeTip,
      },
    },
  };
}
