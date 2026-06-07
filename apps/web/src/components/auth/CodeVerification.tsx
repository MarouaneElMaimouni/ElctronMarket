import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, CheckCircle, AlertCircle, Clock, RefreshCw } from 'lucide-react';
import { Button, Input } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

const CODE_LENGTH = 6;
const CODE_EXPIRY_SEC = 60;
const RESEND_COOLDOWN_SEC = 60;

export function CodeVerification() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [expiry, setExpiry] = useState(CODE_EXPIRY_SEC);
  const [cooldown, setCooldown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (expiry <= 0) return;
    const timer = setInterval(() => setExpiry((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [expiry]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...digits];
    newDigits[index] = value.slice(-1);
    setDigits(newDigits);
    setError(null);

    if (value && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH);
    const newDigits = [...digits];
    pasted.split('').forEach((char, i) => { newDigits[i] = char; });
    setDigits(newDigits);
    const nextIndex = Math.min(pasted.length, CODE_LENGTH - 1);
    inputRefs.current[nextIndex]?.focus();
  };

  const handleVerify = async () => {
    const code = digits.join('');
    if (code.length !== CODE_LENGTH) {
      setError('Veuillez entrer le code à 6 chiffres');
      return;
    }
    setIsVerifying(true);
    setError(null);
    try {
      await api.post('/auth/verify-email-code', { email: user?.email, code });
      setSuccess(true);
      if (user) updateUser({ ...user, emailVerified: true });
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Code invalide');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setIsResending(true);
    setError(null);
    try {
      await api.post('/auth/resend-verification-code', { email: user?.email });
      setDigits(Array(CODE_LENGTH).fill(''));
      setExpiry(CODE_EXPIRY_SEC);
      setCooldown(RESEND_COOLDOWN_SEC);
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Erreur lors de l\'envoi');
    } finally {
      setIsResending(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center space-y-4">
          <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
          <h1 className="text-2xl font-bold">Email vérifié !</h1>
          <p className="text-muted-foreground">Redirection vers votre tableau de bord...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center py-12">
      <div className="mx-auto w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <Mail className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Vérifiez votre email</h1>
          <p className="text-muted-foreground">
            Un code à 6 chiffres a été envoyé à <strong>{user?.email}</strong>
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="space-y-6">
          <div className="flex justify-center gap-2">
            {digits.map((digit, index) => (
              <Input
                key={index}
                ref={(el) => { inputRefs.current[index] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={index === 0 ? handlePaste : undefined}
                className="h-14 w-12 text-center text-xl font-bold"
              />
            ))}
          </div>

          <Button
            className="w-full h-12 text-base"
            onClick={handleVerify}
            disabled={isVerifying || digits.join('').length !== CODE_LENGTH}
          >
            {isVerifying ? 'Vérification...' : 'Vérifier'}
          </Button>

          <div className="text-center space-y-2">
            {expiry > 0 ? (
              <p className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                Code expire dans {expiry} seconde{expiry > 1 ? 's' : ''}
              </p>
            ) : (
              <p className="text-sm text-destructive">Code expiré</p>
            )}

            <div className="text-sm">
              {cooldown > 0 ? (
                <p className="text-muted-foreground">
                  Renvoi possible dans {cooldown} seconde{cooldown > 1 ? 's' : ''}
                </p>
              ) : (
                <button
                  onClick={handleResend}
                  disabled={isResending}
                  className="inline-flex items-center gap-1.5 text-primary hover:underline disabled:opacity-50"
                >
                  <RefreshCw className={`h-4 w-4 ${isResending ? 'animate-spin' : ''}`} />
                  {isResending ? 'Envoi...' : 'Renvoyer le code'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
