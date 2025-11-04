import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore, authSelectors } from '../../stores/authStore';
import ProtectedRoute from './ProtectedRoute';

interface AdminRouteProps {
  children: React.ReactNode;
}

/**
 * 管理员路由组件
 * 需要管理员权限才能访问
 */
const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const location = useLocation();
  const user = useAuthStore(authSelectors.getUser);

  return (
    <ProtectedRoute>
      {user?.role === 'ADMIN' ? (
        children
      ) : (
        <Navigate 
          to="/member" 
          state={{ from: location.pathname }} 
          replace 
        />
      )}
    </ProtectedRoute>
  );
};

export default AdminRoute;