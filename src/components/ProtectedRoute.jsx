import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export const ProtectedRoute = ({ children }) => {
  const { user, loading, accessToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !accessToken) {
      navigate('/login');
    }
  }, [user, loading, accessToken, navigate]);

  if (loading || !accessToken) {
    return <div className="p-4 text-center">Loading...</div>;
  }

  return children;
};