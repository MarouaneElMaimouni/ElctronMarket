import { useState } from 'react';
import { Button } from '@electron-marketplace/ui';
import { Input } from '@electron-marketplace/ui';
import { Copy, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface ShareWishlistProps {
  shareToken: string | null;
}

export function ShareWishlist({ shareToken }: ShareWishlistProps) {
  const [show, setShow] = useState(false);

  const shareUrl = shareToken ? `${window.location.origin}/wishlist/shared/${shareToken}` : '';

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success('Lien copié !');
  };

  if (!shareToken) return null;

  return (
    <div>
      <Button variant="outline" size="sm" onClick={() => setShow(!show)}>
        <Share2 className="mr-1 h-4 w-4" /> Partager
      </Button>
      {show && (
        <div className="mt-2 flex gap-2">
          <Input value={shareUrl} readOnly className="text-sm" />
          <Button size="sm" onClick={copyLink}>
            <Copy className="mr-1 h-3 w-3" /> Copier
          </Button>
        </div>
      )}
    </div>
  );
}
