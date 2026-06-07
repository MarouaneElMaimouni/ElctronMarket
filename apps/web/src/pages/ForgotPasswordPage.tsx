import { Helmet } from 'react-helmet-async';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';

export default function ForgotPasswordPage() {
  return (
    <>
      <Helmet>
        <title>Mot de passe oublié - ElectronMarket</title>
      </Helmet>
      <div className="flex min-h-[60vh] items-center justify-center py-12">
        <ForgotPasswordForm />
      </div>
    </>
  );
}
