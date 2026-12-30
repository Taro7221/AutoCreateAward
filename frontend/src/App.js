import React from 'react';
import { ConfigProvider } from 'antd';
import zhTW from 'antd/locale/zh_TW';
import CertificateGenerator from './components/CertificateGenerator';
import './App.css';

function App() {
  return (
    <ConfigProvider locale={zhTW}>
      <div className="App">
        <header className="App-header">
          <h1>自動獎狀生成系統</h1>
          <p>整合Google Docs與Google Sheets的獎狀批量生成工具</p>
        </header>
        <main>
          <CertificateGenerator />
        </main>
        <footer className="App-footer">
          <p>© 獎狀生成系統. 使用Google Workspace API開發.</p>
        </footer>
      </div>
    </ConfigProvider>
  );
}

export default App;