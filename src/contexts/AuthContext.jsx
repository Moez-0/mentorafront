import { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import api from '../api/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(localStorage.getItem('mentora_access_token'));
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem('mentora_refresh_token'));
  const [userId, setUserId] = useState(localStorage.getItem('mentora_user_id'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (accessToken) {
      const decoded = jwtDecode(accessToken);
      const role = localStorage.getItem('mentora_user_role');
      setUser({ ...decoded, role });
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
    }
    setLoading(false);
  }, [accessToken]);

  const updateTokens = (newAccessToken, newRefreshToken, role, userId) => {
    localStorage.setItem('mentora_access_token', newAccessToken);
    localStorage.setItem('mentora_refresh_token', newRefreshToken || refreshToken);
    if (role) {
      localStorage.setItem('mentora_user_role', role);
    }
    if (userId) {
      localStorage.setItem('mentora_user_id', userId);
      setUserId(userId);
    }
    setAccessToken(newAccessToken);
    if (newRefreshToken) {
      setRefreshToken(newRefreshToken);
    }
    api.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
  };
  
  
  const login = async (username, password, role) => {
    try {
      const params = new URLSearchParams();
      params.append('username', username);
      params.append('password', password);

      let endpoint = '';
      switch (role) {
        case 'user':
          endpoint = '/loginStudent';
          break;
        case 'mentor':
          endpoint = '/loginInstructor';
          break;
        case 'admin':
          endpoint = '/loginAdmin';
          break;
        default:
          throw new Error('Invalid role specified');
      }

      const response = await api.post(endpoint, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });
      console.log("login success + " + response);
      setUserId(response.data.userId);
      console.log("User ID set to: ", response.data.userId);
      localStorage.setItem('mentora_user_id', response.data.userId);
      const { accessToken, refreshToken } = response.data;
      updateTokens(accessToken, refreshToken, role);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 
              error.response?.data?.error || 
              'Login failed' 
      };
    }
  };

  const signup = async ({ fullname, username, password, email, phone, role = 'user' }) => {
    try {
      const formData = new FormData();
      formData.append('full_name', fullname);
      formData.append('username', username);
      formData.append('password', password);
      formData.append('email', email);
      formData.append('phone', phone);
      
      let endpoint = '/authStudent'; // default to student signup
      if (role === 'mentor') {
        endpoint = '/authInstructor';

        
      } else if (role === 'admin') {
        endpoint = '/authAdmin';
        formData.append('role', 'ADMIN'); // Ensure role is set for admin
      }

      const response = await api.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // If registration includes immediate login (returns tokens)
      if (response.data.accessToken) {
        const { accessToken, refreshToken, userId } = response.data;
        updateTokens(accessToken, refreshToken, role, userId);
      }
      
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Signup error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 
              error.response?.data?.error || 
              'Signup failed'
      };
    }
  };

  const refreshAccessToken = async () => {
    try {
      const params = new URLSearchParams();
      params.append('refreshToken', refreshToken);

      const response = await api.post('/auth/refresh', params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });
      
      const { accessToken } = response.data;
      const role = localStorage.getItem('mentora_user_role');
      updateTokens(accessToken, null, role);
      return accessToken;
    } catch (error) {
      logout();
      throw error;
    }
  };
  const getUserProfile = async () => {
    const userId = localStorage.getItem('mentora_user_id');
    if (!userId) {
      throw new Error('User ID not found in local storage');
    }
    if (!accessToken) {
      throw new Error('Access token is required to fetch user profile');
    }
    console.log('Fetching user profile for userId:', userId);
    console.log('Using accessToken:', accessToken);
    if (!api.defaults.headers.common['Authorization']) {
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
    }
    console.log('API headers:', api.defaults.headers.common);
    try {
      const response = await api.get('/profile/' + userId, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      } 
      )
      console.log('User profile fetched:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }
  const getUserId = () => {
    if (!userId) {
      console.error('No user ID found in state - checking localStorage');
      const storedId = localStorage.getItem('mentora_user_id');
      if (storedId) {
        setUserId(storedId); // Sync state with localStorage
        return storedId;
      }
      throw new Error('No user ID available - user might not be logged in');
    }
    return userId;
  };
  const getUser = () => {
    return user;
  }
  const updateProfile = async (profileData) => {
    const userId = localStorage.getItem('mentora_user_id');
    if (!userId) {
      throw new Error('User ID not found in local storage');
    }
    
    try {
      // First update the profile data (excluding avatar)
      const { avatar, ...profileInfo } = profileData;
      const response = await api.patch(`/profile/update/${userId}`, profileInfo);
      
      // Then update the avatar if it was changed
      if (avatar instanceof File) {
        const formData = new FormData();
        formData.append('file', avatar);
        await api.put(`/profile/image/${userId}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      }
      
      // Refetch the updated profile
      const updatedProfile = await getUserProfile();
      return updatedProfile;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  };
  const getUserData = async () => {
    //user/id to get user data
    const userId = localStorage.getItem('mentora_user_id');
    if (!userId) {
      throw new Error('User ID not found in local storage');
    }
    if (!accessToken) {
      throw new Error('Access token is required to fetch user data');
    }
    console.log('Fetching user data for userId:', userId);
    console.log('Using accessToken:', accessToken);
    if (!api.defaults.headers.common['Authorization']) {
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
    }
    console.log('API headers:', api.defaults.headers.common);
    try {
      const response = await api.get('/user/' + userId, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      console.log('User data fetched:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching user data:', error);
      throw error;
    }
  }

  const githubLogin = () => {
    window.location.href = 'http://localhost:9008/oauth2/authorization/github';
  };

  const logout = () => {
    localStorage.removeItem('mentora_access_token');
    localStorage.removeItem('mentora_refresh_token');
    localStorage.removeItem('mentora_user_role');
    delete api.defaults.headers.common['Authorization'];
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
  };
 

  return (
    <AuthContext.Provider value={{ 
      user, 
      accessToken, 
      loading, 
      login, 
      githubLogin, 
      logout,
      signup,
      refreshAccessToken,
      updateTokens,
      getUserProfile,
      getUserId,
      getUser,
      getUserData,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);