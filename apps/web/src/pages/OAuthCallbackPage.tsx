import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Spinner } from '@electron-marketplace/ui';
import { storage } from '@electron-marketplace/utils';
import { api } from '@/lib/api';

export default function OAuthCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const accessToken = searchParams.get('accessToken');
    const refreshToken = searchParams.get('refreshToken');

    if (accessToken && refreshToken) {
      storage.set('accessToken', accessToken);
      storage.set('refreshToken', refreshToken);
      api.get('/auth/me').then(({ data }) => {
        storage.set('user', JSON.stringify(data.data));
        navigate('/', { replace: true });
      }).catch(() => {
        navigate('/', { replace: true });
      });
    } else {
      navigate('/login', { replace: true });
    }
  }, [navigate, searchParams]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}
