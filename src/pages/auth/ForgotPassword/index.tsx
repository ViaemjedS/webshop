import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Form, 
  Field, 
  Button, 
  Toast, 
  NavBar,
  Divider 
} from 'react-vant';
import { authService } from '../../../services';
import { useForm } from '../../../hooks/useForm';
import type { ForgotPasswordFormData } from '../../../types/forms';
import './ForgotPassword.css';

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();

  // 表单初始值
  const initialValues: ForgotPasswordFormData = {
    email: '',
  };

  // 表单验证规则
  const validationRules = {
    email: [
      { required: true, message: '邮箱不能为空' },
      { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '请输入有效的邮箱地址' }
    ]
  };

  // 使用自定义表单 Hook
  const {
    values,
    errors,
    touched,
    isSubmitting,
    setValue,
    setTouched,
    handleSubmit,
  } = useForm({
    initialValues,
    validationRules,
    onSubmit: handleForgotPassword,
  });

  /**
   * 处理忘记密码提交
   */
  async function handleForgotPassword(formData: ForgotPasswordFormData) {
    try {
      await authService.requestPasswordReset(formData.email);
      
      Toast.success('密码重置邮件已发送，请查收邮箱');
      
      // 延迟跳转到登录页面
      setTimeout(() => {
        navigate('/auth/login');
      }, 2000);
    } catch (error: any) {
      console.error('发送重置邮件失败:', error);
      
      let errorMessage = '发送失败，请稍后重试';
      
      if (error.response?.status === 404) {
        errorMessage = '该邮箱未注册';
      } else if (error.response?.status === 429) {
        errorMessage = '请求过于频繁，请稍后重试';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      Toast.fail(errorMessage);
    }
  }

  /**
   * 处理字段值变化
   */
  const handleFieldChange = (name: keyof ForgotPasswordFormData, value: ForgotPasswordFormData[keyof ForgotPasswordFormData]) => {
    setValue(name, value);
  };

  /**
   * 处理字段失焦
   */
  const handleFieldBlur = (name: keyof ForgotPasswordFormData) => {
    setTouched(name, true);
  };

  return (
    <div className="forgot-password-page">
      <NavBar 
        title="忘记密码" 
        onClickLeft={() => navigate(-1)}
        className="forgot-password-navbar"
      />
      
      <div className="forgot-password-container">
        <div className="forgot-password-header">
          <h1 className="forgot-password-title">重置密码</h1>
          <p className="forgot-password-subtitle">
            请输入您的邮箱地址，我们将发送重置密码的链接到您的邮箱
          </p>
        </div>

        <Form onFinish={handleSubmit} className="forgot-password-form">
          <Field
            name="email"
            label="邮箱"
            placeholder="请输入注册时使用的邮箱地址"
            value={values.email}
            error={touched.email && errors.email ? true : false}
            errorMessage={touched.email ? errors.email : undefined}
            onChange={(value) => handleFieldChange('email', value)}
            onBlur={() => handleFieldBlur('email')}
            required
            clearable
          />

          <Button
            type="primary"
            size="large"
            block
            loading={isSubmitting}
            onClick={handleSubmit}
            className="forgot-password-button"
          >
            {isSubmitting ? '发送中...' : '发送重置邮件'}
          </Button>
        </Form>

        <Divider className="forgot-password-divider">或</Divider>

        <div className="back-to-login">
          <span>想起密码了？</span>
          <Link to="/auth/login" className="login-link">
            返回登录
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;