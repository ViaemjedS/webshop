import React from 'react';
import { NavBar, Card, Empty, Button } from 'react-vant';

const CartPage: React.FC = () => {
  return (
    <div className="cart-page">
      <NavBar title="购物车" />
      <div style={{ padding: '16px' }}>
        <Empty description="购物车为空" />
        <Card style={{ marginTop: '16px' }}>
          <p>购物车功能将在后续任务中实现</p>
          <Button type="primary" block style={{ marginTop: '16px' }}>
            去购物
          </Button>
        </Card>
      </div>
    </div>
  );
};

export default CartPage;