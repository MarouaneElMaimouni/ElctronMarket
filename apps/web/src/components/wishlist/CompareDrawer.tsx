import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, X } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { cn } from '@/lib/utils';

export function CompareDrawer() {
  const [compareCount] = useState(0);

  if (compareCount === 0) return null;

  return (
    <Link to="/compare">
      <div className="fixed bottom-20 right-4 z-40 lg:bottom-8">
        <Button className="relative rounded-full shadow-lg" size="lg">
          <BarChart3 className="h-5 w-5" />
          <Badge variant="destructive" className="absolute -right-2 -top-2">
            {compareCount}
          </Badge>
        </Button>
      </div>
    </Link>
  );
}
