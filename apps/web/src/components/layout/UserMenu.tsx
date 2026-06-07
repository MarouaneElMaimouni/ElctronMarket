import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, Package, LayoutDashboard, LogOut, Settings, Store, MessageSquare } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Avatar, AvatarImage, AvatarFallback } from '@electron-marketplace/ui';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@electron-marketplace/types';

export function UserMenu() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();

  if (!user) return null;

  const initials = [user.firstName, user.lastName].filter(Boolean).map((n) => n?.charAt(0)).join('').toUpperCase() || 'U';
  const isSeller = user.role === UserRole.SELLER || user.role === UserRole.ADMIN;
  const isAdmin = user.role === UserRole.ADMIN;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-9 w-9 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarImage src={user.avatarUrl ?? undefined} alt={`${user.firstName} ${user.lastName}`} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" sideOffset={8}>
        <div className="flex items-center gap-2 px-2 py-1.5">
          <div className="flex flex-col">
            <span className="text-sm font-medium">{user.firstName} {user.lastName}</span>
            <span className="text-xs text-muted-foreground">{user.email}</span>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/dashboard" className="flex items-center gap-2 cursor-pointer">
            <LayoutDashboard className="h-4 w-4" />
            {t('nav.dashboard')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/dashboard/orders" className="flex items-center gap-2 cursor-pointer">
            <Package className="h-4 w-4" />
            {t('nav.myOrders')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/messages" className="flex items-center gap-2 cursor-pointer">
            <MessageSquare className="h-4 w-4" />
            Messages
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/dashboard/profile" className="flex items-center gap-2 cursor-pointer">
            <Settings className="h-4 w-4" />
            {t('nav.profile')}
          </Link>
        </DropdownMenuItem>
        {isSeller && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/seller" className="flex items-center gap-2 cursor-pointer">
                <Store className="h-4 w-4" />
                {t('nav.seller')}
              </Link>
            </DropdownMenuItem>
          </>
        )}
        {isAdmin && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/admin" className="flex items-center gap-2 cursor-pointer">
                <Store className="h-4 w-4" />
                {t('nav.admin')}
              </Link>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={logout} className="flex items-center gap-2 cursor-pointer text-destructive">
          <LogOut className="h-4 w-4" />
          {t('nav.logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
