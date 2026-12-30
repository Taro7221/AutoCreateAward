const { google } = require('googleapis');
const path = require('path');

class GoogleService {
  constructor() {
    this.auth = new google.auth.GoogleAuth({
      keyFile: process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH,
      scopes: [
        'https://www.googleapis.com/auth/documents',
        'https://www.googleapis.com/auth/spreadsheets',
        'https://www.googleapis.com/auth/drive'
      ]
    });
    
    this.docs = google.docs({ version: 'v1', auth: this.auth });
    this.sheets = google.sheets({ version: 'v4', auth: this.auth });
    this.drive = google.drive({ version: 'v3', auth: this.auth });
  }

  // 讀取試算表數據
  async getSheetData(spreadsheetId, range) {
    try {
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId,
        range
      });
      
      const rows = response.data.values;
      if (!rows || rows.length === 0) {
        throw new Error('試算表中沒有數據');
      }

      // 第一行作為標題行
      const headers = rows[0];
      const data = rows.slice(1).map(row => {
        const obj = {};
        headers.forEach((header, index) => {
          obj[header] = row[index] || '';
        });
        return obj;
      });

      return { headers, data };
    } catch (error) {
      console.error('讀取試算表錯誤:', error);
      throw error;
    }
  }

  // 讀取文檔內容
  async getDocumentContent(documentId) {
    try {
      const response = await this.docs.documents.get({
        documentId
      });
      return response.data;
    } catch (error) {
      console.error('讀取文檔錯誤:', error);
      throw error;
    }
  }

  // 查找灰底文字（高亮文字）
  findHighlightedText(document) {
    const highlightedTexts = [];
    
    if (document.body && document.body.content) {
      document.body.content.forEach(element => {
        if (element.paragraph && element.paragraph.elements) {
          element.paragraph.elements.forEach(paragraphElement => {
            if (paragraphElement.textRun) {
              const textRun = paragraphElement.textRun;
              const textStyle = textRun.textStyle;
              
              // 檢查是否有背景色（灰底）
              if (textStyle && textStyle.backgroundColor) {
                highlightedTexts.push({
                  text: textRun.content,
                  startIndex: paragraphElement.startIndex,
                  endIndex: paragraphElement.endIndex
                });
              }
            }
          });
        }
      });
    }
    
    return highlightedTexts;
  }

  // 複製文檔
  async copyDocument(originalDocId, newTitle) {
    try {
      const response = await this.drive.files.copy({
        fileId: originalDocId,
        requestBody: {
          name: newTitle
        }
      });
      return response.data.id;
    } catch (error) {
      console.error('複製文檔錯誤:', error);
      throw error;
    }
  }

  // 批量替換文檔文字
  async replaceTextInDocument(documentId, replacements) {
    try {
      const requests = [];
      
      // 為每個替換創建請求
      Object.keys(replacements).forEach(placeholder => {
        requests.push({
          replaceAllText: {
            containsText: {
              text: placeholder,
              matchCase: false
            },
            replaceText: replacements[placeholder]
          }
        });
      });

      if (requests.length > 0) {
        await this.docs.documents.batchUpdate({
          documentId,
          requestBody: {
            requests
          }
        });
      }

      return true;
    } catch (error) {
      console.error('替換文字錯誤:', error);
      throw error;
    }
  }

  // 設定文檔權限為公開可讀
  async makeDocumentPublic(documentId) {
    try {
      await this.drive.permissions.create({
        fileId: documentId,
        requestBody: {
          role: 'reader',
          type: 'anyone'
        }
      });
      return true;
    } catch (error) {
      console.error('設定權限錯誤:', error);
      throw error;
    }
  }
}

module.exports = GoogleService;