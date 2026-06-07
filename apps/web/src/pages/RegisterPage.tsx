import { Helmet } from 'react-helmet-async';
import { RegisterForm } from '@/components/auth/RegisterForm';

export default function RegisterPage() {
  return (
    <>
      <Helmet>
        <title>Inscription - ElectronMarket</title>
      </Helmet>
      <div className="flex min-h-[60vh] items-center justify-center py-12">
        <RegisterForm />
      </div>
    </>
  );
}
