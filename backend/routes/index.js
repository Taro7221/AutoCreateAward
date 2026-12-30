// backend/routes/index.js
const express = require('express');
const certificateRoutes = require('./certificateRoutes');

const router = express.Router();

// 健康檢查
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Certificate Generator API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API 資訊
router.get('/info', (req, res) => {
  res.json({
    success: true,
    api: 'Certificate Generator API',
    version: '1.0.0',
    endpoints: {
      certificates: '/api/certificates',
      health: '/api/health',
      info: '/api/info'
    },
    documentation: {
      'GET /api/certificates/spreadsheet-data': '獲取試算表數據',
      'GET /api/certificates/document-template': '獲取文檔模板信息',
      'POST /api/certificates/preview': '預覽獎狀',
      'POST /api/certificates/generate': '生成獎狀',
      'GET /api/certificates/storage': '檢查儲存空間',
      'POST /api/certificates/cleanup': '清理臨時文件',
      'GET /api/certificates/folder': '獲取資料夾內容'
    }
  });
});

// 掛載獎狀相關路由
router.use('/certificates', certificateRoutes);

module.exports = router;