import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  NavBar, 
  Cell, 
  CellGroup, 
  Button, 
  Dialog, 
  Toast,
  Tag,
  Divider,
  ActionSheet
} from 'react-vant';
import { useAuthStore, authSelectors } from '../../../stores/authStore';
import { authService } from '../../../services';
import './Profile.css';

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuthStore();
  const user = useAuthStore(authSelectors.getUser);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showActionSheet, setShowActionSheet] = useState(false);

  if (!user) {
    return null;
  }

  /**
   * 处理登出
   */
  const handleLogout = async () => {
    try {
      await authService.logout();
      logout();
      Toast.success('已安全退出');
      navigate('/auth/login', { replace: true });
    } catch (error) {
      console.error('登出失败:', error);
      // 即使API调用失败，也要清除本地状态
      logout();
      navigate('/auth/login', { replace: true });
    }
  };

  /**
   * 获取用户等级显示文本
   */
  const getLevelText = (level: string) => {
    const levelMap = {
      'BRONZE': '青铜会员',
      'SILVER': '白银会员', 
      'GOLD': '黄金会员',
      'PLATINUM': '白金会员'
    };
    return levelMap[level as keyof typeof levelMap] || level;
  };

  /**
   * 获取用户等级颜色
   */
  const getLevelColor = (level: string) => {
    const colorMap = {
      'BRONZE': '#cd7f32',
      'SILVER': '#c0c0c0',
      'GOLD': '#ffd700',
      'PLATINUM': '#e5e4e2'
    };
    return colorMap[level as keyof typeof colorMap] || '#969799';
  };

  /**
   * 获取性别显示文本
   */
  const getGenderText = (gender: string) => {
    const genderMap = {
      'MALE': '男',
      'FEMALE': '女',
      'OTHER': '其他'
    };
    return genderMap[gender as keyof typeof genderMap] || gender;
  };

  /**
   * 格式化注册时间
   */
  const formatRegisterTime = (dateString: string | Date) => {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // 操作菜单选项
  const actions = [
    {
      name: '修改密码',
      callback: () => {
        navigate('/member/change-password');
      }
    },
    {
      name: '编辑资料',
      callback: () => {
        navigate('/member/edit-profile');
      }
    },
    {
      name: '取消',
      callback: () => setShowActionSheet(false)
    }
  ];

  return (
    <div className="profile-page">
      <NavBar 
        title="个人中心" 
        onClickLeft={() => navigate(-1)}
        rightText="设置"
        onClickRight={() => setShowActionSheet(true)}
      />

      <div className="profile-container">
        {/* 用户头像和基本信息 */}
        <div className="profile-header">
          <div className="profile-avatar">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div className="profile-info">
            <h2 className="profile-username">{user.username}</h2>
            <div className="profile-level">
              <Tag 
                color={getLevelColor(user.level)} 
                textColor="#fff"
                size="medium"
              >
                {getLevelText(user.level)}
              </Tag>
              <span className="profile-points">{user.total_points} 积分</span>
            </div>
          </div>
        </div>

        <Divider />

        {/* 用户详细信息 */}
        <CellGroup title="个人信息" className="profile-info-group">
          <Cell 
            title="邮箱" 
            value={user.email} 
            isLink={false}
          />
          <Cell 
            title="手机号" 
            value={user.phone} 
            isLink={false}
          />
          <Cell 
            title="性别" 
            value={getGenderText(user.gender)} 
            isLink={false}
          />
          <Cell 
            title="注册时间" 
            value={formatRegisterTime(user.register_time)} 
            isLink={false}
          />
        </CellGroup>

        {/* 会员信息 */}
        <CellGroup title="会员信息" className="profile-member-group">
          <Cell 
            title="会员等级" 
            value={getLevelText(user.level)}
            label="根据累计积分自动升级"
            isLink={false}
          />
          <Cell 
            title="当前积分" 
            value={`${user.total_points} 分`}
            label="购买商品可获得积分奖励"
            isLink={false}
          />
          <Cell 
            title="积分历史" 
            isLink
            onClick={() => navigate('/member/points-history')}
          />
        </CellGroup>

        {/* 账户管理 */}
        <CellGroup title="账户管理" className="profile-account-group">
          <Cell 
            title="修改密码" 
            isLink
            onClick={() => navigate('/member/change-password')}
          />
          <Cell 
            title="编辑资料" 
            isLink
            onClick={() => navigate('/member/edit-profile')}
          />
        </CellGroup>

        {/* 其他功能 */}
        <CellGroup title="其他" className="profile-other-group">
          <Cell 
            title="我的订单" 
            isLink
            onClick={() => navigate('/member/orders')}
          />
          <Cell 
            title="我的留言" 
            isLink
            onClick={() => navigate('/member/messages')}
          />
          <Cell 
            title="关于我们" 
            isLink
            onClick={() => navigate('/about')}
          />
        </CellGroup>

        {/* 退出登录按钮 */}
        <div className="profile-logout">
          <Button 
            type="danger" 
            size="large" 
            block
            onClick={() => setShowLogoutDialog(true)}
          >
            退出登录
          </Button>
        </div>
      </div>

      {/* 退出登录确认对话框 */}
      <Dialog
        visible={showLogoutDialog}
        title="确认退出"
        message="确定要退出登录吗？"
        showCancelButton
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutDialog(false)}
        confirmButtonText="确定"
        cancelButtonText="取消"
      />

      {/* 操作菜单 */}
      <ActionSheet
        visible={showActionSheet}
        actions={actions}
        onCancel={() => setShowActionSheet(false)}
        cancelText="取消"
      />
    </div>
  );
};

export default ProfilePage;