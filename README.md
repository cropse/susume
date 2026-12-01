# Susume

繁體中文 | [English](README.en.md)

![Susume 封面：艾爾文喊著「My soldiers, rage!」](docs/cover.jpg)

Susume 是 OpenChamber 的 Work Status 擴充套件。Agent 結束一輪後，Susume 用 Jev 檢查最終回覆是否明確留下未完成的工作；如果可以繼續，不需要使用者介入，就提醒原 Agent 續跑。

它只根據回覆做判定，不讀取或更新 TODO，也不驗證檔案、命令或其他外部成果。

## 開始使用

1. 安裝擴充套件，授予本機服務、OpenCode 唯讀與對話控制權限。
2. 點右側的 **Susume 擴充面板**（手機：工作區的 Susume 分頁）。選擇判定來源，填寫欄位後按 **儲存設定**。金鑰欄留空會保留該來源已儲存的金鑰。
3. 在主對話開啟 **Work Status → Susume**，確認回覆會送到哪裡，再開啟自動驗收。開啟時會檢查最近完成的一輪；之後在每輪正常結束時檢查。不要與內建 Goal 或其他自動續跑功能並用。

### 判定來源

- **OpenRouter**（預設）和 **TypeSafe** 使用 `jev-latest`，各自有專用的金鑰欄位。
- **OpenCode Zen** 透過 Console 的 System One API 使用付費 `jev-1.13`。OpenCode 帳號登入不等於 API Key。
- **自訂 System One**：填完整網址（例如 `http://127.0.0.1:8011/v1/systemone`）及模型 ID。支援 HTTPS 與本機 HTTP；不補路徑或跟隨重新導向。若端點需要 Bearer 金鑰，選該認證方式；更換網域時須輸入新金鑰。不需要金鑰就選 **無認證**。

更換判定目的地後，請在 Work Status 重新開啟自動驗收。

### 只重播判定

想看 Jev 怎麼判定、但不想自動續跑時，在 **Work Status → Susume** 點 **只重播判定**。它仍會把最後一輪的最終回覆送到面板顯示的來源，並顯示四項判定與 Jev 有提供的分數；也會區分未呼叫、呼叫失敗與缺少判定。重播不改驗收狀態、不開啟自動續跑，也不送續跑訊息。

## Jev 判定表

Jev 根據同一則最終回覆回答四個是非題：工作是否完成（`finished`）、是否需要使用者才能繼續（`needs_user`）、是否提出推薦方案（`has_recommendation`），以及是否用證據解釋根因（`explains_root_cause`）。信心分數只供參考。

由上往下採用第一個符合的結果。`—` 表示該欄不影響結果；只有使用者明確要求查根因時，才採用 `explains_root_cause`，否則視為「略過」。

| `finished` | `needs_user` | `has_recommendation` | `explains_root_cause` | 判定結果 |
| --- | --- | --- | --- | --- |
| `yes` | — | — | `yes`／略過 | 可以結束 |
| — | `yes` | — | — | 暫停，等待使用者 |
| — | `no` | — | `no` | 繼續調查根因 |
| `no` | `no` | `yes` | `yes`／略過 | 按推薦方案續跑 |
| `no` | `no` | `no` | `yes`／略過 | 一般續跑 |

「可以結束」表示回覆沒有明確留下未完成的工作，不代表外部成果已驗證；Susume 仍保持啟用。缺少必要判定時不續跑。即使表中判定可以續跑，送出前仍須通過下列本機檢查。

## 續跑與停止

- **何時不續跑：** 內建 Goal 正在執行、使用者明文要求停止或等待批准、OpenChamber 正等待回答或授權、對話已進入新一輪、回覆重複、達到續跑上限，或無法核對本輪資料（例如歷史不完整、文字過長或整輪沒有使用者的文字需求）。系統代送訊息不會阻擋驗收，也不會被視為使用者指令。附圖或其他附件不影響有文字需求的回合；Susume 不分析或傳送附件。
- **如何停止：** 在 Work Status 關閉自動驗收，或在 OpenChamber 設定停用整個擴充套件。已送出的回合不會取消；若要中止執行中的 Agent，請用 OpenChamber 的停止鍵。
- **權限與狀態：** 續跑提醒不授予新權限。Susume 送出前會再核對對話狀態，但核對與送出是兩個獨立操作。

### 設定續跑上限

在右側 **Susume 擴充面板** 直接調整 **每則要求的續跑上限**，再按 **儲存設定**。可填 1–20，預設為 3。

- 設定適用所有對話，下次檢查續跑時生效；不重置已用次數，也不重跑已判定的回合。
- 新一輪的使用者訊息會開始新的計數，不依標點判斷；Susume 的續跑提醒不會重置次數。
- 這是續跑次數上限，不是 Jev 呼叫或費用上限。

## 資料與費用

- **讀取範圍：** 只讀取已啟用 Susume 或手動重播的主對話。從最新頁開始，只在需要時往前翻，找到本輪使用者要求和上一輪邊界就停。
- **傳給所選來源：** 只送經憑證遮蔽的 Agent 最終可見回覆，不送原始使用者要求、TODO、工具紀錄、推理、自動提醒或附件。遮蔽不保證涵蓋所有私人資料；請只在允許將回覆送往該來源的對話使用。
- **留在本機：** 使用者要求只在本機用於輪次與停止、批准等檢查。`.openchamber-extensions/susume/reviews-v1.json` 保存驗收狀態、防重送 ID、目的地識別碼和回覆雜湊，不存金鑰或逐字稿。
- **設定儲存：** 設定與金鑰存在服務主機使用者家目錄下的 `.openchamber-extensions/susume/settings-v1.json`。已儲存的金鑰不會回傳給面板。
- **費用：** 自動判定和手動重播都可能產生所選供應商的費用。

## 開發驗證

```sh
bun install
bunx openchamber-guest-bundle panel/main.ts panel/main.js
bunx openchamber-guest-bundle panel/settings.ts panel/settings.js
bunx openchamber-guest-bundle --node service/main.ts service/main.js
bunx openchamber-guest-check
bunx tsc --noEmit
bun test
```

**離線驗證：** Smoke test 啟動封裝好的 Node 服務，用合成對話、本機 OpenRouter 替身和自訂端點驗證：有效續跑只送一次、完成或等待授權時不續跑、切換目的地時舊設定不會送出回覆。

**連線驗證：** 可用 **只重播判定** 測試已設定的 Jev 連線。若不想讀取實際對話，改由秘密管理工具一次性注入 `OPENROUTER_API_KEY`，執行 `node scripts/smoke-jev.mjs`。腳本只送四組合成回覆，不讀取對話、不發送續跑；未提供金鑰時不連線。
