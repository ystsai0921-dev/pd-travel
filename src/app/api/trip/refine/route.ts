import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import type { UnifiedTripReport } from "@/lib/trip/generate-report";

const RefineRequestSchema = z.object({
  instruction: z.string().min(1).max(400),
  report: z.any(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = RefineRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "請輸入想調整的行程說明" },
        { status: 400 }
      );
    }

    const instruction = parsed.data.instruction.trim();
    const report = structuredClone(parsed.data.report) as UnifiedTripReport;
    const itinerary = report.localPoi?.data?.dailyItinerary ?? [];
    const allPois = report.localPoi?.data?.items ?? [];

    if (itinerary.length === 0) {
      return NextResponse.json(
        { ok: false, error: "目前尚無可調整的排程，請先生成行程" },
        { status: 400 }
      );
    }

    // 偵測是否指定特定某一天（如 "Day 9" / "第9天" / "第 3 天"）
    const dayMatch = instruction.match(/(?:day\s*(\d{1,2})|第\s*(\d{1,2})\s*天)/i);
    const targetDayNum = dayMatch ? Number(dayMatch[1] || dayMatch[2]) : null;
    const changedDays = new Set<number>();
    const appliedSummaries: string[] = [];

    // 規則 1：晚一點出門／放慢步調
    if (/晚一點|睡飽|不要太早|10:00|放慢|輕鬆|不要太趕/.test(instruction)) {
      for (const slot of itinerary) {
        if (targetDayNum && slot.day !== targetDayNum) continue;
        slot.morning = slot.morning.replace("08:30", "10:00");
        slot.timeline = slot.timeline.map((step) =>
          step.time === "08:30" ? { ...step, time: "10:00" } : step
        );
        slot.proTip = `已依您的需求放慢步調：上午改為 10:00 從容出發，保留充足休息時間。${slot.proTip}`;
        changedDays.add(slot.day);
      }
      appliedSummaries.push(
        targetDayNum
          ? `已將 Day ${targetDayNum} 改為 10:00 輕鬆出發`
          : "已將全行程上午出發時間調整為 10:00，整體步調更悠閒"
      );
    }

    // 規則 2：安排日本環球影城 USJ
    if (/環球|USJ|任天堂|瑪利歐|哈利波特/i.test(instruction)) {
      const usjPoi = allPois.find((p) => p.id === "kix-5");
      const targetSlot =
        (targetDayNum
          ? itinerary.find((s) => s.day === targetDayNum)
          : itinerary.find((s) => s.city.includes("大阪") && s.day !== itinerary.length)) ??
        itinerary[itinerary.length - 2] ??
        itinerary[0];

      if (targetSlot) {
        targetSlot.theme = "日本環球影城 USJ 全日狂歡（任天堂／哈利波特）";
        targetSlot.morning = "08:15 搶先入園 USJ，使用官方 App 抽超級任天堂世界整理券";
        targetSlot.afternoon = "暢玩瑪利歐賽車、咚奇剛國度與哈利波特魔法世界";
        targetSlot.evening = "欣賞夜間遊行後於環球城步行街享用晚餐返程";
        targetSlot.timeline = [
          {
            time: "08:15",
            activity: "抵達日本環球影城 USJ 搶先入園",
            detail: "開園前排隊，入園立刻用 USJ App 抽任天堂世界入場整理券。",
            estimatedCostTwd: 2100,
            navUrl: "https://www.google.com/maps/dir/?api=1&destination=Universal+Studios+Japan&travelmode=transit",
          },
          {
            time: "10:00",
            activity: "超級任天堂世界 & 奇諾比奧咖啡店",
            detail: "必玩瑪利歐賽車與能量手環互動挑戰，青少年超愛！",
            estimatedCostTwd: 550,
          },
          {
            time: "14:00",
            activity: "哈利波特魔法世界 & 飛天翼龍／好萊塢美夢",
            detail: "必喝奶油啤酒，順拍霍格華茲城堡倒影。",
            estimatedCostTwd: 320,
          },
          {
            time: "19:00",
            activity: "Universal CityWalk 晚餐與伴手禮採買",
            detail: "園區外商場有章魚燒博物館與各式家庭餐廳。",
            estimatedCostTwd: 500,
            navUrl: "https://www.google.com/maps/dir/?api=1&destination=Universal+CityWalk+Osaka&travelmode=transit",
          },
        ];
        if (usjPoi) {
          targetSlot.featuredPoiIds = [
            usjPoi.id,
            ...targetSlot.featuredPoiIds.filter((id) => id !== usjPoi.id),
          ].slice(0, 6);
        }
        targetSlot.proTip = "已為您排入 USJ 全日專場！4 人同行建議提早 2 個月買票並下載 USJ 官方 App。";
        changedDays.add(targetSlot.day);
        appliedSummaries.push(`已在 Day ${targetSlot.day} 安排「日本環球影城 USJ 全日行程」`);
      }
    }

    // 規則 3：安排函館夜景與朝市（正確計入札幌→函館 3.5–4 小時車程，並同步銜接隔天函館朝市＋HKD 飛大阪 ITM）
    if (/函館|百萬夜景|小丑漢堡|朝市/.test(instruction)) {
      const hkdPois = allPois.filter((p) => p.id === "cts-14" || p.id === "cts-15");
      const hokkaidoDays = itinerary.filter((s) => s.city === "札幌");
      const targetSlot =
        (targetDayNum
          ? itinerary.find((s) => s.day === targetDayNum)
          : hokkaidoDays[hokkaidoDays.length - 1]) ?? itinerary[0];

      if (targetSlot) {
        const prevSlot = itinerary.find((s) => s.day === targetSlot.day - 1);
        const comingFromSapporo = !prevSlot || prevSlot.city.includes("札幌");

        targetSlot.city = comingFromSapporo ? "札幌 → 函館" : "函館";
        targetSlot.theme = comingFromSapporo
          ? "南下函館移動日 × 幸運小丑漢堡 × 函館山百萬夜景"
          : "函館朝市釣活烏賊 × 金森倉庫 × 函館山百萬夜景";
        targetSlot.morning = comingFromSapporo
          ? "08:30 札幌退房，搭 JR 北斗特急南下函館（車程約 3 小時 45 分；或自駕途經洞爺湖）"
          : "08:00 函館朝市體驗親手釣活烏賊，品嚐鮮甜海鮮丼";
        targetSlot.afternoon =
          "12:30 抵達函館寄放行李，午餐吃函館限定幸運小丑漢堡，下午漫步金森紅磚倉庫與元町教堂群";
        targetSlot.evening =
          "17:45 搭函館山纜車欣賞世界三大百萬夜景，當晚入住函館站前飯店（隔天早起逛朝市最順！）";
        targetSlot.timeline = comingFromSapporo
          ? [
              {
                time: "08:30",
                transitFromPrev: "🚆 JR 北斗特急「札幌 → 函館」約 3 小時 45 分（沿途欣賞噴火灣海景）",
                activity: "從札幌搭 JR 特急南下前往函館",
                detail: "建議出發前在札幌站買好鐵路便當與飲料；4 人同行可選指定席面對面座位。",
                estimatedCostTwd: 1950,
                navUrl: "https://www.google.com/maps/dir/?api=1&origin=札幌駅&destination=函館駅&travelmode=transit",
              },
              {
                time: "12:30",
                transitFromPrev: "🚶 函館站寄放行李後步行／市電前往灣區約 12 分",
                activity: "午餐：幸運小丑漢堡（函館限定）",
                detail: "必點中華炸雞漢堡配起司肉醬薯條，份量超飽足、青少年超愛！",
                estimatedCostTwd: 260,
                navUrl: "https://www.google.com/maps/dir/?api=1&destination=ラッキーピエロ+ベイエリア本店&travelmode=transit",
              },
              {
                time: "14:30",
                transitFromPrev: "🚶 步行逛金森倉庫＆元町教堂群約 8 分",
                activity: "金森紅磚倉庫 & 八幡坂散策",
                detail: "海灣紅磚建築、必吃 Pastry Snaffle's 起司蛋糕與筆直看海坡道拍照。",
                estimatedCostTwd: 300,
                navUrl: "https://www.google.com/maps/dir/?api=1&destination=金森赤レンガ倉庫&travelmode=transit",
              },
              {
                time: "17:45",
                transitFromPrev: "🚶 步行至函館山纜車山麓站約 10 分（纜車上山 3 分）",
                activity: "函館山纜車 × 世界三大百萬夜景",
                detail: "建議日落前 45 分鐘上山卡位，避開天黑後下山排隊潮；當晚住宿函館。",
                estimatedCostTwd: 420,
                navUrl: "https://www.google.com/maps/dir/?api=1&destination=函館山展望台&travelmode=transit",
              },
            ]
          : [
              {
                time: "08:00",
                activity: "函館朝市釣活烏賊 & 海鮮早餐",
                detail: "現釣現切透明活烏賊，旁邊還能吃夕張哈密瓜。",
                estimatedCostTwd: 480,
                navUrl: "https://www.google.com/maps/dir/?api=1&destination=函館朝市&travelmode=transit",
              },
              {
                time: "12:00",
                transitFromPrev: "🚊 函館市電「函館站前 → 十字街」約 8 分",
                activity: "幸運小丑漢堡（函館限定）",
                detail: "必點中華炸雞漢堡配起司肉醬薯條，份量超飽足。",
                estimatedCostTwd: 260,
                navUrl: "https://www.google.com/maps/dir/?api=1&destination=ラッキーピエロ+ベイエリア本店&travelmode=transit",
              },
              {
                time: "14:30",
                transitFromPrev: "🚶 步行至金森倉庫＆八幡坂約 8 分",
                activity: "金森紅磚倉庫 & 八幡坂散策",
                detail: "海灣紅磚建築與筆直看海坡道超好拍。",
                estimatedCostTwd: 300,
                navUrl: "https://www.google.com/maps/dir/?api=1&destination=金森赤レンガ倉庫&travelmode=transit",
              },
              {
                time: "17:45",
                transitFromPrev: "🚶 步行至函館山纜車山麓站約 10 分",
                activity: "函館山纜車 × 世界三大百萬夜景",
                detail: "建議日落前 45 分鐘上山卡位，避開下山排隊潮。",
                estimatedCostTwd: 420,
                navUrl: "https://www.google.com/maps/dir/?api=1&destination=函館山展望台&travelmode=transit",
              },
            ];

        if (hkdPois.length > 0) {
          const ids = hkdPois.map((p) => p.id);
          targetSlot.featuredPoiIds = [
            ...ids,
            ...targetSlot.featuredPoiIds.filter((id) => !ids.includes(id)),
          ].slice(0, 6);
        }
        targetSlot.transitGuide =
          "札幌搭 JR 北斗特急直達函館約 3 小時 45 分；函館市區主要搭地面電車（市電）串連函館站、金森倉庫與函館山。";
        targetSlot.proTip =
          "已計入札幌→函館 3.75 小時交通時間，因此「函館朝市早餐」順勢安排在隔天早上（步行 2 分鐘即達），吃完直接從函館機場 (HKD) 飛大阪不走回頭路！";
        changedDays.add(targetSlot.day);

        // 同步更新隔天（若為跨城移動日）：早上吃函館朝市 → 20 分鐘到函館機場 (HKD) 飛大阪伊丹 (ITM)
        const nextSlot = itinerary.find((s) => s.day === targetSlot.day + 1);
        if (nextSlot && (nextSlot.city.includes("→") || nextSlot.theme.includes("跨城"))) {
          const destCity = nextSlot.city.split("→").pop()?.trim() || "大阪";
          nextSlot.city = `函館 → ${destCity}`;
          nextSlot.theme = `函館朝市早餐 × 函館 (HKD) 直飛 ${destCity} (ITM)`;
          nextSlot.morning = "07:30 步行 2 分鐘逛函館朝市釣活烏賊吃海鮮早餐，10:15 搭巴士往函館機場（僅 20 分）";
          nextSlot.afternoon = `12:30 搭 ANA / JAL 國內線由函館 (HKD) 直飛 ${destCity} 伊丹機場 (ITM)（約 1 小時 35 分）`;
          nextSlot.timeline = [
            {
              time: "07:30",
              transitFromPrev: "🚶 函館站前飯店步行 2 分鐘即達",
              activity: "函館朝市釣活烏賊 & 澎湃海鮮早餐",
              detail: "前晚住函館站前，早上悠閒吃海鮮丼與現釣活烏賊，順買函館限定零食！",
              estimatedCostTwd: 480,
              navUrl: "https://www.google.com/maps/dir/?api=1&destination=函館朝市&travelmode=transit",
            },
            {
              time: "10:15",
              transitFromPrev: "🚌 函館站前搭帝產接駁巴士往函館機場僅約 20 分鐘",
              activity: "抵達函館機場 (HKD) 辦理國內線托運",
              detail: "函館機場小巧動線快，起飛前 60 分鐘抵達就很充裕。",
              estimatedCostTwd: 110,
              navUrl: "https://www.google.com/maps/dir/?api=1&destination=函館機場&travelmode=transit",
            },
            {
              time: "12:30",
              transitFromPrev: "✈️ ANA / JAL 國內線直飛（函館 HKD → 大阪伊丹 ITM）約 1 小時 35 分",
              activity: `抵達 ${destCity} 伊丹機場 (ITM) 提領行李`,
              detail: "完全不走回頭路折返札幌，省下 3.5 小時車程！",
            },
            {
              time: "14:40",
              transitFromPrev: "🚌 伊丹機場利木津巴士直達梅田／難波約 30 分鐘",
              activity: `抵達 ${destCity} 市區飯店 Check-in 休息`,
              detail: "4 人行李放巴士下層免扛樓梯，稍作休息後輕鬆出門吃晚餐。",
              navUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${destCity} 梅田`)}&travelmode=transit`,
            },
          ];
          if (hkdPois.length > 0) {
            const ids = hkdPois.map((p) => p.id);
            nextSlot.featuredPoiIds = [
              ...ids,
              ...nextSlot.featuredPoiIds.filter((id) => !ids.includes(id)),
            ].slice(0, 6);
          }
          nextSlot.proTip = "前晚住函館站前 → 隔天 07:30 吃朝市 → 20 分鐘到函館機場直飛大阪伊丹，是最順不走回頭路的北海道神動線！";
          changedDays.add(nextSlot.day);
          appliedSummaries.push(
            `已將 Day ${targetSlot.day} 調整為「札幌搭 JR 南下函館＋小丑漢堡＋函館山百萬夜景」，並自動把「函館朝市早餐＋函館 HKD 直飛大阪 ITM」銜接至 Day ${nextSlot.day}`
          );
        } else {
          appliedSummaries.push(
            `已將 Day ${targetSlot.day} 調整為「札幌搭 JR 南下函館＋小丑漢堡＋函館山百萬夜景」（已計入 3 小時 45 分車程）`
          );
        }
      }
    }

    // 規則 4：京都嵐山一日遊
    if (/京都|嵐山|竹林/.test(instruction)) {
      const kyotoPoi = allPois.find((p) => p.id === "kix-13");
      const targetSlot =
        (targetDayNum
          ? itinerary.find((s) => s.day === targetDayNum)
          : itinerary.find((s) => s.city.includes("大阪") && s.day !== itinerary.length)) ??
        itinerary[itinerary.length - 2];

      if (targetSlot) {
        targetSlot.city = "大阪 → 京都嵐山";
        targetSlot.theme = "京都嵐山竹林小徑 × 渡月橋 × 古都散步";
        targetSlot.morning = "從大阪梅田搭阪急電車約 50 分鐘抵達嵐山，搶先漫步清晨竹林小徑";
        targetSlot.afternoon = "渡月橋喝 % Arabica 咖啡、逛天龍寺與嵐山商店街";
        targetSlot.evening = "返回大阪梅田／天滿享用串炸或燒肉晚餐";
        if (kyotoPoi) {
          targetSlot.featuredPoiIds = [
            kyotoPoi.id,
            ...targetSlot.featuredPoiIds.filter((id) => id !== kyotoPoi.id),
          ].slice(0, 6);
        }
        changedDays.add(targetSlot.day);
        appliedSummaries.push(`已將 Day ${targetSlot.day} 調整為「京都嵐山一日遊」`);
      }
    }

    // 規則 5：多排購物／Outlet／美食
    if (/購物|逛街|outlet|臨空城|美食|拉麵|海鮮/i.test(instruction)) {
      const bonusIds = allPois
        .filter((p) =>
          /購物|逛街|outlet|臨空城/i.test(instruction)
            ? /Outlet|商店街|心齋橋|中崎町|狸小路/.test(p.name)
            : p.category === "food"
        )
        .map((p) => p.id);

      const targetSlot =
        (targetDayNum ? itinerary.find((s) => s.day === targetDayNum) : itinerary[itinerary.length - 1]) ??
        itinerary[0];

      if (targetSlot && bonusIds.length > 0) {
        targetSlot.featuredPoiIds = [
          ...bonusIds.slice(0, 3),
          ...targetSlot.featuredPoiIds.filter((id) => !bonusIds.slice(0, 3).includes(id)),
        ].slice(0, 6);
        targetSlot.proTip = `已強化您偏好的${/美食|拉麵|海鮮/.test(instruction) ? "美食" : "逛街採買"}比重，並同步置頂於該日推薦清單！`;
        changedDays.add(targetSlot.day);
        appliedSummaries.push(`已於 Day ${targetSlot.day} 優先置入對應的推薦景點／美食`);
      }
    }

    // 通用客製化備註（若上述關鍵字未命中，或使用者給了專屬需求）
    if (changedDays.size === 0) {
      const targetSlot =
        (targetDayNum ? itinerary.find((s) => s.day === targetDayNum) : itinerary[0]) ??
        itinerary[0];
      targetSlot.proTip = `📝 已記錄您的客製化需求：「${instruction}」— 建議現場依體力與天氣彈性調整順序。`;
      targetSlot.afternoon = `${targetSlot.afternoon}（已納入需求：${instruction}）`;
      changedDays.add(targetSlot.day);
      appliedSummaries.push(`已將您的客製化需求「${instruction}」整合至 Day ${targetSlot.day} 排程中`);
    }

    report.generatedAt = new Date().toISOString();

    return NextResponse.json({
      ok: true,
      assistantReply: `已為您完成調整：${appliedSummaries.join("；")}！點選下方對應天數即可立即查看更新後的時間軸與導航。`,
      changedDays: Array.from(changedDays).sort((a, b) => a - b),
      updatedReport: report,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "調整失敗" },
      { status: 500 }
    );
  }
}
