import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  MapPin,
  User,
  Package,
  BarChart3,
  Star,
  ShieldCheck,
  Share2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Users,
  Briefcase,
  ShoppingCart,
  Layers,
  Ticket,
  Image,
  Scale,
  ScrollText,
  DollarSign,
  Bolt,
  Box,
  LogOut,
} from 'lucide-react';
import { cn } from '@electron-marketplace/ui';

export interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  children?: { label: string; to: string }[];
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

interface DashboardSidebarProps {
  sections: NavSection[];
  onLogout?: () => void;
}

export function DashboardSidebar({ sections, onLogout }: DashboardSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 480 && !collapsed) {
        setCollapsed(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          'bg-gradient-primary flex flex-col transition-all duration-200 ease-in-out fixed lg:static z-40 h-screen',
          collapsed ? 'w-sidebar-collapsed' : 'w-sidebar',
          mobileOpen ? 'left-0' : '-left-full lg:left-auto',
        )}
      >
        <div className="flex items-center justify-center h-topbar px-3 shrink-0">
          <Bolt className="h-6 w-6 text-white shrink-0" />
          <span
            className={cn(
              'ml-2 text-white font-extrabold tracking-wide uppercase text-sm transition-opacity duration-200',
              collapsed && 'opacity-0 w-0 overflow-hidden ml-0',
            )}
          >
            ElectroMarket
          </span>
        </div>

        <hr className="border-t border-white/20 mx-3" />

        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 scrollbar-hide">
          {sections.map((section, si) => (
            <div key={si} className="mb-2">
              {section.title && (
                <div
                  className={cn(
                    'px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white/40',
                    collapsed && 'text-center px-0',
                  )}
                >
                  {collapsed ? '—' : section.title}
                </div>
              )}
              {section.items.map((item) => (
                <SidebarNavItem
                  key={item.to}
                  item={item}
                  collapsed={collapsed}
                />
              ))}
            </div>
          ))}
        </nav>

        <hr className="border-t border-white/20 mx-3" />

        {onLogout && (
          <div className="p-3">
            <button
              onClick={onLogout}
              className={cn(
                'flex items-center w-full px-3 py-2 rounded text-white/80 hover:text-white hover:bg-white/10 transition-colors text-sm',
                collapsed && 'justify-center px-0',
              )}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span className={cn('ml-3 transition-opacity', collapsed && 'hidden')}>
                Déconnexion
              </span>
            </button>
          </div>
        )}

        <div className="p-3">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center justify-center w-full py-2 rounded text-white/50 hover:text-white hover:bg-white/10 transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>
      </aside>

      <button
        className="fixed bottom-4 left-4 z-50 lg:hidden bg-primary text-white p-3 rounded-full shadow-lg"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </>
  );
}

function SidebarNavItem({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  if (item.children) {
    const childActive = item.children.some((c) => location.pathname.startsWith(c.to));
    return (
      <div className="mb-1">
        <button
          onClick={() => setOpen(!open)}
          className={cn(
            'flex items-center w-full px-3 py-2 rounded text-sm transition-colors group',
            collapsed ? 'justify-center' : '',
            childActive
              ? 'text-white font-semibold'
              : 'text-white/80 hover:text-white hover:bg-white/10',
          )}
        >
          <span className="shrink-0">{item.icon}</span>
          {!collapsed && (
            <>
              <span className="ml-3 flex-1 text-left">{item.label}</span>
              <ChevronDown
                className={cn(
                  'h-3 w-3 transition-transform',
                  open && 'rotate-180',
                )}
              />
            </>
          )}
        </button>
        {!collapsed && open && (
          <div className="ml-8 mt-1 space-y-1">
            {item.children.map((child) => (
              <NavLink
                key={child.to}
                to={child.to}
                className={({ isActive }) =>
                  cn(
                    'block px-3 py-1.5 rounded text-sm transition-colors',
                    isActive
                      ? 'text-white font-semibold bg-white/15'
                      : 'text-white/60 hover:text-white hover:bg-white/10',
                  )
                }
              >
                {child.label}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <NavLink
      to={item.to}
      end={item.to === location.pathname}
      className={({ isActive }) =>
        cn(
          'flex items-center px-3 py-2 rounded text-sm transition-colors mb-1 group',
          collapsed ? 'justify-center' : '',
          isActive
            ? 'text-white font-semibold bg-white/15'
            : 'text-white/80 hover:text-white hover:bg-white/10',
        )
      }
    >
      <span className="shrink-0">{item.icon}</span>
      {!collapsed && <span className="ml-3">{item.label}</span>}
    </NavLink>
  );
}

export const adminNavSections: NavSection[] = [
  {
    title: 'Administration',
    items: [
      { label: 'Tableau de bord', to: '/admin', icon: <LayoutDashboard className="h-4 w-4" /> },
      { label: 'Utilisateurs', to: '/admin/users', icon: <Users className="h-4 w-4" /> },
      { label: 'Employés', to: '/admin/employees', icon: <Briefcase className="h-4 w-4" /> },
      { label: 'Produits', to: '/admin/products', icon: <Package className="h-4 w-4" /> },
      { label: 'Commandes', to: '/admin/orders', icon: <ShoppingCart className="h-4 w-4" /> },
      { label: 'Catégories', to: '/admin/categories', icon: <Layers className="h-4 w-4" /> },
      { label: 'Coupons', to: '/admin/coupons', icon: <Ticket className="h-4 w-4" /> },
      { label: 'Bannières', to: '/admin/banners', icon: <Image className="h-4 w-4" /> },
      { label: 'Litiges', to: '/admin/disputes', icon: <Scale className="h-4 w-4" /> },
      { label: 'Logs', to: '/admin/logs', icon: <ScrollText className="h-4 w-4" /> },
      { label: 'Rapports', to: '/admin/financial-reports', icon: <DollarSign className="h-4 w-4" /> },
    ],
  },
];

export const buyerNavSections: NavSection[] = [
  {
    title: 'Mon compte',
    items: [
      { label: 'Aperçu', to: '/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
      { label: 'Mes commandes', to: '/dashboard/orders', icon: <ShoppingBag className="h-4 w-4" /> },
      { label: 'Liste de souhaits', to: '/dashboard/wishlist', icon: <Heart className="h-4 w-4" /> },
      { label: 'Adresses', to: '/dashboard/addresses', icon: <MapPin className="h-4 w-4" /> },
      { label: 'Profil', to: '/dashboard/profile', icon: <User className="h-4 w-4" /> },
    ],
  },
];

export const sellerNavSections: NavSection[] = [
  {
    title: 'Vente',
    items: [
      { label: 'Tableau de bord', to: '/seller', icon: <LayoutDashboard className="h-4 w-4" /> },
      { label: 'Produits', to: '/seller/products', icon: <Box className="h-4 w-4" /> },
      { label: 'Commandes', to: '/seller/orders', icon: <ShoppingCart className="h-4 w-4" /> },
      { label: 'Analytiques', to: '/seller/analytics', icon: <BarChart3 className="h-4 w-4" /> },
      { label: 'Avis', to: '/seller/reviews', icon: <Star className="h-4 w-4" /> },
      { label: 'Vérification', to: '/seller/verification', icon: <ShieldCheck className="h-4 w-4" /> },
      { label: 'Parrainage', to: '/seller/referral', icon: <Share2 className="h-4 w-4" /> },
    ],
  },
];

export const employeeNavSections: NavSection[] = [
  {
    title: 'Employé',
    items: [
      { label: 'Produits', to: '/employee', icon: <Package className="h-4 w-4" /> },
      { label: 'Tous les produits', to: '/employee/products', icon: <Box className="h-4 w-4" /> },
      { label: 'Ajouter', to: '/employee/products/new', icon: <Package className="h-4 w-4" /> },
    ],
  },
];
