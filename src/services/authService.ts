import { api } from '@/lib/axios';

/**
 * Auth service for authentication APIs
 * 
 * Note: This service uses cookies-based authentication.
 * - Tokens (JWT_TOKEN and JWT_REFRESH_TOKEN) are stored in HttpOnly cookies by the backend
 * - Cookies are automatically sent with requests (withCredentials: true in axios config)
 * - When access token expires, backend automatically refreshes it using refresh token
 * - Frontend only needs to retry the request when receiving 401 with TOKEN_EXPIRED error code
 */

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginResponse {
  accessToken: string;
  type: string;
}

/**
 * Login user and receive JWT access token
 * 
 * Backend will:
 * - Create access token (JWT, short-lived: 15 minutes - 1 hour)
 * - Create refresh token (UUID, stored in HttpOnly cookie: REFRESH_TOKEN)
 * - Store refresh token in database
 * - Return access token in response body: { token: "...", type: "Bearer" }
 * - Set refresh token in cookie automatically
 * 
 * @param credentials - Login credentials
 * @returns Login response with access token
 */
export const login = async (
  credentials: LoginRequest
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>(
    '/api/public/auth/login',
    credentials
  );
  
  // API returns direct response: { accessToken: "...", type: "Bearer" }
  // Check if wrapped in ApiResponse or direct
  const responseData = response.data as any;
  let loginData: LoginResponse;
  
  if (
    responseData &&
    typeof responseData === 'object' &&
    'data' in responseData &&
    'success' in responseData &&
    !('accessToken' in responseData)
  ) {
    // Wrapped response: { data: { accessToken: "...", type: "Bearer" }, success: true }
    loginData = responseData.data;
  } else {
    // Direct response: { accessToken: "...", type: "Bearer" }
    loginData = responseData;
  }
  
  return {
    accessToken: loginData.accessToken || '',
    type: loginData.type || 'Bearer',
  };
};

/**
 * Register new user
 * 
 * @param userData - User registration data
 * @returns Registration response with success message
 */
export const register = async (
  userData: RegisterRequest
): Promise<{ message: string }> => {
  const response = await api.post<string>(
    '/api/public/auth/register',
    userData
  );
  
  // API returns direct string: "User registered successfully"
  // Check if wrapped in ApiResponse or direct
  const responseData = response.data as any;
  
  if (
    responseData &&
    typeof responseData === 'object' &&
    'data' in responseData &&
    'success' in responseData
  ) {
    // Wrapped response: { data: "User registered successfully", success: true }
    return {
      message: responseData.data || 'User registered successfully',
    };
  } else if (typeof responseData === 'string') {
    // Direct string response
    return {
      message: responseData,
    };
  } else {
    // Fallback
    return {
      message: 'User registered successfully',
    };
  }
};

/**
 * Logout user and blacklist current token
 * 
 * Backend will:
 * - Blacklist the access token
 * - Revoke the refresh token in database
 * - Clear cookies (Set-Cookie: JWT_TOKEN=; Max-Age=0)
 * 
 * Note: Frontend should also clear local storage after logout API call
 * 
 * @returns Empty response
 */
export const logout = async (): Promise<void> => {
  await api.post('/api/public/auth/logout');
};
