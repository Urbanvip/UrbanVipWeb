import { AuthService } from '@/services/auth';
import { Utils } from '@/services/helpers';
import { Home, Calendar, Ticket, MessageSquare, Settings, Users, BarChart3, FileText, Code, Store, ScanLine, PlusCircle } from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  currentRoute: string;
}

interface MenuItem {
  href: string;
  icon: React.ReactNode;
  label: string;
  show?: boolean;
}

interface MenuSection {
  title?: string;
  items: MenuItem[];
}

export function Sidebar({ collapsed, currentRoute }: SidebarProps) {
  const user = AuthService.currentUser;
  const role = user?.role || 'user';

  const getMenuItems = (): MenuSection[] => {
    const common: MenuItem[] = [
      { href: '#/dashboard', icon: <Home size={20} />, label: 'Dashboard' },
      { href: '#/events', icon: <Calendar size={20} />, label: 'Eventos' },
      { href: '#/tickets', icon: <Ticket size={20} />, label: 'Mis Entradas' },
      { href: '#/chat', icon: <MessageSquare size={20} />, label: 'Soporte' }
    ];

    const organizer: MenuItem[] = [
      { href: '#/my-events', icon: <PlusCircle size={20} />, label: 'Mis Eventos', show: AuthService.hasPermission('create_events') },
      { href: '#/qr-scanner', icon: <ScanLine size={20} />, label: 'Escanear QR', show: AuthService.hasPermission('scan_qr') },
      { href: '#/windows', icon: <Store size={20} />, label: 'Ventanas', show: AuthService.hasPermission('manage_windows') }
    ];

    const provider: MenuItem[] = [
      { href: '#/provider-panel', icon: <BarChart3 size={20} />, label: 'Panel Proveedor', show: AuthService.hasPermission('manage_windows') },
      { href: '#/sales', icon: <Store size={20} />, label: 'Ventas', show: AuthService.hasPermission('process_sales') }
    ];

    const staff: MenuItem[] = [
      { href: '#/validate', icon: <ScanLine size={20} />, label: 'Validar', show: AuthService.hasPermission('validate_tickets') },
      { href: '#/attendees', icon: <Users size={20} />, label: 'Asistentes', show: AuthService.hasPermission('view_attendees') }
    ];

    const admin: MenuItem[] = [
      { href: '#/admin', icon: <Settings size={20} />, label: 'Panel Admin' },
      { href: '#/users', icon: <Users size={20} />, label: 'Usuarios' },
      { href: '#/reports', icon: <FileText size={20} />, label: 'Reportes' }
    ];

    const developer: MenuItem[] = [
      { href: '#/developer', icon: <Code size={20} />, label: 'Developer' }
    ];

    let items = [...common];

    if (role === 'organizer') items = [...items, ...organizer.filter(i => i.show !== false)];
    if (role === 'provider') items = [...items, ...provider.filter(i => i.show !== false)];
    if (role === 'staff') items = [...items, ...staff.filter(i => i.show !== false)];
    if (role === 'admin') items = [...items, ...organizer.filter(i => i.show !== false), ...staff.filter(i => i.show !== false), ...admin];
    if (role === 'developer') items = [...items, ...organizer.filter(i => i.show !== false), ...staff.filter(i => i.show !== false), ...admin, ...developer];

    // Group items
    return [
      { items: items.slice(0, 4) },
      { title: 'Gestión', items: items.slice(4).filter(i => i.show !== false) }
    ].filter(g => g.items.length > 0);
  };

  const menuItems = getMenuItems();

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`} id="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" style={{ minWidth: '32px' }}>
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="url(#grad1)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <defs>
              <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#8b5cf6', stopOpacity: 1 }} />
                <stop offset="100%" style={{ stopColor: '#fbbf24', stopOpacity: 1 }} />
              </linearGradient>
            </defs>
          </svg>
          <span className="logo-text">UrbanVIP</span>
        </div>
      </div>
      
      <nav className="sidebar-nav">
        {menuItems.map((section, idx) => (
          <div className="nav-section" key={idx}>
            {section.title && <div className="nav-section-title">{section.title}</div>}
            {section.items.map((item, itemIdx) => (
              <a 
                href={item.href} 
                className={`nav-item ${currentRoute === item.href ? 'active' : ''}`}
                key={itemIdx}
              >
                <span style={{ fontSize: '1.3rem', width: '24px', textAlign: 'center' }}>{item.icon}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </div>
        ))}
      </nav>
      
      <div className="sidebar-footer">
        <div className="glass-card" style={{ padding: '16px', display: collapsed ? 'none' : 'block' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div className="user-avatar" style={{ width: '40px', height: '40px' }}>
              {Utils.getInitials(user?.fullName || 'U')}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user?.fullName || 'Usuario'}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--purple-glow)' }}>{user?.badges?.[0] || 'Miembro'}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ flex: 1, textAlign: 'center', padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
              <div style={{ fontWeight: 700, color: 'var(--gold-primary)' }}>{user?.ranking || 0}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Ranking</div>
            </div>
            <div style={{ flex: 1, textAlign: 'center', padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
              <div style={{ fontWeight: 700, color: 'var(--purple-glow)' }}>{user?.reputation || 100}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Rep</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
