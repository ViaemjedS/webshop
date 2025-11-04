import React, { useEffect } from 'react';
import { Loading } from 'react-vant';
import { useAuthStore } from '../stores/authStore';
import { testSupabaseConnection, testSupabaseAuth } from '../utils/testSupabase';

interface AuthProviderProps {
  children: React.ReactNode;
}

/**
 * 认证提供者组件
 * 负责在应用启动时初始化认证状态
 */
const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { isInitialized, loading, initialize } = useAuthStore();

  useEffect(() => {
    // 应用启动时测试Supabase连接并初始化认证状态
    const initializeApp = async () => {
      if (!isInitialized) {
        // Test Supabase connection
        await testSupabaseConnection();
        await testSupabaseAuth();

        // Initialize auth state
        initialize();
      }
    };

    initializeApp();
  }, [isInitialized, initialize]);

  // 如果认证状态未初始化，显示加载状态
  if (!isInitialized || loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        gap: '16px',
        backgroundColor: '#f7f8fa'
      }}>
        <Loading size="24px" />
        <div style={{
          color: '#969799',
          fontSize: '14px',
          textAlign: 'center'
        }}>
          正在初始化应用...
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthProvider;