const GoogleService = require('../services/googleService');

class CertificateController {
  constructor() {
    this.googleService = new GoogleService();
  }

  // 獲取試算表數據
  async getSpreadsheetData(req, res) {
    try {
      const { spreadsheetId, range } = req.query;
      
      if (!spreadsheetId || !range) {
        return res.status(400).json({
          success: false,
          message: '缺少必要參數：spreadsheetId 或 range'
        });
      }

      const data = await this.googleService.getSheetData(spreadsheetId, range);
      
      res.json({
        success: true,
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: '獲取試算表數據失敗',
        error: error.message
      });
    }
  }

  // 獲取文檔模板信息
  async getDocumentTemplate(req, res) {
    try {
      const { documentId } = req.query;
      
      if (!documentId) {
        return res.status(400).json({
          success: false,
          message: '缺少必要參數：documentId'
        });
      }

      const document = await this.googleService.getDocumentContent(documentId);
      const highlightedTexts = this.googleService.findHighlightedText(document);
      
      res.json({
        success: true,
        data: {
          title: document.title,
          highlightedTexts
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: '獲取文檔模板失敗',
        error: error.message
      });
    }
  }

  // 生成獎狀
  async generateCertificates(req, res) {
    try {
      const { 
        templateDocId, 
        spreadsheetId, 
        range, 
        fieldMapping 
      } = req.body;

      if (!templateDocId || !spreadsheetId || !range || !fieldMapping) {
        return res.status(400).json({
          success: false,
          message: '缺少必要參數'
        });
      }

      // 獲取試算表數據
      const sheetData = await this.googleService.getSheetData(spreadsheetId, range);
      
      const generatedCertificates = [];

      // 為每行數據生成一個獎狀
      for (let i = 0; i < sheetData.data.length; i++) {
        const rowData = sheetData.data[i];
        
        // 生成新的文檔標題
        const certificateTitle = `獎狀_${rowData[fieldMapping.name] || 'Unknown'}_${Date.now()}_${i}`;
        
        // 複製模板文檔
        const newDocId = await this.googleService.copyDocument(templateDocId, certificateTitle);
        
        // 準備替換的文字對應
        const replacements = {};
        Object.keys(fieldMapping).forEach(field => {
          const placeholder = fieldMapping[field]; // 模板中的佔位符
          const value = rowData[field] || ''; // 試算表中的值
          replacements[placeholder] = value;
        });

        // 替換文檔中的文字
        await this.googleService.replaceTextInDocument(newDocId, replacements);
        
        // 設定文檔為公開可讀
        await this.googleService.makeDocumentPublic(newDocId);
        
        generatedCertificates.push({
          name: rowData[fieldMapping.name] || 'Unknown',
          documentId: newDocId,
          documentUrl: `https://docs.google.com/document/d/${newDocId}/edit`,
          data: rowData
        });
      }

      res.json({
        success: true,
        message: `成功生成 ${generatedCertificates.length} 份獎狀`,
        certificates: generatedCertificates
      });

    } catch (error) {
      console.error('生成獎狀錯誤:', error);
      res.status(500).json({
        success: false,
        message: '生成獎狀失敗',
        error: error.message
      });
    }
  }

  // 預覽單個獎狀
  async previewCertificate(req, res) {
    try {
      const { templateDocId, sampleData, fieldMapping } = req.body;

      if (!templateDocId || !sampleData || !fieldMapping) {
        return res.status(400).json({
          success: false,
          message: '缺少必要參數'
        });
      }

      // 創建預覽文檔
      const previewTitle = `預覽獎狀_${Date.now()}`;
      const previewDocId = await this.googleService.copyDocument(templateDocId, previewTitle);

      // 準備替換的文字
      const replacements = {};
      Object.keys(fieldMapping).forEach(field => {
        const placeholder = fieldMapping[field];
        const value = sampleData[field] || '';
        replacements[placeholder] = value;
      });

      // 替換預覽文檔中的文字
      await this.googleService.replaceTextInDocument(previewDocId, replacements);
      
      // 設定文檔為公開可讀
      await this.googleService.makeDocumentPublic(previewDocId);

      res.json({
        success: true,
        previewUrl: `https://docs.google.com/document/d/${previewDocId}/edit`,
        documentId: previewDocId
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: '預覽獎狀失敗',
        error: error.message
      });
    }
  }
}

module.exports = CertificateController;