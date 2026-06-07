import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

export function EmailVerification() {
  const [searchParams] = useSearchParams();
  const { updateUser, user } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }
    api
      .post('/auth/verify-email', { token })
      .then(() => {
        setStatus('success');
        if (user) {
          updateUser({ ...user, emailVerified: true });
        }
      })
      .catch(() => setStatus('error'));
  }, [token, user, updateUser]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center space-y-4">
        {status === 'loading' && (
          <>
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
            <h1 className="text-2xl font-bold">Vérification en cours...</h1>
          </>
        )}
        {status === 'success' && (
          <>
            <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
            <h1 className="text-2xl font-bold">Email vérifié !</h1>
            <p className="text-muted-foreground">Votre adresse email a été vérifiée avec succès.</p>
            <Button asChild>
              <Link to="/dashboard">Accéder au tableau de bord</Link>
            </Button>
          </>
        )}
        {status === 'error' && (
          <>
            <XCircle className="mx-auto h-12 w-12 text-destructive" />
            <h1 className="text-2xl font-bold">Échec de la vérification</h1>
            <p className="text-muted-foreground">Le lien est invalide ou a expiré.</p>
            <Button variant="outline" asChild>
              <Link to="/">Retour à l'accueil</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
