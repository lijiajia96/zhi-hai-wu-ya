import React from 'react'
import { Layout, ConfigProvider } from 'antd'
import Workbench from './pages/Workbench'

const { Header, Content } = Layout

// ============================================
// UI-UX-PRO-MAX DESIGN SYSTEM THEME
// Pattern: Interactive Demo + Feature-Rich
// Style: Micro-interactions
// Colors: Navy Professional (#2563EB) + CTA Orange (#F97316)
// Typography: Plus Jakarta Sans
// ============================================
const professionalTheme = {
  token: {
    // Core Colors - Navy Professional
    colorPrimary: '#2563EB',
    colorPrimaryHover: '#3B82F6',
    colorPrimaryActive: '#1D4ED8',
    
    // Status Colors
    colorSuccess: '#10B981',
    colorSuccessHover: '#34D399',
    colorSuccessActive: '#059669',
    colorWarning: '#F59E0B',
    colorWarningHover: '#FBBF24',
    colorWarningActive: '#D97706',
    colorError: '#EF4444',
    colorErrorHover: '#F87171',
    colorErrorActive: '#DC2626',
    colorInfo: '#06B6D4',
    colorInfoHover: '#22D3EE',
    colorInfoActive: '#0891B2',
    
    // Neutral - Slate System
    colorBgBase: '#F8FAFC',
    colorBgContainer: '#FFFFFF',
    colorBgElevated: '#FFFFFF',
    colorBgSpotlight: 'rgba(37, 99, 235, 0.08)',
    colorText: '#1E293B',
    colorTextSecondary: '#64748B',
    colorTextTertiary: '#94A3B8',
    colorBorder: '#E2E8F0',
    colorBorderSecondary: '#F1F5F9',
    colorSplit: '#F1F5F9',
    
    // Border Radius - Soft Modern
    borderRadius: 8,
    borderRadiusLG: 12,
    borderRadiusSM: 6,
    borderRadiusXS: 4,
    borderRadiusOuter: 16,
    
    // Typography - Plus Jakarta Sans
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    fontFamilyCode: "'JetBrains Mono', monospace",
    fontSize: 14,
    fontSizeLG: 16,
    fontSizeXL: 18,
    fontSizeHeading1: 36,
    fontSizeHeading2: 30,
    fontSizeHeading3: 24,
    fontSizeHeading4: 20,
    fontSizeHeading5: 18,
    lineHeight: 1.5,
    lineHeightLG: 1.6,
    
    // Font Weights
    fontWeightStrong: 600,
    
    // Control Sizes
    controlHeight: 44,
    controlHeightLG: 52,
    controlHeightSM: 36,
    
    // Animation - Micro-interactions (50-150ms)
    motionDurationMid: '0.1s',
    motionDurationSlow: '0.15s',
    motionEaseInOut: 'ease-out',
  },
  
  components: {
    // Button - Micro-interaction optimized
    Button: {
      primaryColor: '#FFFFFF',
      primaryShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
      borderRadius: 8,
      controlHeight: 44,
      controlHeightLG: 52,
      controlHeightSM: 36,
      defaultShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
    },
    
    // Card - Elevation based
    Card: {
      borderRadiusLG: 16,
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04)',
      boxShadowSecondary: '0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
      headerBg: '#FFFFFF',
    },
    
    // Input - Focus state optimized
    Input: {
      borderRadius: 8,
      controlHeight: 44,
      colorBorder: '#E2E8F0',
      hoverBorderColor: '#3B82F6',
      activeBorderColor: '#2563EB',
      activeShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)',
    },
    
    // Tabs
    Tabs: {
      itemSelectedColor: '#2563EB',
      itemColor: '#64748B',
      itemHoverColor: '#1E293B',
      inkBarColor: '#2563EB',
      horizontalItemPadding: '16px 20px',
      borderRadius: 8,
    },
    
    // Menu
    Menu: {
      itemSelectedBg: 'linear-gradient(90deg, rgba(37, 99, 235, 0.1), rgba(59, 130, 246, 0.05))',
      itemSelectedColor: '#2563EB',
      itemHoverBg: '#F8FAFC',
      itemColor: '#64748B',
      itemBorderRadius: 8,
    },
    
    // Tag - Capsule style
    Tag: {
      borderRadius: 9999,
      defaultBg: '#F8FAFC',
      defaultColor: '#475569',
    },
    
    // Table - Clean modern
    Table: {
      borderRadiusLG: 12,
      headerBg: '#F8FAFC',
      headerColor: '#475569',
      borderColor: '#F1F5F9',
      rowHoverBg: '#F8FAFC',
    },
    
    // Modal
    Modal: {
      borderRadiusLG: 16,
    },
    
    // Select
    Select: {
      borderRadius: 8,
      controlHeight: 44,
      colorBorder: '#E2E8F0',
      hoverBorderColor: '#3B82F6',
      activeShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)',
    },
    
    // Descriptions
    Descriptions: {
      labelBg: '#F8FAFC',
    },
    
    // Message
    Message: {
      contentBg: '#FFFFFF',
    },
  },
}

