// frontend/src/services/api.js
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class CertificateAPI {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // 通用請求方法
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    try {
      console.log(`API Request: ${options.method || 'GET'} ${url}`);
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // GET 請求
  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    
    return this.request(url, {
      method: 'GET'
    });
  }

  // POST 請求
  async post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // 獲取試算表數據
  async getSpreadsheetData(spreadsheetId, range) {
    return this.get('/certificates/spreadsheet-data', {
      spreadsheetId,
      range
    });
  }

  // 獲取文檔模板信息
  async getDocumentTemplate(documentId) {
    return this.get('/certificates/document-template', {
      documentId
    });
  }

  // 預覽獎狀
  async previewCertificate(templateDocId, sampleData, fieldMapping) {
    return this.post('/certificates/preview', {
      templateDocId,
      sampleData,
      fieldMapping
    });
  }

  // 生成獎狀
  async generateCertificates(templateDocId, spreadsheetId, range, fieldMapping) {
    return this.post('/certificates/generate', {
      templateDocId,
      spreadsheetId,
      range,
      fieldMapping
    });
  }

  // 檢查儲存空間
  async getStorageInfo() {
    return this.get('/certificates/storage');
  }

  // 清理臨時文件
  async cleanupFiles(olderThanHours = 1) {
    return this.post('/certificates/cleanup', {
      olderThanHours
    });
  }

  // 獲取資料夾內容
  async getFolderContents(folderId) {
    const params = folderId ? { folderId } : {};
    return this.get('/certificates/folder', params);
  }

  // 健康檢查
  async healthCheck() {
    return this.get('/health');
  }

  // 獲取 API 資訊
  async getApiInfo() {
    return this.get('/info');
  }
}

// 創建單例實例
const certificateAPI = new CertificateAPI();

// 導出 API 方法
export const {
  getSpreadsheetData,
  getDocumentTemplate,
  previewCertificate,
  generateCertificates,
  getStorageInfo,
  cleanupFiles,
  getFolderContents,
  healthCheck,
  getApiInfo
} = certificateAPI;

// 也導出整個類別實例
export default certificateAPI;