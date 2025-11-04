import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Button, Badge } from 'react-vant';
import { 
  HomeO, 
  ShopO, 
  ShoppingCartO, 
  OrdersO, 
  ChatO, 
  UserO
} from '@react-vant/icons';
import { useAuthStore, authSelectors } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';
import './MemberLayout.css';

/**
 * 会员布局组件 - 桌面端设计
 * 包含顶部导航栏和左侧边栏
 */
const MemberLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore(authSelectors.getUser);
  const { logout } = useAuthStore();
  const cartItems = useCartStore(state => state.items);

  // 获取当前活跃的菜单
  const getActiveMenu = () => {
    const path = location.pathname;
    if (path === '/member' || path === '/member/') return 'home';
    if (path.startsWith('/member/products')) return 'products';
    if (path.startsWith('/member/cart')) return 'cart';
    if (path.startsWith('/member/orders')) return 'orders';
    if (path.startsWith('/member/messages')) return 'messages';
    if (path.startsWith('/member/profile')) return 'profile';
    return 'home';
  };

  // 获取页面标题
  const getPageTitle = () => {
    const activeMenu = getActiveMenu();
    const titles = {
      home: '首页',
      products: '商品中心',
      cart: '购物车',
      orders: '我的订单',
      messages: '留言板',
      profile: '个人中心'
    };
    return titles[activeMenu as keyof typeof titles] || '会员中心';
  };

  // 菜单切换处理
  const handleMenuClick = (menu: string) => {
    const routes = {
      home: '/member',
      products: '/member/products',
      cart: '/member/cart',
      orders: '/member/orders',
      messages: '/member/messages',
      profile: '/member/profile'
    };
    
    const route = routes[menu as keyof typeof routes];
    if (route) {
      navigate(route);
    }
  };

  // 登出处理
  const handleLogout = () => {
    logout();
    navigate('/auth/login');
  };

  // 计算购物车商品数量
  const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  // 菜单项配置
  const menuItems = [
    { key: 'home', label: '首页', icon: <HomeO /> },
    { key: 'products', label: '商品中心', icon: <ShopO /> },
    { key: 'cart', label: '购物车', icon: <ShoppingCartO />, badge: cartItemCount },
    { key: 'orders', label: '我的订单', icon: <OrdersO /> },
    { key: 'messages', label: '留言板', icon: <ChatO /> },
    { key: 'profile', label: '个人中心', icon: <UserO /> }
  ];

  return (
    <div className="member-layout">
      {/* 顶部导航栏 */}
      <header className="member-header">
        <div className="header-left">
          <h1 className="site-title">会员购物网站</h1>
        </div>
        <div className="header-center">
          <h2 className="page-title">{getPageTitle()}</h2>
        </div>
        <div className="header-right">
          {user && (
            <div className="user-info">
              <span className="username">{user.username}</span>
              <span className="points">积分: {user.total_points}</span>
              <Button 
                type="primary" 
                size="small" 
                onClick={handleLogout}
                className="logout-btn"
              >
                退出登录
              </Button>
            </div>
          )}
        </div>
      </header>

      <div className="member-body">
        {/* 左侧导航栏 */}
        <aside className="member-sidebar">
          <nav className="sidebar-nav">
            {menuItems.map(item => (
              <div
                key={item.key}
                className={`nav-item ${getActiveMenu() === item.key ? 'active' : ''}`}
                onClick={() => handleMenuClick(item.key)}
              >
                <div className="nav-icon">
                  {item.badge && item.badge > 0 ? (
                    <Badge content={item.badge} max={99}>
                      {item.icon}
                    </Badge>
                  ) : (
                    item.icon
                  )}
                </div>
                <span className="nav-label">{item.label}</span>
              </div>
            ))}
          </nav>
        </aside>

        {/* 主要内容区域 */}
        <main className="member-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MemberLayout;