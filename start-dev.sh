#!/bin/bash

echo "🚀 啟動獎狀生成系統開發環境"

# 檢查Node.js是否安裝
if ! command -v node &> /dev/null; then
    echo "Node.js 未安裝，請先安裝 Node.js"
    exit 1
fi

# 檢查服務帳戶金鑰文件
if [ ! -f "./backend/service-account-key.json" ]; then
    echo "找不到 service-account-key.json 文件"
    echo "請將Google服務帳戶金鑰文件放置在 backend/ 目錄下"
    exit 1
fi

echo "安裝後端依賴..."
cd backend
npm install
cd ..

echo "安裝前端依賴..."
cd frontend
npm install
cd ..

echo "啟動後端服務器..."
cd backend
npm run dev &
BACKEND_PID=$!

echo "等待後端服務器啟動..."
sleep 5

echo "啟動前端應用..."
cd ../frontend
npm start &
FRONTEND_PID=$!

echo "系統啟動完成!"
echo "前端地址: http://localhost:3000"
echo "後端地址: http://localhost:5000"
echo ""
echo "按 Ctrl+C 停止服務"

# 等待用戶中斷
wait $FRONTEND_PID $BACKEND_PID