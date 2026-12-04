# 驗證紀錄 · 2026-12-03

- 嚴格 TypeScript 型別檢查：通過。
- 23 項確定性測試：通過，涵蓋順逆繞行、射線端點、雙庭院獨立變化、年代上下界、碰撞、門與存檔，以及四幕移動通關。
- 實際瀏覽器：四幕以點按、方向鍵、E 和對話框通關，未改寫玩家位置／道具／過關旗標。
- 1440×900 桌面及 390×844 手機尺寸：繁中／英文已檢查；沒有水平溢出或 runtime console error。
- 手機方向鈕、鍵盤避免頁面捲動、本機存檔與重開、離線 file://：通過。
- 面板開啟暫停音訊、靜音及恢復：通過。配樂原檔與內嵌檔均為 2:17.08。
- 10 項素材／字型檔案雜湊：通過；離線 HTML 內含字型完整 OFL 授權。
- 自有源碼 anti-slop／安全掃描：0 錯誤、0 警告。範圍為 src/ 和 public/；不把外部授權網頁或編譯後 Zod 依賴誤列為本專案原始碼。
- 部署版本帶 CSP 指紋、no-referrer、nosniff 與禁止相機／麥克風／位置政策；遊戲期間無對外請求。

驗證環境是 Playwright Chromium；未宣稱已做實機 Safari／Firefox 測試、滲透測試或 Steam 認證。首次通關 30 分鐘的內容／難度目標仍需要真人試玩，不能用自動回放證明。

本次未推送或部署：專案資料夾尚無獨立 GitHub 遠端，不操作父層既有的其他專案暫存變更。原始輸入已保留在 archive/。

機器報告位於 reports/verification.json、reports/browser-results.json 與 reports/design-audit.json；截圖也在 reports/。

離線檔：4,963,324 bytes

SHA-256：`b2ba082d551461cec7809f8691501e28c0deedbc865b4c88b1539571d3e003c5`
