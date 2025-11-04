import React from 'react';
import { NavBar, Card, Empty } from 'react-vant';

const OrderManagementPage: React.FC = () => {
  return (
    <div className="order-management">
      <NavBar title="订单管理" />
      <div style={{ padding: '16px' }}>
        <Card>
          <Empty description="暂无订单数据" />
          <p style={{ textAlign: 'center', marginTop: '16px' }}>
            订单管理功能将在后续任务中实现
          </p>
        </Card>
      </div>
    </div>
  );
};

export default OrderManagementPage;