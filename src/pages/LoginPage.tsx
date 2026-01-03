import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { LoginForm } from '@/components/auth';
import type { LoginFormData } from '@/components/auth';
import { useAppDispatch } from '@/hooks';
import { loginStart, loginSuccess, loginFailure } from '@/store/slices/authSlice';
import { login as loginService } from '@/services/authService';
import { cn } from '@/utils/cn';
import backgroundImage from '@/assets/background_login.png';
import leftSectionImage from '@/assets/sign-in.svg';
import type { User } from '@/types';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const handleLogin = React.useCallback(
    async (data: LoginFormData) => {
      try {
        dispatch(loginStart());
        
        // Call login API
        // Backend returns access token in response: { token: "...", type: "Bearer" }
        const usernameOrEmail = data.email.trim();
        const loginResponse = await loginService({
          username: usernameOrEmail, // Can be email or username
          password: data.password,
        });

        console.log('Login response received:', loginResponse);
        console.log('AccessToken from response:', loginResponse.accessToken);

        // Create temporary user object from login credentials
        // TODO: Call API to get actual user info if available (e.g., /api/private/auth/me)
        // For now, create a basic user object from email/username
        const isEmail = usernameOrEmail.includes('@');
        const tempUser: User = {
          id: usernameOrEmail, // Temporary ID, should be replaced with actual user ID from API
          email: isEmail ? usernameOrEmail : `${usernameOrEmail}@example.com`, // Use input as email if it's email, otherwise create placeholder
          name: isEmail ? usernameOrEmail.split('@')[0] || 'User' : usernameOrEmail, // Extract name from email or use username
          role: 'user', // Default role, should be fetched from API
        };
        
        const accessToken = loginResponse.accessToken || '';
        console.log('Dispatching loginSuccess with accessToken:', accessToken);
        
        // Dispatch login success with accessToken from API response
        dispatch(
          loginSuccess({
            user: tempUser,
            accessToken: accessToken,
          })
        );
        
        // Verify token was stored in Redux persist
        setTimeout(() => {
          const state = (window as any).__REDUX_STORE__?.getState?.() || {};
          console.log('Redux state after login:', state.auth);
          console.log('AccessToken in Redux:', state.auth?.accessToken);
          console.log('Is authenticated:', state.auth?.isAuthenticated);
          
          // Check localStorage for persist
          const persistData = localStorage.getItem('persist:root');
          if (persistData) {
            const parsed = JSON.parse(persistData);
            console.log('Persist data in localStorage:', parsed);
            if (parsed.auth) {
              const authData = JSON.parse(parsed.auth);
              console.log('Persisted auth data:', authData);
              console.log('Persisted accessToken:', authData.accessToken);
            }
          }
        }, 200);
        
        // Navigate to dashboard on success
        navigate('/', { replace: true });
      } catch (error: any) {
        console.error('Login failed:', error);

        // Extract error message from API response
        let errorMessage = 'Invalid email or password';
        
        if (error?.response?.data) {
          // If response has data object with message
          if (typeof error.response.data === 'object' && error.response.data.message) {
            errorMessage = error.response.data.message;
          } 
          // If response data is a string
          else if (typeof error.response.data === 'string') {
            errorMessage = error.response.data;
          }
          // If response has data.data (wrapped in ApiResponse)
          else if (error.response.data.data) {
            if (typeof error.response.data.data === 'string') {
              errorMessage = error.response.data.data;
            } else if (typeof error.response.data.data === 'object' && error.response.data.data.message) {
              errorMessage = error.response.data.data.message;
            }
          }
        } else if (error instanceof Error) {
          errorMessage = error.message;
        } else if (typeof error === 'object' && error !== null && 'message' in error) {
          errorMessage = String(error.message);
        }

        dispatch(loginFailure(errorMessage));
        throw error;
      }
    },
    [navigate, dispatch]
  );

  return (
    <div
      className={cn(
        'min-h-screen flex items-center justify-center p-4',
        'login-page-wrapper'
      )}
      style={{
        background: `url(${backgroundImage}) #1c84ee`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="w-full max-w-[1300px]">
        <div className="login-card rounded-lg shadow-xl overflow-hidden border">
          <div className="grid lg:grid-cols-2">
            {/* Left Side - Image */}
            <div className="hidden lg:flex items-center justify-center p-8 login-left-section">
              <img
                src={leftSectionImage}
                alt="Login illustration"
                className="w-[571px] h-[571px] object-contain"
              />
            </div>

            {/* Right Side - Login Form */}
            <div className="flex items-center justify-center p-8 lg:p-12 login-right-section">
              <div className="w-full max-w-md space-y-4">
                <LoginForm
                  onSubmit={handleLogin}
                />
              </div>
            </div>
          </div>
        </div>

    
      </div>
    </div>
  );
};

LoginPage.displayName = 'LoginPage';

export default LoginPage;
