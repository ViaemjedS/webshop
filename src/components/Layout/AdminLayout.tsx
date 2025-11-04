import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { NavBar, Tabbar, TabbarItem } from 'react-vant';
import { HomeO, UserO, ShopO, ChatO, OrdersO } from '@react-vant/icons';

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleTabChange = (name: string | number) => {
    navigate(name as string);
  };

  const getActiveTab = () => {
    const path = location.pathname;
    if (path === '/admin') return '/admin';
    if (path.startsWith('/admin/users')) return '/admin/users';
    if (path.startsWith('/admin/products')) return '/admin/products';
    if (path.startsWith('/admin/orders')) return '/admin/orders';
    if (path.startsWith('/admin/messages')) return '/admin/messages';
    return '/admin';
  };

  return (
    <div className="admin-layout">
      <NavBar title="管理后台" />
      <div className="admin-content">
        <Outlet />
      </div>
      <Tabbar value={getActiveTab()} onChange={handleTabChange}>
        <TabbarItem name="/admin" icon={<HomeO />}>
          仪表板
        </TabbarItem>
        <TabbarItem name="/admin/users" icon={<UserO />}>
          用户管理
        </TabbarItem>
        <TabbarItem name="/admin/products" icon={<ShopO />}>
          商品管理
        </TabbarItem>
        <TabbarItem name="/admin/orders" icon={<OrdersO />}>
          订单管理
        </TabbarItem>
        <TabbarItem name="/admin/messages" icon={<ChatO />}>
          留言管理
        </TabbarItem>
      </Tabbar>
    </div>
  );
};

export default AdminLayout;