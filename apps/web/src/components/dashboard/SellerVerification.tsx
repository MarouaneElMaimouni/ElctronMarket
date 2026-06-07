import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@electron-marketplace/ui';
import { Input } from '@electron-marketplace/ui';
import { Label } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

const verificationSchema = z.object({
  iban: z.string().min(15, 'IBAN invalide').max(34),
  idDocumentUrl: z.string().url('URL invalide'),
  addressProofUrl: z.string().url('URL invalide').optional(),
});

type VerificationFormData = z.infer<typeof verificationSchema>;

export function SellerVerification() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<VerificationFormData>({
    resolver: zodResolver(verificationSchema),
  });

  const onSubmit = async (data: VerificationFormData) => {
    try {
      await api.post('/seller/verification', data);
      toast.success('Demande de vérification envoyée');
    } catch {
      toast.error('Erreur lors de l\'envoi');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Vérification du vendeur (KYC)</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
          <div className="space-y-2">
            <Label htmlFor="iban">IBAN</Label>
            <Input id="iban" placeholder="FR76 XXXX XXXX XXXX XXXX XXXX XXX" {...register('iban')} />
            {errors.iban && <p className="text-xs text-destructive">{errors.iban.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="idDocumentUrl">Pièce d'identité (URL)</Label>
            <Input id="idDocumentUrl" placeholder="https://..." {...register('idDocumentUrl')} />
            {errors.idDocumentUrl && <p className="text-xs text-destructive">{errors.idDocumentUrl.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="addressProofUrl">Justificatif de domicile (URL, optionnel)</Label>
            <Input id="addressProofUrl" placeholder="https://..." {...register('addressProofUrl')} />
          </div>
          <Button type="submit" disabled={isSubmitting}>Envoyer la demande</Button>
        </form>
      </CardContent>
    </Card>
  );
}
