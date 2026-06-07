import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { EmailVerification } from '@/components/auth/EmailVerification';
import { CodeVerification } from '@/components/auth/CodeVerification';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  return (
    <>
      <Helmet>
        <title>Vérification email - ElectronMarket</title>
      </Helmet>
      {token ? <EmailVerification /> : <CodeVerification />}
    </>
  );
}
