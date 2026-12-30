import React, { useState } from 'react';
import {
  Card,
  Input,
  Button,
  Steps,
  message,
  Spin,
  Table,
  Select,
  Form,
  Row,
  Col,
  Alert,
  Modal,
  Space
} from 'antd';
import {
  FileTextOutlined,
  TableOutlined,
  LinkOutlined,
  EyeOutlined,
  DownloadOutlined
} from '@ant-design/icons';
import certificateAPI from '../services/api';

const { Step } = Steps;
const { Option } = Select;

const CertificateGenerator = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  // 狀態管理
  const [documentId, setDocumentId] = useState('');
  const [spreadsheetId, setSpreadsheetId] = useState('');
  const [range, setRange] = useState('A:Z');
  const [templateInfo, setTemplateInfo] = useState(null);
  const [spreadsheetData, setSpreadsheetData] = useState(null);
  const [fieldMapping, setFieldMapping] = useState({});
  const [generatedCertificates, setGeneratedCertificates] = useState([]);
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewModalVisible, setPreviewModalVisible] = useState(false);

  // 提取文檔ID從Google Docs URL
  const extractDocumentId = (url) => {
    const match = url.match(/\/document\/d\/([a-zA-Z0-9-_]+)/);
    return match ? match[1] : url;
  };

  // 提取試算表ID從Google Sheets URL
  const extractSpreadsheetId = (url) => {
    const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    return match ? match[1] : url;
  };

  // 步驟1：載入模板文檔
  const loadTemplate = async () => {
    if (!documentId) {
      message.error('請輸入文檔ID或URL');
      return;
    }

    setLoading(true);
    try {
      const cleanDocId = extractDocumentId(documentId);
      const response = await certificateAPI.getDocumentTemplate(cleanDocId);
      
      if (response.success) {
        setTemplateInfo(response.data);
        message.success('模板載入成功');
        setCurrentStep(1);
      }
    } catch (error) {
      message.error(`載入模板失敗: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 步驟2：載入試算表數據
  const loadSpreadsheet = async () => {
    if (!spreadsheetId || !range) {
      message.error('請輸入試算表ID和範圍');
      return;
    }

    setLoading(true);
    try {
      const cleanSheetId = extractSpreadsheetId(spreadsheetId);
      const response = await certificateAPI.getSpreadsheetData(cleanSheetId, range);
      
      if (response.success) {
        setSpreadsheetData(response.data);
        message.success(`成功載入 ${response.data.data.length} 行數據`);
        setCurrentStep(2);
      }
    } catch (error) {
      message.error(`載入試算表失敗: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 步驟3：配置欄位對應
  const handleFieldMappingChange = (templateField, sheetField) => {
    setFieldMapping(prev => ({
      ...prev,
      [sheetField]: templateField
    }));
  };

  // 預覽獎狀
  const previewCertificate = async () => {
    if (!spreadsheetData?.data?.length || Object.keys(fieldMapping).length === 0) {
      message.error('請先完成欄位對應配置');
      return;
    }

    setLoading(true);
    try {
      const sampleData = spreadsheetData.data[0];
      const cleanDocId = extractDocumentId(documentId);
      
      const response = await certificateAPI.previewCertificate(
        cleanDocId,
        sampleData,
        fieldMapping
      );
      
      if (response.success) {
        setPreviewUrl(response.previewUrl);
        setPreviewModalVisible(true);
      }
    } catch (error) {
      message.error(`預覽失敗: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 生成所有獎狀
  const generateAllCertificates = async () => {
    if (!spreadsheetData?.data?.length || Object.keys(fieldMapping).length === 0) {
      message.error('請先完成欄位對應配置');
      return;
    }

    setLoading(true);
    try {
      const cleanDocId = extractDocumentId(documentId);
      const cleanSheetId = extractSpreadsheetId(spreadsheetId);
      
      const response = await certificateAPI.generateCertificates(
        cleanDocId,
        cleanSheetId,
        range,
        fieldMapping
      );
      
      if (response.success) {
        setGeneratedCertificates(response.certificates);
        message.success(response.message);
        setCurrentStep(3);
      }
    } catch (error) {
      message.error(`生成獎狀失敗: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 獎狀結果表格欄位
  const certificateColumns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '文檔連結',
      dataIndex: 'documentUrl',
      key: 'documentUrl',
      render: (url, record) => (
        <Button 
          type="link" 
          icon={<LinkOutlined />}
          onClick={() => window.open(url, '_blank')}
        >
          查看獎狀
        </Button>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button 
            size="small" 
            icon={<EyeOutlined />}
            onClick={() => window.open(record.documentUrl, '_blank')}
          >
            預覽
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <Card title="自動獎狀生成系統" style={{ marginBottom: '24px' }}>
        <Steps current={currentStep} style={{ marginBottom: '32px' }}>
          <Step 
            title="載入模板" 
            description="選擇Google Docs獎狀模板"
            icon={<FileTextOutlined />}
          />
          <Step 
            title="載入數據" 
            description="從Google Sheets載入人員數據"
            icon={<TableOutlined />}
          />
          <Step 
            title="欄位對應" 
            description="配置數據欄位與模板的對應關係"
          />
          <Step 
            title="生成結果" 
            description="查看生成的獎狀"
            icon={<DownloadOutlined />}
          />
        </Steps>

        {/* 步驟1: 載入模板 */}
        {currentStep === 0 && (
          <Card title="步驟 1: 載入獎狀模板" style={{ marginBottom: '24px' }}>
            <Alert
              message="操作說明"
              description="請在Google Docs中創建獎狀模板，並將要替換的文字用灰底標示（選中文字後點擊工具欄的高亮色彩按鈕）"
              type="info"
              showIcon
              style={{ marginBottom: '16px' }}
            />
            <Row gutter={16}>
              <Col span={18}>
                <Input
                  placeholder="請輸入Google Docs文檔ID或完整URL"
                  value={documentId}
                  onChange={(e) => setDocumentId(e.target.value)}
                  size="large"
                />
              </Col>
              <Col span={6}>
                <Button 
                  type="primary" 
                  size="large" 
                  loading={loading}
                  onClick={loadTemplate}
                  block
                >
                  載入模板
                </Button>
              </Col>
            </Row>
            {templateInfo && (
              <Alert
                message={`模板載入成功: ${templateInfo.title}`}
                description={`找到 ${templateInfo.highlightedTexts.length} 個高亮文字字段`}
                type="success"
                showIcon
                style={{ marginTop: '16px' }}
              />
            )}
          </Card>
        )}

        {/* 步驟2: 載入試算表數據 */}
        {currentStep === 1 && (
          <Card title="步驟 2: 載入人員數據" style={{ marginBottom: '24px' }}>
            <Alert
              message="操作說明"
              description="請確保Google Sheets的第一行為標題欄（如：姓名、校名、獎項名稱、時數等）"
              type="info"
              showIcon
              style={{ marginBottom: '16px' }}
            />
            <Row gutter={16} style={{ marginBottom: '16px' }}>
              <Col span={14}>
                <Input
                  placeholder="請輸入Google Sheets試算表ID或完整URL"
                  value={spreadsheetId}
                  onChange={(e) => setSpreadsheetId(e.target.value)}
                  size="large"
                />
              </Col>
              <Col span={4}>
                <Input
                  placeholder="範圍 (如: A:Z)"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  size="large"
                />
              </Col>
              <Col span={6}>
                <Button 
                  type="primary" 
                  size="large" 
                  loading={loading}
                  onClick={loadSpreadsheet}
                  block
                >
                  載入數據
                </Button>
              </Col>
            </Row>
            
            {spreadsheetData && (
              <>
                <Alert
                  message={`數據載入成功`}
                  description={`共載入 ${spreadsheetData.data.length} 行數據，欄位: ${spreadsheetData.headers.join(', ')}`}
                  type="success"
                  showIcon
                  style={{ marginBottom: '16px' }}
                />
                
                <Table
                  dataSource={spreadsheetData.data.slice(0, 5)}
                  columns={spreadsheetData.headers.map(header => ({
                    title: header,
                    dataIndex: header,
                    key: header,
                  }))}
                  pagination={false}
                  size="small"
                  style={{ marginBottom: '16px' }}
                />
                
                <Button 
                  type="primary" 
                  onClick={() => setCurrentStep(2)}
                >
                  下一步：配置欄位對應
                </Button>
              </>
            )}
          </Card>
        )}

        {/* 步驟3: 欄位對應配置 */}
        {currentStep === 2 && templateInfo && spreadsheetData && (
          <Card title="步驟 3: 欄位對應配置" style={{ marginBottom: '24px' }}>
            <Alert
              message="配置說明"
              description="請將試算表中的欄位與模板中的高亮文字進行對應"
              type="info"
              showIcon
              style={{ marginBottom: '16px' }}
            />
            
            <Form form={form} layout="vertical">
              {spreadsheetData.headers.map(header => (
                <Row key={header} gutter={16} style={{ marginBottom: '16px' }}>
                  <Col span={8}>
                    <strong>試算表欄位：{header}</strong>
                    <br />
                    <small>範例數據：{spreadsheetData.data[0]?.[header] || '無數據'}</small>
                  </Col>
                  <Col span={8}>
                    <Select
                      placeholder="選擇對應的模板字段"
                      value={fieldMapping[header]}
                      onChange={(value) => handleFieldMappingChange(value, header)}
                      style={{ width: '100%' }}
                      allowClear
                    >
                      {templateInfo.highlightedTexts.map((text, index) => (
                        <Option key={index} value={text.text.trim()}>
                          {text.text.trim()}
                        </Option>
                      ))}
                    </Select>
                  </Col>
                </Row>
              ))}
            </Form>

            <div style={{ marginTop: '24px' }}>
              <Space>
                <Button onClick={() => setCurrentStep(1)}>
                  上一步
                </Button>
                <Button 
                  type="default" 
                  icon={<EyeOutlined />}
                  loading={loading}
                  onClick={previewCertificate}
                  disabled={Object.keys(fieldMapping).length === 0}
                >
                  預覽獎狀
                </Button>
                <Button 
                  type="primary" 
                  loading={loading}
                  onClick={generateAllCertificates}
                  disabled={Object.keys(fieldMapping).length === 0}
                >
                  生成所有獎狀
                </Button>
              </Space>
            </div>
          </Card>
        )}

        {/* 步驟4: 生成結果 */}
        {currentStep === 3 && generatedCertificates.length > 0 && (
          <Card title="步驟 4: 生成結果" style={{ marginBottom: '24px' }}>
            <Alert
              message="生成完成"
              description={`成功生成 ${generatedCertificates.length} 份獎狀`}
              type="success"
              showIcon
              style={{ marginBottom: '16px' }}
            />
            
            <Table
              dataSource={generatedCertificates}
              columns={certificateColumns}
              rowKey="documentId"
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
              }}
            />

            <div style={{ marginTop: '16px' }}>
              <Button onClick={() => {
                setCurrentStep(0);
                setGeneratedCertificates([]);
                setFieldMapping({});
                setTemplateInfo(null);
                setSpreadsheetData(null);
              }}>
                重新開始
              </Button>
            </div>
          </Card>
        )}

        {/* 載入狀態 */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Spin size="large" />
            <div style={{ marginTop: '16px' }}>處理中，請稍候...</div>
          </div>
        )}
      </Card>

      {/* 預覽模態框 */}
      <Modal
        title="獎狀預覽"
        visible={previewModalVisible}
        onCancel={() => setPreviewModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setPreviewModalVisible(false)}>
            關閉
          </Button>,
          <Button 
            key="open" 
            type="primary" 
            onClick={() => window.open(previewUrl, '_blank')}
          >
            在新視窗中打開
          </Button>
        ]}
        width={800}
      >
        {previewUrl && (
          <iframe
            src={previewUrl}
            width="100%"
            height="600px"
            style={{ border: 'none' }}
            title="獎狀預覽"
          />
        )}
      </Modal>
    </div>
  );
};

export default CertificateGenerator;