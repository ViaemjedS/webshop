import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loading } from 'react-vant';
import { useAuthStore, authSelectors } from '../../stores/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * 受保护的路由组件
 * 需要用户登录才能访问
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated, isInitialized, loading, initialize } = useAuthStore();
  const user = useAuthStore(authSelectors.getUser);

  // 初始化认证状态
  useEffect(() => {
    if (!isInitialized) {
      initialize();
    }
  }, [isInitialized, initialize]);

  // 如果正在加载或未初始化，显示加载状态
  if (loading || !isInitialized) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        flexDirection: 'column',
        gap: '16px'
      }}>
        <Loading size="24px" />
        <div style={{ color: '#969799', fontSize: '14px' }}>
          正在验证登录状态...
        </div>
      </div>
    );
  }

  // 如果未认证，重定向到登录页面
  if (!isAuthenticated || !user) {
    return (
      <Navigate 
        to="/auth/login" 
        state={{ from: location.pathname }} 
        replace 
      />
    );
  }

  // 如果是管理员访问会员页面，重定向到管理员页面
  if (user.role === 'ADMIN' && location.pathname.startsWith('/member')) {
    return <Navigate to="/admin" replace />;
  }

  // 如果是会员访问管理员页面，重定向到会员页面
  if (user.role === 'MEMBER' && location.pathname.startsWith('/admin')) {
    return <Navigate to="/member" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;