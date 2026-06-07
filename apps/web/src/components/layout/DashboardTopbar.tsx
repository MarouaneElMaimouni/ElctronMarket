import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Mail,
  Search,
  ChevronDown,
  User,
  LogOut,
  Bolt,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export function DashboardTopbar() {
  const { user, logout } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <nav className="bg-card shadow-sb h-topbar flex items-center px-5 sticky top-0 z-20">
      <Link
        to="/"
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mr-4 shrink-0"
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="hidden sm:inline">Boutique</span>
      </Link>

      <div className="flex items-center flex-1 gap-3">
        <button
          className="lg:hidden p-2 text-muted-foreground hover:text-card-foreground"
          onClick={() => setSearchOpen(!searchOpen)}
        >
          <Search className="h-5 w-5" />
        </button>

        <div className="hidden sm:flex items-center bg-muted rounded-full px-4 py-1.5 w-full max-w-md">
          <Search className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Rechercher..."
            className="bg-transparent border-none outline-none text-sm text-card-foreground w-full placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button className="relative p-2 text-muted-foreground hover:text-card-foreground hover:bg-accent rounded-full transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute -top-0.5 -right-0.5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center scale-75">3</span>
        </button>

        <button className="relative p-2 text-muted-foreground hover:text-card-foreground hover:bg-accent rounded-full transition-colors">
          <Mail className="h-5 w-5" />
          <span className="absolute -top-0.5 -right-0.5 bg-primary text-primary-foreground text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center scale-75">7</span>
        </button>

        <div className="h-6 w-px bg-border mx-2" />

        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-accent transition-colors"
          >
            <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
              {user?.firstName?.[0] ?? user?.email?.[0] ?? 'U'}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-sm font-semibold text-card-foreground leading-tight">
                {user?.firstName} {user?.lastName}
              </div>
              <div className="text-xs text-muted-foreground">{user?.role}</div>
            </div>
            <ChevronDown className="h-3 w-3 text-muted-foreground hidden sm:block" />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-card rounded-lg shadow-sb border border-border py-1 z-50">
              <Link
                to="/"
                className="flex items-center gap-3 px-4 py-2 text-sm text-card-foreground hover:bg-accent transition-colors"
                onClick={() => setUserMenuOpen(false)}
              >
                <Bolt className="h-4 w-4" />
                Aller à la boutique
              </Link>
              <Link
                to="/dashboard/profile"
                className="flex items-center gap-3 px-4 py-2 text-sm text-card-foreground hover:bg-accent transition-colors"
                onClick={() => setUserMenuOpen(false)}
              >
                <User className="h-4 w-4" />
                Profil
              </Link>
              <div className="border-t border-border my-1" />
              <button
                onClick={() => { setUserMenuOpen(false); logout(); }}
                className="flex items-center gap-3 w-full px-4 py-2 text-sm text-card-foreground hover:bg-accent transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Déconnexion
              </button>
            </div>
          )}
        </div>
      </div>

      {searchOpen && (
        <div className="absolute top-full left-0 right-0 bg-card p-3 shadow-sb lg:hidden">
          <div className="flex items-center bg-muted rounded-full px-4 py-2">
            <Search className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Rechercher..."
              className="bg-transparent border-none outline-none text-sm text-card-foreground w-full"
              autoFocus
            />
          </div>
        </div>
      )}
    </nav>
  );
}
