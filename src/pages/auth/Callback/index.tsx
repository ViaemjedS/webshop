import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loading, Toast } from 'react-vant';
import { supabase } from '../../../services/AuthService';
import { useAuthStore } from '../../../stores/authStore';

const AuthCallbackPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, setLoading } = useAuthStore();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        setLoading(true);

        // Handle the auth callback
        const { data, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Auth callback error:', error);
          Toast.fail('邮箱确认失败，请重试');
          navigate('/auth/login');
          return;
        }

        if (data.session) {
          // Debug: 检查session和用户信息
          console.log('=== 调试信息 ===');
          console.log('Session:', data.session);
          console.log('User:', data.session.user);
          console.log('User ID:', data.session.user.id);
          console.log('User role:', data.session.user.role);
          console.log('Auth role:', data.session.user.aud);
          console.log('Access token:', data.session.access_token ? 'exists' : 'missing');
          console.log('================');

          // 检查当前的认证状态
          const { data: currentSession } = await supabase.auth.getSession();
          console.log('Current session after callback:', currentSession);

          // Try to check database access with detailed logging
          let userProfile = null;
          let existingProfile = null;

          try {
            console.log('尝试查询用户资料...');
            const { data: profile, error: profileError } = await supabase
              .from('users')
              .select('*')
              .eq('id', data.session.user.id)
              .limit(1);

            console.log('查询结果:', { profile, profileError });
            
            if (!profileError && profile && profile.length > 0) {
              existingProfile = profile[0];
              console.log('找到现有用户资料:', existingProfile);
            } else if (profileError) {
              console.error('数据库查询错误详情:', {
                code: profileError.code,
                message: profileError.message,
                details: profileError.details,
                hint: profileError.hint
              });
            }
          } catch (error) {
            console.error('查询异常:', error);
          }

          // Create user profile from metadata if not exists
          if (!existingProfile) {
            const userData = data.session.user.user_metadata;
            
            console.log('No existing profile found, creating user profile');
            console.log('User metadata:', userData);

            // Validate that we have the required user data
            if (!userData.username || !userData.gender || !userData.phone) {
              console.error('Missing required user data in metadata:', userData);
              Toast.fail('注册信息不完整，请重新注册');
              navigate('/auth/register');
              return;
            }

            // Create user profile from metadata
            const newUserProfile = {
              id: data.session.user.id,
              username: userData.username,
              email: data.session.user.email!,
              gender: userData.gender,
              phone: userData.phone,
              register_time: userData.registration_time || new Date().toISOString(),
              total_points: 0,
              level: 'BRONZE' as const,
              role: 'MEMBER' as const,
            };

            // 改进用户资料创建逻辑，先检查用户是否已存在
            let profileFound = false;
            
            // 先尝试从数据库查询用户资料
            try {
              const { data: checkProfile } = await supabase
                .from('users')
                .select('*')
                .eq('id', newUserProfile.id)
                .limit(1);
                
              if (checkProfile && checkProfile.length > 0) {
                console.log('用户资料已存在，直接使用现有资料');
                userProfile = checkProfile[0];
                profileFound = true;
              }
            } catch (checkError) {
              console.log('检查用户资料时出错，继续创建:', checkError);
            }
            
            // 如果未找到现有资料，尝试创建新资料
            if (!profileFound) {
              try {
                const { data: createdProfile, error: createError } = await supabase
                  .from('users')
                  .insert([newUserProfile])
                  .select();
                
                if (!createError && createdProfile && createdProfile.length > 0) {
                  console.log('用户资料创建成功:', createdProfile[0]);
                  userProfile = createdProfile[0];
                } else {
                  console.error('创建用户资料失败:', createError || 'No data returned');
                  // 即使创建失败，尝试再次检查数据库是否已存在记录（处理409冲突情况）
                  try {
                    const { data: confirmProfile } = await supabase
                      .from('users')
                      .select('*')
                      .eq('id', newUserProfile.id)
                      .limit(1);
                    
                    if (confirmProfile && confirmProfile.length > 0) {
                      console.log('数据库中已存在用户资料，使用确认后的资料');
                      userProfile = confirmProfile[0];
                    } else {
                      // 使用临时资料
                      userProfile = newUserProfile;
                    }
                  } catch (confirmError) {
                    console.error('确认用户资料失败:', confirmError);
                    userProfile = newUserProfile; // 使用临时资料
                  }
                }
              } catch (insertError) {
                console.error('创建用户资料异常:', insertError);
                userProfile = newUserProfile; // 使用临时资料
              }
            }

            // 更新用户元数据
            try {
              await supabase.auth.updateUser({
                data: { 
                  registration_completed: true,
                  profile_created: true,
                  email_confirmed: true,
                  confirmation_time: new Date().toISOString()
                }
              });
              console.log('用户注册状态已更新为完成');
            } catch (metadataError) {
              console.error('更新用户元数据失败:', metadataError);
            }
          } else {
            // 使用现有的用户资料
            userProfile = existingProfile;
          }

          if (userProfile) {
            // Login the user
            login(userProfile, data.session.access_token, data.session.refresh_token);
            Toast.success('邮箱确认成功，欢迎加入！');
            navigate('/member');
          } else {
            Toast.fail('用户资料创建失败');
            navigate('/auth/login');
          }
        } else {
          Toast.fail('邮箱确认失败');
          navigate('/auth/login');
        }
      } catch (error) {
        console.error('Auth callback failed:', error);
        Toast.fail('邮箱确认失败');
        navigate('/auth/login');
      } finally {
        setLoading(false);
      }
    };

    handleAuthCallback();
  }, [navigate, login, setLoading]);

  return (
    <div className="auth-callback-page" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh',
      backgroundColor: '#f8f9fa'
    }}>
      <Loading size="42" color="#1989fa" />
      <p style={{ marginTop: '16px', color: '#646566', fontSize: '16px' }}>正在处理邮箱确认...</p>
    </div>
  );
};

export default AuthCallbackPage;