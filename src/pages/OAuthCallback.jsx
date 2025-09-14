import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const OAuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { updateTokens } = useAuth();

  useEffect(() => {
    const accessToken = searchParams.get('accessToken');
    const refreshToken = searchParams.get('refreshToken');
    
    if (accessToken) {
      updateTokens(accessToken, refreshToken);
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  }, [searchParams, navigate, updateTokens]);

  return <div className="p-4 text-center">Authenticating with GitHub...</div>;
};