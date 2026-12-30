// backend/routes/certificateRoutes.js
const express = require('express');
const CertificateController = require('../controllers/certificateController');

const router = express.Router();
const certificateController = new CertificateController();

// 獲取試算表數據
// GET /api/certificates/spreadsheet-data?spreadsheetId=xxx&range=Sheet1!A1:C10
router.get('/spreadsheet-data', (req, res) => {
  certificateController.getSpreadsheetData(req, res);
});

// 獲取文檔模板信息
// GET /api/certificates/document-template?documentId=xxx
router.get('/document-template', (req, res) => {
  certificateController.getDocumentTemplate(req, res);
});

// 預覽單個獎狀
// POST /api/certificates/preview
router.post('/preview', (req, res) => {
  certificateController.previewCertificate(req, res);
});

// 生成多個獎狀
// POST /api/certificates/generate
router.post('/generate', (req, res) => {
  certificateController.generateCertificates(req, res);
});

// 檢查 Drive 空間狀態
// GET /api/certificates/storage
router.get('/storage', (req, res) => {
  certificateController.checkDriveStorage(req, res);
});

// 手動清理臨時文件
// POST /api/certificates/cleanup
router.post('/cleanup', (req, res) => {
  certificateController.manualCleanup(req, res);
});

// 獲取資料夾內容
// GET /api/certificates/folder?folderId=xxx (可選，有預設值)
router.get('/folder', (req, res) => {
  certificateController.getFolderContents(req, res);
});

module.exports = router;