import { createBrowserRouter, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { Loading } from 'react-vant';

// 布局组件
import MemberLayout from '../components/Layout/MemberLayout';
import AdminLayout from '../components/Layout/AdminLayout';
import AuthLayout from '../components/Layout/AuthLayout';

// 路由守卫
import ProtectedRoute from '../components/Route/ProtectedRoute';
import AdminRoute from '../components/Route/AdminRoute';

// 错误页面
import NotFoundPage from '../pages/NotFound';
import ErrorBoundary from '../components/ErrorBoundary';

// 懒加载组件
const LoginPage = lazy(() => import('../pages/auth/Login'));
const RegisterPage = lazy(() => import('../pages/auth/Register'));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPassword'));
const AuthCallbackPage = lazy(() => import('../pages/auth/Callback'));

// 会员页面
const MemberHomePage = lazy(() => import('../pages/member/Home'));
const ProductsPage = lazy(() => import('../pages/member/Products'));
const ProductDetailPage = lazy(() => import('../pages/member/ProductDetail'));
const CartPage = lazy(() => import('../pages/member/Cart'));
const OrdersPage = lazy(() => import('../pages/member/Orders'));
const OrderDetailPage = lazy(() => import('../pages/member/OrderDetail'));
const MessagesPage = lazy(() => import('../pages/member/Messages'));
const ProfilePage = lazy(() => import('../pages/member/Profile'));

// 管理员页面
const AdminDashboardPage = lazy(() => import('../pages/admin/Dashboard'));
const UserManagementPage = lazy(() => import('../pages/admin/UserManagement'));
const ProductManagementPage = lazy(() => import('../pages/admin/ProductManagement'));
const OrderManagementPage = lazy(() => import('../pages/admin/OrderManagement'));
const MessageManagementPage = lazy(() => import('../pages/admin/MessageManagement'));

// 加载组件
const PageLoading = () => (
    <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '200px'
    }}>
        <Loading size="24px">加载中...</Loading>
    </div>
);

// 懒加载包装器
const LazyWrapper = ({ children }: { children: React.ReactNode }) => (
    <Suspense fallback={<PageLoading />}>
        <ErrorBoundary>
            {children}
        </ErrorBoundary>
    </Suspense>
);

// 创建路由配置
export const router = createBrowserRouter([
    {
        path: '/',
        element: <Navigate to="/member" replace />,
    },

    // 认证相关路由
    {
        path: '/auth',
        element: <AuthLayout />,
        children: [
            {
                path: 'login',
                element: (
                    <LazyWrapper>
                        <LoginPage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'register',
                element: (
                    <LazyWrapper>
                        <RegisterPage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'forgot-password',
                element: (
                    <LazyWrapper>
                        <ForgotPasswordPage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'callback',
                element: (
                    <LazyWrapper>
                        <AuthCallbackPage />
                    </LazyWrapper>
                ),
            },
            {
                index: true,
                element: <Navigate to="/auth/login" replace />,
            },
        ],
    },

    // 会员路由
    {
        path: '/member',
        element: (
            <ProtectedRoute>
                <MemberLayout />
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: (
                    <LazyWrapper>
                        <MemberHomePage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'products',
                element: (
                    <LazyWrapper>
                        <ProductsPage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'products/:id',
                element: (
                    <LazyWrapper>
                        <ProductDetailPage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'cart',
                element: (
                    <LazyWrapper>
                        <CartPage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'orders',
                element: (
                    <LazyWrapper>
                        <OrdersPage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'orders/:id',
                element: (
                    <LazyWrapper>
                        <OrderDetailPage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'messages',
                element: (
                    <LazyWrapper>
                        <MessagesPage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'profile',
                element: (
                    <LazyWrapper>
                        <ProfilePage />
                    </LazyWrapper>
                ),
            },
        ],
    },

    // 管理员路由
    {
        path: '/admin',
        element: (
            <AdminRoute>
                <AdminLayout />
            </AdminRoute>
        ),
        children: [
            {
                index: true,
                element: (
                    <LazyWrapper>
                        <AdminDashboardPage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'users',
                element: (
                    <LazyWrapper>
                        <UserManagementPage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'products',
                element: (
                    <LazyWrapper>
                        <ProductManagementPage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'orders',
                element: (
                    <LazyWrapper>
                        <OrderManagementPage />
                    </LazyWrapper>
                ),
            },
            {
                path: 'messages',
                element: (
                    <LazyWrapper>
                        <MessageManagementPage />
                    </LazyWrapper>
                ),
            },
        ],
    },

    // 404 页面
    {
        path: '*',
        element: <NotFoundPage />,
    },
]);

export default router;