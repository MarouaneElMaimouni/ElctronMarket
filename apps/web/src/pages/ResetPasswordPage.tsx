import { Helmet } from 'react-helmet-async';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';

export default function ResetPasswordPage() {
  return (
    <>
      <Helmet>
        <title>Réinitialisation - ElectronMarket</title>
      </Helmet>
      <div className="flex min-h-[60vh] items-center justify-center py-12">
        <ResetPasswordForm />
      </div>
    </>
  );
}
