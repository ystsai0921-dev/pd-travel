#!/bin/zsh
set -e

# 切換到腳本所在的專案資料夾
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# 載入 Node.js 路徑（相容使用者目錄安裝與 Homebrew）
export PATH="$HOME/.local/node/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"

echo "=========================================="
echo "  🦜 PD Travel 一站式 AI 旅遊情報網"
echo "=========================================="

if ! command -v npm >/dev/null 2>&1; then
  echo "❌ 找不到 Node.js / npm，請確認 ~/.local/node/bin 是否存在。"
  read -r "?按 Enter 鍵結束..."
  exit 1
fi

# 若尚未安裝相依套件，自動補裝
if [ ! -d "node_modules" ]; then
  echo "📦 首次啟動，正在安裝相依套件..."
  npm install
fi

URL="http://localhost:3000"

# 若 3000 埠已在執行，直接開啟瀏覽器
if lsof -i :3000 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "✅ 偵測到 PD Travel 已在背景運行，正在為您開啟瀏覽器..."
  open "$URL"
  exit 0
fi

echo "🚀 正在啟動開發伺服器 ($URL)..."
echo "💡 關閉服務請在此視窗按 Ctrl + C"
echo ""

# 背景等待伺服器就緒後自動開啟瀏覽器
(
  for _ in {1..30}; do
    if curl -s -o /dev/null "$URL"; then
      open "$URL"
      break
    fi
    sleep 1
  done
) &

npm run dev
