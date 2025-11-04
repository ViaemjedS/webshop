import { useNavigate } from 'react-router-dom';
import { Button, Empty } from 'react-vant';
import { Search } from '@react-vant/icons';
import { useAuthStore, authSelectors } from '../../stores/authStore';
import './NotFound.css';

/**
 * 404 页面组件
 * 当用户访问不存在的页面时显示
 */
const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore(authSelectors.getIsAuthenticated);
  const user = useAuthStore(authSelectors.getUser);

  // 返回首页
  const handleGoHome = () => {
    if (isAuthenticated && user) {
      // 根据用户角色跳转到对应的首页
      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/member');
      }
    } else {
      // 未登录用户跳转到登录页
      navigate('/auth/login');
    }
  };

  // 返回上一页
  const handleGoBack = () => {
    // 如果有历史记录，返回上一页，否则跳转到首页
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      handleGoHome();
    }
  };

  return (
    <div className="not-found-page">
      <div className="not-found-container">
        <Empty
          image={<Search />}
          description="页面不存在"
        >
          <div className="not-found-content">
            <h1 className="not-found-title">404</h1>
            <p className="not-found-message">
              抱歉，您访问的页面不存在或已被删除。
            </p>
            <p className="not-found-suggestion">
              请检查网址是否正确，或者返回首页继续浏览。
            </p>
            
            <div className="not-found-actions">
              <Button 
                type="primary" 
                size="large"
                onClick={handleGoHome}
                style={{ marginRight: '12px' }}
              >
                返回首页
              </Button>
              <Button 
                size="large"
                onClick={handleGoBack}
              >
                返回上页
              </Button>
            </div>
          </div>
        </Empty>
      </div>
    </div>
  );
};

export default NotFoundPage;