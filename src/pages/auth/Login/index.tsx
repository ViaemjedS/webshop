import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Form, 
  Field, 
  Button, 
  Toast, 
  NavBar,
  Checkbox,
  Divider 
} from 'react-vant';
import { useAuthStore } from '../../../stores/authStore';
import { authService } from '../../../services';
import { useForm } from '../../../hooks/useForm';
import type { LoginFormData } from '../../../types/forms';
import { loginValidationRules } from '../../../types/forms';
import './Login.css';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, setLoading, setError } = useAuthStore();

  // 表单初始值
  const initialValues: LoginFormData = {
    email: '',
    password: '',
    rememberMe: false,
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
    validationRules: loginValidationRules,
    onSubmit: handleLogin,
  });

  /**
   * 处理登录提交
   */
  async function handleLogin(formData: LoginFormData) {
    try {
      setLoading(true);
      setError(null);

      // 调用登录 API
      const response = await authService.login({
        email: formData.email,
        password: formData.password,
      });

      // 更新认证状态
      login(response.user, response.token, response.refreshToken);

      // 显示成功提示
      Toast.success('登录成功');

      // 根据用户角色跳转到相应页面
      if (response.user.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/member', { replace: true });
      }
    } catch (error: any) {
      console.error('登录失败:', error);
      
      // 处理不同类型的错误
      let errorMessage = '登录失败，请稍后重试';
      
      if (error.response?.status === 401) {
        errorMessage = '邮箱或密码错误';
      } else if (error.response?.status === 403) {
        errorMessage = '账户已被禁用，请联系管理员';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError(errorMessage);
      Toast.fail(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  /**
   * 处理字段值变化
   */
  const handleFieldChange = (name: keyof LoginFormData, value: LoginFormData[keyof LoginFormData]) => {
    setValue(name, value);
  };

  /**
   * 处理字段失焦
   */
  const handleFieldBlur = (name: keyof LoginFormData) => {
    setTouched(name, true);
  };

  return (
    <div className="login-page">
      <NavBar 
        title="用户登录" 
        leftArrow={false}
        className="login-navbar"
      />
      
      <div className="login-container">
        <div className="login-header">
          <h1 className="login-title">欢迎回来</h1>
          <p className="login-subtitle">请登录您的账户</p>
        </div>

        <Form onFinish={handleSubmit} className="login-form">
          <Field
            name="email"
            label="邮箱"
            placeholder="请输入邮箱地址"
            value={values.email}
            error={touched.email && errors.email ? true : false}
            errorMessage={touched.email ? errors.email : undefined}
            onChange={(value) => handleFieldChange('email', value)}
            onBlur={() => handleFieldBlur('email')}
            required
            clearable
          />

          <Field
            name="password"
            label="密码"
            placeholder="请输入密码"
            type="password"
            value={values.password}
            error={touched.password && errors.password ? true : false}
            errorMessage={touched.password ? errors.password : undefined}
            onChange={(value) => handleFieldChange('password', value)}
            onBlur={() => handleFieldBlur('password')}
            required
            clearable
          />

          <div className="login-options">
            <Checkbox
              checked={values.rememberMe}
              onChange={(checked) => handleFieldChange('rememberMe', checked)}
            >
              记住我
            </Checkbox>
            
            <Link to="/auth/forgot-password" className="forgot-password-link">
              忘记密码？
            </Link>
          </div>

          <Button
            type="primary"
            size="large"
            block
            loading={isSubmitting}
            onClick={handleSubmit}
            className="login-button"
          >
            {isSubmitting ? '登录中...' : '登录'}
          </Button>
        </Form>

        <Divider className="login-divider">或</Divider>

        <div className="register-prompt">
          <span>还没有账户？</span>
          <Link to="/auth/register" className="register-link">
            立即注册
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;