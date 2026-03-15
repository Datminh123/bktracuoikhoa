import React, { useState } from 'react';
import { ConfigProvider, Layout, Menu, theme } from 'antd';
import { TeamOutlined, ApartmentOutlined } from '@ant-design/icons';
import TeacherList from './pages/TeacherList';
import PositionList from './pages/PositionList';
import './App.css';

const { Sider, Content, Header } = Layout;

function App() {
  const [currentPage, setCurrentPage] = useState('teachers');

  const menuItems = [
    {
      key: 'teachers',
      icon: <TeamOutlined />,
      label: 'Giáo viên',
    },
    {
      key: 'positions',
      icon: <ApartmentOutlined />,
      label: 'Vị trí công tác',
    },
  ];

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#7265e6',
          borderRadius: 8,
          colorBgContainer: '#1e1e2d',
          colorBgElevated: '#252536',
          colorBgLayout: '#161625',
          colorText: '#e0e0e0',
          colorTextSecondary: '#8e8ea0',
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        },
        components: {
          Table: {
            headerBg: '#252536',
            headerColor: '#b0b0c0',
            rowHoverBg: '#2a2a3d',
            borderColor: '#2e2e42',
            colorBgContainer: '#1e1e2d',
          },
          Menu: {
            darkItemBg: '#161625',
            darkItemSelectedBg: '#7265e633',
            darkItemHoverBg: '#252536',
            darkItemSelectedColor: '#7265e6',
          },
          Drawer: {
            colorBgElevated: '#1e1e2d',
          },
          Input: {
            colorBgContainer: '#252536',
            colorBorder: '#3a3a50',
          },
          Select: {
            colorBgContainer: '#252536',
            colorBorder: '#3a3a50',
          },
          DatePicker: {
            colorBgContainer: '#252536',
            colorBorder: '#3a3a50',
          },
          Button: {
            defaultBg: '#252536',
            defaultBorderColor: '#3a3a50',
            defaultColor: '#e0e0e0',
          },
        },
      }}
    >
      <Layout style={{ minHeight: '100vh' }}>
        <Sider
          width={220}
          style={{
            background: '#161625',
            borderRight: '1px solid #2e2e42',
          }}
        >
          <div className="logo">
            <span className="logo-icon">🎓</span>
            <span className="logo-text">Quản lý GV</span>
          </div>
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[currentPage]}
            onClick={(e) => setCurrentPage(e.key)}
            items={menuItems}
            style={{ borderRight: 'none' }}
          />
        </Sider>
        <Layout>
          <Header style={{
            background: '#1e1e2d',
            padding: '0 24px',
            borderBottom: '1px solid #2e2e42',
            display: 'flex',
            alignItems: 'center',
          }}>
            <h3 style={{ color: '#e0e0e0', margin: 0 }}>
              {currentPage === 'teachers' ? '📋 Quản lý Giáo viên' : '📌 Quản lý Vị trí công tác'}
            </h3>
          </Header>
          <Content style={{
            margin: 24,
            padding: 24,
            background: '#1e1e2d',
            borderRadius: 12,
            minHeight: 280,
          }}>
            {currentPage === 'teachers' ? <TeacherList /> : <PositionList />}
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
}

export default App;
