import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Form,
  Field,
  Button,
  Toast,
  NavBar,
  Checkbox,
  Divider,
  Picker,
  Popup
} from 'react-vant';
import { useAuthStore } from '../../../stores/authStore';
import { authService } from '../../../services';
import { useForm } from '../../../hooks/useForm';
import type { RegisterFormData } from '../../../types/forms';
import { registerValidationRules, genderOptions } from '../../../types/forms';
import { Gender } from '../../../types/database';
import './Register.css';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, setLoading, setError } = useAuthStore();
  const [showGenderPicker, setShowGenderPicker] = React.useState(false);

  // 表单初始值
  const initialValues: RegisterFormData = {
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    gender: '' as any, // 初始为空，强制用户选择
    phone: '',
    agreeToTerms: false,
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
    validationRules: registerValidationRules,
    onSubmit: handleRegister,
  });

  /**
   * 处理注册提交
   */
  async function handleRegister(formData: RegisterFormData) {
    try {
      setLoading(true);
      setError(null);

      // 调用注册 API
      const response = await authService.register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        gender: formData.gender,
        phone: formData.phone,
      });

      // 检查是否需要邮箱确认
      if (response.requiresEmailConfirmation) {
        // 显示邮箱确认提示
        Toast.success(response.message || '注册成功！请检查您的邮箱并点击确认链接完成注册。');
        
        // 延迟跳转到登录页面
        setTimeout(() => {
          navigate('/auth/login');
        }, 3000);
        return;
      }

      // 自动登录
      login(response.user, response.token, response.refreshToken);

      // 显示成功提示
      Toast.success('注册成功，欢迎加入！');

      // 跳转到会员首页
      navigate('/member', { replace: true });
    } catch (error: any) {
      console.error('注册失败:', error);

      // 处理不同类型的错误
      let errorMessage = '注册失败，请稍后重试';

      if (error.response?.status === 409) {
        errorMessage = '邮箱或用户名已存在';
      } else if (error.response?.status === 400) {
        errorMessage = '请检查输入信息是否正确';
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
  const handleFieldChange = (name: keyof RegisterFormData, value: any) => {
    setValue(name, value);
  };

  /**
   * 处理字段失焦
   */
  const handleFieldBlur = (name: keyof RegisterFormData) => {
    setTouched(name, true);
  };

  // 这个函数未被使用，可以删除

  /**
   * 获取性别显示文本
   */
  const getGenderText = (gender: RegisterFormData['gender']) => {
    if (!gender) return '请选择性别';
    const option = genderOptions.find(opt => opt.value === gender);
    return option?.label || '请选择性别';
  };

  return (
    <div className="register-page">
      <NavBar
        title="用户注册"
        onClickLeft={() => navigate(-1)}
        className="register-navbar"
      />

      <div className="register-container">
        <div className="register-header">
          <h1 className="register-title">创建账户</h1>
          <p className="register-subtitle">加入我们，开始购物之旅</p>
        </div>

        <Form onFinish={handleSubmit} className="register-form">
          <Field
            name="username"
            label="用户名"
            placeholder="请输入用户名"
            value={values.username}
            error={touched.username && errors.username ? true : false}
            errorMessage={touched.username ? errors.username : undefined}
            onChange={(value) => handleFieldChange('username', value)}
            onBlur={() => handleFieldBlur('username')}
            required
            clearable
          />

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
            name="phone"
            label="手机号"
            placeholder="请输入手机号码"
            value={values.phone}
            error={touched.phone && errors.phone ? true : false}
            errorMessage={touched.phone ? errors.phone : undefined}
            onChange={(value) => handleFieldChange('phone', value)}
            onBlur={() => handleFieldBlur('phone')}
            required
            clearable
          />

          <Field
            name="gender"
            label="性别"
            placeholder="请选择性别"
            value={getGenderText(values.gender)}
            error={touched.gender && errors.gender ? true : false}
            errorMessage={touched.gender ? errors.gender : undefined}
            onClick={() => setShowGenderPicker(true)}
            onBlur={() => handleFieldBlur('gender')}
            required
            readOnly
            isLink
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

          <Field
            name="confirmPassword"
            label="确认密码"
            placeholder="请再次输入密码"
            type="password"
            value={values.confirmPassword}
            error={touched.confirmPassword && errors.confirmPassword ? true : false}
            errorMessage={touched.confirmPassword ? errors.confirmPassword : undefined}
            onChange={(value) => handleFieldChange('confirmPassword', value)}
            onBlur={() => handleFieldBlur('confirmPassword')}
            required
            clearable
          />

          <div className="register-terms">
            <Checkbox
              checked={values.agreeToTerms}
              onChange={(checked) => handleFieldChange('agreeToTerms', checked)}
            >
              我已阅读并同意
              <Link to="/terms" className="terms-link">《用户协议》</Link>
              和
              <Link to="/privacy" className="terms-link">《隐私政策》</Link>
            </Checkbox>
            {touched.agreeToTerms && errors.agreeToTerms && (
              <div className="terms-error">{errors.agreeToTerms}</div>
            )}
          </div>

          <Button
            type="primary"
            size="large"
            block
            loading={isSubmitting}
            onClick={handleSubmit}
            className="register-button"
          >
            {isSubmitting ? '注册中...' : '立即注册'}
          </Button>
        </Form>

        <Divider className="register-divider">或</Divider>

        <div className="login-prompt">
          <span>已有账户？</span>
          <Link to="/auth/login" className="login-link">
            立即登录
          </Link>
        </div>
      </div>

      {/* 性别选择器 */}
      <Popup
        visible={showGenderPicker}
        onClose={() => setShowGenderPicker(false)}
        position="bottom"
        round
      >
        <Picker
          title="选择性别"
          columns={[['男', '女', '其他']]}
          value={values.gender ? [getGenderText(values.gender)] : []}
          onConfirm={(values: string[]) => {
            const selectedText = values[0];
            const genderMap = {
              '男': 'MALE' as Gender,
              '女': 'FEMALE' as Gender,
              '其他': 'OTHER' as Gender
            };
            handleFieldChange('gender', genderMap[selectedText as keyof typeof genderMap]);
            setShowGenderPicker(false);
          }}
          onCancel={() => setShowGenderPicker(false)}
        />
      </Popup>
    </div>
  );
};

export default RegisterPage;