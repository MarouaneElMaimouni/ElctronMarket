import { Helmet } from 'react-helmet-async';
import { LoginForm } from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <>
      <Helmet>
        <title>Connexion - ElectronMarket</title>
      </Helmet>
      <div className="flex min-h-[60vh] items-center justify-center py-12">
        <LoginForm />
      </div>
    </>
  );
}
