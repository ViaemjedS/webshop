import React from 'react';
import { useParams } from 'react-router-dom';
import { NavBar, Card } from 'react-vant';

const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="order-detail">
      <NavBar title="订单详情" />
      <Card style={{ margin: '16px' }}>
        <h3>订单详情页面</h3>
        <p>订单ID: {id}</p>
        <p>订单详情功能将在后续任务中实现</p>
      </Card>
    </div>
  );
};

export default OrderDetailPage;