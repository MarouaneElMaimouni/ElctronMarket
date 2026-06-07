import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@electron-marketplace/ui';
import { Input } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { Gift, Copy, Users, DollarSign } from 'lucide-react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

export function ReferralProgram() {
  const { data: referral, isLoading } = useQuery({
    queryKey: ['seller-referral'],
    queryFn: async () => {
      const { data } = await api.get('/seller/referral');
      return data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
      </div>
    );
  }

  const referralLink = referral?.link ?? `${window.location.origin}/register?ref=${referral?.code ?? ''}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success('Lien copié !');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Programme de parrainage</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-green-100 p-3 text-green-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Filles parrainés</p>
              <p className="text-2xl font-bold">{referral?.totalReferrals ?? 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-blue-100 p-3 text-blue-600">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Gains</p>
              <p className="text-2xl font-bold">{referral?.totalEarnings?.toFixed(2) ?? '0.00'} €</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-purple-100 p-3 text-purple-600">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Commission</p>
              <p className="text-2xl font-bold">{referral?.commissionPercent ?? 5}%</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Votre lien de parrainage</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Input value={referralLink} readOnly className="flex-1" />
          <Button onClick={copyLink}>
            <Copy className="mr-2 h-4 w-4" /> Copier
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
