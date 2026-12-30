# 自動獎狀生成系統

一個整合Google Docs和Google Sheets的自動化獎狀生成工具，可批量製作個人化獎狀。

## 功能特色

- Google Docs整合: 使用Google文件作為獎狀模板
- Google Sheets數據源: 從試算表讀取人員數據
- 智慧字段對應: 自動識別模板中的高亮文字
- 即時預覽: 生成前可預覽獎狀效果
- 批量生成: 一鍵生成多份個人化獎狀
- 直接分享: 生成的獎狀可直接分享Google Docs連結

## 系統架構

```
Frontend (React + Ant Design)
    ↓ API 調用
Backend (Node.js + Express)
    ↓ Google APIs
Google Workspace (Docs + Sheets + Drive)
```

## 安裝和設置

### 1. 環境要求

- Node.js 16.0 或更高版本
- npm 或 yarn
- Google Cloud Platform 帳戶

### 2. Google Cloud Platform 設置

1. 前往 [Google Cloud Console](https://console.cloud.google.com/)
2. 創建新項目或選擇現有項目
3. 啟用以下API：
   - Google Docs API
   - Google Sheets API  
   - Google Drive API
4. 創建服務帳戶：
   - 導航到 IAM & Admin > Service Accounts
   - 點擊 "Create Service Account"
   - 給予適當權限
   - 生成並下載JSON金鑰文件
5. 將金鑰文件重命名為 `service-account-key.json` 並放置在 `backend/` 目錄下

### 3. 專案安裝

```bash
# 克隆專案
git clone <repository-url>
cd certificate-generator

# 後端安裝
cd backend
npm install

# 前端安裝
cd ../frontend
npm install
```

### 4. 環境配置

#### 後端配置 (backend/.env)
```env
PORT=5000
GOOGLE_SERVICE_ACCOUNT_KEY_PATH=./service-account-key.json
CORS_ORIGIN=http://localhost:3000
```

#### 前端配置 (frontend/.env)
```env
REACT_APP_API_URL=http://localhost:5000
```

### 5. 啟動系統

#### 方法一：使用啟動腳本
```bash
chmod +x start-dev.sh
./start-dev.sh
```

#### 方法二：分別啟動
```bash
# 啟動後端
cd backend
npm run dev

# 啟動前端 (新開終端)
cd frontend
npm start
```

系統啟動後：
- 前端：http://localhost:3000
- 後端：http://localhost:5000

## 使用教學

### 步驟1：準備獎狀模板

1. 在Google Docs中創建獎狀模板
2. 將需要替換的文字（如姓名、校名、獎項等）用*灰底醒目色彩*標示
   - 選中文字 → 點擊工具欄的高亮色彩按鈕 → 選擇灰色
3. 確保模板文檔的分享權限為「知道連結的使用者」或更開放
4. 複製文檔的URL或文檔ID

### 步驟2：準備人員數據

1. 在Google Sheets中創建人員數據表
2. 第一行必須是標題行（如：姓名、校名、獎項名稱、時數）
3. 從第二行開始輸入具體數據
4. 確保試算表的分享權限為「知道連結的使用者」或更開放
5. 複製試算表的URL或試算表ID

### 步驟3：使用系統生成獎狀

1. 載入模板：
   - 輸入Google Docs的URL或文檔ID
   - 點擊「載入模板」
   - 系統會自動識別高亮文字字段

2. 載入數據：
   - 輸入Google Sheets的URL或試算表ID
   - 指定數據範圍（如 A:Z）
   - 點擊「載入數據」
   - 檢查載入的數據是否正確

3. 欄位對應：
   - 將試算表中的欄位與模板中的高亮文字進行對應
   - 可以從下拉選單選擇或手動輸入
   - 點擊「預覽獎狀」查看效果

4. 生成獎狀：   
   - 確認欄位對應無誤後，點擊「生成所有獎狀」
   - 等待系統批量生成完成
   - 在結果頁面查看和下載所有獎狀

## 檔案結構

```
certificate-generator/
├── backend/
│   ├── controllers/
│   │   └── certificateController.js
│   ├── routes/                          # 新增這個資料夾
│   │   ├── index.js                     # 主路由檔案
│   │   └── certificateRoutes.js         # 獎狀相關路由
│   ├── services/
│   │   └── googleService.js
│   ├── .env
│   ├── server.js
│   ├── package.json
│   └── service-account-key.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── CertificateGenerator.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── .env
│   └── package.json
├── start-dev.sh
└── README.md
```

## API 接口說明

### GET /api/spreadsheet
獲取試算表數據
- 參數：`spreadsheetId`, `range`
- 返回：試算表的標題和數據

### GET /api/document-template  
獲取文檔模板信息
- 參數：`documentId`
- 返回：文檔標題和灰底文字列表

### POST /api/generate-certificates
批量生成獎狀
- 參數：`templateDocId`, `spreadsheetId`, `range`, `fieldMapping`
- 返回：生成的獎狀列表和連結

### POST /api/preview-certificate
預覽單個獎狀
- 參數：`templateDocId`, `sampleData`, `fieldMapping`  
- 返回：預覽文檔的連結

## 常見問題

### Q: 權限錯誤怎麼辦？
A: 確保：
1. Google文檔和試算表的分享權限設為「知道連結的使用者」
2. 服務帳戶有足夠的API權限
3. 服務帳戶金鑰文件路徑正確

### Q: 找不到灰底文字？
A: 確保在Google Docs中使用*醒目色彩功能*標示需要替換的文字，而不是文字顏色或背景色。

### Q: 生成的獎狀沒有替換文字？
A: 檢查：
1. 欄位對應配置是否正確
2. 模板中的高亮文字是否與配置的佔位符一致
3. 試算表數據是否完整

### Q: 系統運行緩慢？
A: Google API有速率限制，大量獎狀生成時會自動控制請求頻率，請耐心等待。

## 技術支援

如遇問題，請檢查：
1. 瀏覽器控制台的錯誤信息
2. 後端服務器的日誌輸出
3. Google Cloud Console中的API使用狀況

## 授權許可

本專案為教育和開發用途，請遵守Google API的使用條款。