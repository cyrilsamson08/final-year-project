// ============================================
// App Layout — Sidebar + Header + Content
// ============================================
import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Layout } from 'antd';
import Sidebar from './Sidebar';
import Header from './Header';
import { useTheme } from '@contexts/ThemeContext';

const { Content } = Layout;

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { isDark } = useTheme();

  // Handle responsive layout
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 992; // lg breakpoint
      setIsMobile(mobile);
      if (mobile) setCollapsed(true);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <Layout className={`min-h-screen ${isDark ? 'dark bg-[#070B14]' : 'bg-gray-50'}`}>
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        isMobile={isMobile}
        onClose={() => setCollapsed(true)}
      />
      <Layout
        style={{
          background: 'transparent',
          transition: 'all 0.2s',
          marginLeft: isMobile ? 0 : 0 // Sider is statically mounted now, not absolute 
        }}
      >
        <Header
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          isMobile={isMobile}
        />
        <Content className="p-4 sm:p-6 lg:p-8 relative w-full pt-6 mx-auto overflow-x-hidden">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
