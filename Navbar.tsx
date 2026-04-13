import { useState, useEffect, useRef } from 'react';
import { AuthService } from '@/services/auth';
import { Utils } from '@/services/helpers';
import { Menu, Bell, ChevronDown, User, Settings, LogOut } from 'lucide-react';

interface NavbarProps {
  title: string;
  onMenuToggle: () => void;
}

export function Navbar({ title, onMenuToggle }: NavbarProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const user = AuthService.currentUser;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleLogout = () => {
    AuthService.logout();
  };

  return (
    <nav className="navbar" id="navbar">
      <div className="navbar-left">
        <button className="menu-toggle" onClick={onMenuToggle}>
          <Menu size={20} />
        </button>
        <h1 className="page-title" id="page-title">{title}</h1>
      </div>
      <div className="navbar-right">
        <button className="notification-btn" onClick={() => alert('Notificaciones: 3 nuevas')}>
          <Bell size={20} />
          <span className="notification-badge">3</span>
        </button>
        <div className="user-menu" onClick={() => setShowDropdown(!showDropdown)} ref={dropdownRef}>
          <div className="user-avatar">{Utils.getInitials(user?.fullName || 'U')}</div>
          <div className="user-info">
            <div className="user-name">{user?.fullName || 'Usuario'}</div>
            <div className="user-role">{user?.role || 'user'}</div>
          </div>
          <ChevronDown size={16} />
        </div>
        
        {showDropdown && (
          <div 
            style={{ 
              position: 'fixed', 
              top: '80px', 
              right: '40px', 
              background: 'var(--bg-card)', 
              backdropFilter: 'blur(20px)', 
              border: '1px solid var(--glass-border)', 
              borderRadius: '12px', 
              padding: '8px', 
              zIndex: 102, 
              minWidth: '200px' 
            }}
          >
            <a 
              href="#/profile" 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px', 
                padding: '12px', 
                color: 'var(--text-primary)', 
                textDecoration: 'none', 
                borderRadius: '8px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(139, 92, 246, 0.1)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <User size={18} />
              Mi Perfil
            </a>
            <a 
              href="#/settings" 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px', 
                padding: '12px', 
                color: 'var(--text-primary)', 
                textDecoration: 'none', 
                borderRadius: '8px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(139, 92, 246, 0.1)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Settings size={18} />
              Configuración
            </a>
            <div style={{ height: '1px', background: 'var(--glass-border)', margin: '8px 0' }}></div>
            <button 
              onClick={handleLogout}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px', 
                padding: '12px', 
                color: 'var(--danger)', 
                background: 'transparent', 
                border: 'none', 
                width: '100%', 
                textAlign: 'left', 
                cursor: 'pointer', 
                borderRadius: '8px', 
                fontSize: '0.95rem' 
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <LogOut size={18} />
              Cerrar Sesión
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
