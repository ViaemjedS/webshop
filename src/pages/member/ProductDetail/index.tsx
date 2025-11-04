import React from 'react';
import { useParams } from 'react-router-dom';
import { NavBar, Card, Button } from 'react-vant';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="product-detail">
      <NavBar title="商品详情" />
      <Card style={{ margin: '16px' }}>
        <h3>商品详情页面</h3>
        <p>商品ID: {id}</p>
        <p>商品详情功能将在后续任务中实现</p>
        <Button type="primary" block style={{ marginTop: '16px' }}>
          加入购物车
        </Button>
      </Card>
    </div>
  );
};

export default ProductDetailPage;