import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../lib/api';

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const { setUser } = useAuthStore();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Parse the token from URL
        const hash = window.location.hash;
        const params = new URLSearchParams(hash.substring(1));
        const accessToken = params.get('access_token');

        if (!accessToken) {
          console.error('No access token in callback');
          navigate('/');
          return;
        }

        // Get user info from Google
        const response = await fetch('https://www.googleapis.com/oauth2/v1/userinfo', {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to get user info');
        }

        const userInfo = await response.json();

        // Exchange for our JWT token
        const { data } = await authAPI.googleCallback(
          userInfo.id,
          userInfo.email,
          userInfo.name,
          userInfo.picture
        );

        setUser(data.user, data.token);
        navigate('/');
      } catch (error) {
        console.error('Auth callback failed:', error);
        navigate('/');
      }
    };

    handleCallback();
  }, [navigate, setUser]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-pulse">
        <div className="h-12 w-48 bg-slate-700 rounded-lg"></div>
      </div>
    </div>
  );
}
