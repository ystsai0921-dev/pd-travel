import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PD Travel — 一站式 AI 旅遊情報與語言速成網",
    short_name: "PD Travel",
    description:
      "結合 MCP 的一站式旅遊情報網：便宜機票比價、景點美食、人潮避坑、旅遊英語／當地語言實戰與離線工具箱。",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#0f172a",
    lang: "zh-Hant",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