const App: React.FC = () => {
  return (
    <ConfigProvider theme={professionalTheme}>
      <Layout className="min-h-screen" style={{ background: '#F8FAFC' }}>
        {/* Professional Header - Sticky Elevated */}
        <Header 
          className="border-b" 
          style={{ 
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderColor: 'rgba(226, 232, 240, 1)', 
            height: '72px', 
            lineHeight: '72px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.04)',
            position: 'sticky',
            top: 0,
            zIndex: 100,
          }}
        >
          <div className="px-8 flex items-center justify-between h-full container-max w-full">
            <div className="flex items-center gap-4">
              {/* 职海无涯 Logo - 海洋罗盘 Logo */}
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden" 
                style={{ 
                  background: 'linear-gradient(135deg, #0C4A6D 0%, #0284C7 50%, #0891B2 100%)',
                  boxShadow: '0 6px 20px rgba(6, 182, 212, 0.35)',
                }}
              >
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="14" cy="14" r="11" stroke="white" strokeWidth="1.5" fill="none" opacity="0.4"/>
                  <circle cx="14" cy="14" r="7" stroke="white" strokeWidth="1" fill="none" opacity="0.6"/>
                  <path d="M14 4 L16 10 L14 8 L12 10 Z" fill="#F97316"/>
                  <path d="M14 24 L16 18 L14 20 L12 18 Z" fill="white" opacity="0.9"/>
                  <path d="M4 14 L10 16 L8 14 L10 12 Z" fill="white" opacity="0.7"/>
                  <path d="M24 14 L18 16 L20 14 L18 12 Z" fill="white" opacity="0.7"/>
                  <circle cx="14" cy="14" r="2.5" fill="white"/>
                  <path d="M2 22 Q7 20 10 22 Q14 24 18 22 Q23 20 26 22" stroke="white" strokeWidth="1.5" fill="none" opacity="0.5"/>
                  <path d="M0 25 Q5 23 8 25 Q12 27 16 25 Q21 23 28 25" stroke="white" strokeWidth="1" fill="none" opacity="0.3"/>
                </svg>
              </div>
              <div>
                <h1 
                  className="text-2xl m-0 bg-gradient-to-r from-slate-800 via-cyan-700 to-blue-600 bg-clip-text text-transparent" 
                  style={{ 
                    fontFamily: "'Noto Serif SC', 'ZCOOL XiaoWei', serif", 
                    fontWeight: 900,
                    lineHeight: '1.2',
                    letterSpacing: '0.1em',
                  }}
                >
                  职海无涯
                </h1>
                <p className="text-xs m-0" style={{ color: '#64748B', lineHeight: '1', marginTop: '4px', letterSpacing: '0.15em' }}>AI 职业导航</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span 
                className="text-sm px-4 py-1.5 rounded-full font-semibold" 
                style={{ 
                  background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1), rgba(249, 115, 22, 0.08))', 
                  color: '#2563EB',
                }}
              >
                ✨ AI Powered
              </span>
            </div>
          </div>
        </Header>

        {/* Main Content - Feature-Rich Layout */}
        <Content style={{ background: 'transparent' }}>
          <div className="container-max">
            <Workbench />
          </div>
        </Content>
      </Layout>
    </ConfigProvider>
  )
}

export default App
