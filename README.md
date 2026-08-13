# 小小記帳本（離線 PWA）

這是無外部套件的靜態 PWA。記帳資料只存於同一台裝置的瀏覽器 `localStorage`，不會上傳到網路。

## 本機測試

請不要直接雙擊 `index.html` 測試離線功能；Service Worker 必須透過 `http://localhost` 或 HTTPS 執行。在此資料夾內可執行：

```powershell
python -m http.server 8080
```

再開啟 `http://localhost:8080`。第一次在網路可用時開啟，等待幾秒讓程式完成快取後，即可切換離線測試。

## 放到 iPhone 主畫面

1. 將此整個資料夾部署到 HTTPS 網站（例如 Cloudflare Pages、GitHub Pages 或自己的網站），不要只上傳 `index.html`。
2. 用 iPhone 的 **Safari** 開啟該 HTTPS 網址，保持首次載入完成。
3. 點 Safari 的「分享」按鈕，選 **加入主畫面**，名稱可保留「小小記帳本」，再按「加入」。
4. 從主畫面的豬豬圖示開啟，會以獨立 App 外觀使用；後續斷網仍可開啟並記帳。

## 注意事項

- 每台裝置各自保存自己的資料；不會自動與其他手機同步。
- 清除 Safari 網站資料、使用無痕模式或更換裝置會失去紀錄。家長可定期截圖備份。
- `icons/app-icon.svg` 是 App 圖示。若要最佳化舊版 iOS 相容性，可另轉出 180×180 PNG，並把 `index.html` 的 `apple-touch-icon` 連結改為該 PNG。
