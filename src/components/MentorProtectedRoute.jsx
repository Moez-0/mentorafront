import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export const MentorProtectedRoute = ({ children }) => {
  const { user, loading, accessToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    console.log('AdminProtectedRoute user:', user);
    if (!loading) {
      // Check if user is not authenticated OR not an admin
      if (!accessToken) {
        navigate('/login');
      } else if (user?.role !== 'mentor') {
        // Redirect to home or unauthorized page if not admin
        navigate('/');
      }
    }
  }, [user, loading, accessToken, navigate]);

  if (loading) {
    return <div className="p-4 text-center">Loading...</div>;
  }

  // Check if user is authenticated AND is admin
  if (!accessToken || user?.role !== 'mentor') {
    return null; // or you can return an unauthorized message
  }

  return children;
};