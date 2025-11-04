import React from 'react';
import { Button, Card, Grid, GridItem } from 'react-vant';
import { ShopO, OrdersO, ChatO, UserO } from '@react-vant/icons';
import { useNavigate } from 'react-router-dom';

const MemberHomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="member-home">
      <Card style={{ margin: '16px' }}>
        <Card.Header>欢迎回来</Card.Header>
        <Card.Body>
          <p>欢迎使用会员购物系统</p>
        </Card.Body>
      </Card>
      
      <Grid gutter={16} style={{ padding: '16px' }}>
        <GridItem>
          <Button 
            block 
            type="primary" 
            icon={<ShopO />}
            onClick={() => navigate('/member/products')}
          >
            商品浏览
          </Button>
        </GridItem>
        <GridItem>
          <Button 
            block 
            type="primary" 
            icon={<OrdersO />}
            onClick={() => navigate('/member/orders')}
          >
            我的订单
          </Button>
        </GridItem>
        <GridItem>
          <Button 
            block 
            type="primary" 
            icon={<ChatO />}
            onClick={() => navigate('/member/messages')}
          >
            留言板
          </Button>
        </GridItem>
        <GridItem>
          <Button 
            block 
            type="primary" 
            icon={<UserO />}
            onClick={() => navigate('/member/profile')}
          >
            个人中心
          </Button>
        </GridItem>
      </Grid>
    </div>
  );
};

export default MemberHomePage;