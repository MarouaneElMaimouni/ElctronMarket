import { useTranslation } from 'react-i18next';
import { Badge } from '@electron-marketplace/ui';

export function SponsorBadge() {
  const { t } = useTranslation();
  return (
    <Badge variant="secondary" className="text-[10px]">
      {t('product.sponsored')}
    </Badge>
  );
}
