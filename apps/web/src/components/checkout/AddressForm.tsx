import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Input } from '@electron-marketplace/ui';
import { Label } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import type { AddressInput } from '@electron-marketplace/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const addressSchema = z.object({
  label: z.string().optional(),
  firstName: z.string().min(1, 'Requis'),
  lastName: z.string().min(1, 'Requis'),
  line1: z.string().min(1, 'Requis'),
  line2: z.string().optional(),
  city: z.string().min(1, 'Requis'),
  state: z.string().optional(),
  postalCode: z.string().min(5, 'Code postal invalide').max(10),
  country: z.string().min(1, 'Requis'),
  phone: z.string().min(10, 'Téléphone invalide'),
  isDefault: z.boolean().optional(),
});

type AddressFormData = z.infer<typeof addressSchema>;

interface AddressFormProps {
  onSubmit: (data: AddressInput) => void;
  defaultValues?: Partial<AddressFormData>;
  isLoading?: boolean;
}

export function AddressForm({ onSubmit, defaultValues, isLoading }: AddressFormProps) {
  const { t } = useTranslation();
  const { register, handleSubmit, formState: { errors } } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="firstName">{t('auth.firstName')}</Label>
          <Input id="firstName" {...register('firstName')} />
          {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">{t('auth.lastName')}</Label>
          <Input id="lastName" {...register('lastName')} />
          {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="line1">Adresse</Label>
        <Input id="line1" {...register('line1')} placeholder="Numéro et rue" />
        {errors.line1 && <p className="text-xs text-destructive">{errors.line1.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="line2">Complément d'adresse (optionnel)</Label>
        <Input id="line2" {...register('line2')} placeholder="Bâtiment, appartement..." />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="city">Ville</Label>
          <Input id="city" {...register('city')} />
          {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">Région (optionnel)</Label>
          <Input id="state" {...register('state')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="postalCode">Code postal</Label>
          <Input id="postalCode" {...register('postalCode')} />
          {errors.postalCode && <p className="text-xs text-destructive">{errors.postalCode.message}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="country">Pays</Label>
          <Input id="country" {...register('country')} placeholder="France" />
          {errors.country && <p className="text-xs text-destructive">{errors.country.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Téléphone</Label>
          <Input id="phone" {...register('phone')} placeholder="+33 6 12 34 56 78" />
          {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {t('common.save')}
      </Button>
    </form>
  );
}
