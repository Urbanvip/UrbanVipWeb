import { useEffect, useState } from 'react';
import { AuthService } from '@/services/auth';
import { EventsService } from '@/services/events';
import { TicketsService } from '@/services/tickets';
import { Utils } from '@/services/helpers';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Ticket, Calendar, Users, Star, Search, Camera, PlusCircle, MessageSquare, UserCircle, Settings } from 'lucide-react';

export function Dashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const user = AuthService.currentUser;

  useEffect(() => {
    if (!AuthService.init()) {
      window.location.hash = '#/auth';
    }
  }, []);

  if (!user) return null;

  const stats = {
    tickets: TicketsService.getUserTickets().length,
    events: EventsService.getEvents().length,
    connections: user.followers?.length || 0
  };

  const upcomingEvents = EventsService.getEvents()
    .filter(e => new Date(e.date) > new Date())
    .slice(0, 3);

  const recentTickets = TicketsService.getUserTickets().slice(0, 3);

  const recentActivity = (Storage.get('activity_logs') || [])
    .filter((l: any) => l.userId === user.id)
    .slice(0, 5)
    .map((l: any) => ({
      icon: getActivityIcon(l.action),
      text: getActivityText(l.action),
      time: l.timestamp
    }));

  function getActivityIcon(action: string): string {
    const icons: Record<string, string> = {
      'login': '🔑',
      'event_created': '🎉',
      'ticket_purchased': '🎫',
      'profile_updated': '👤'
    };
    return icons[action] || '📋';
  }

  function getActivityText(action: string): string {
    const texts: Record<string, string> = {
      'login': 'Iniciaste sesión',
      'event_created': 'Creaste un nuevo evento',
      'ticket_purchased': 'Compraste una entrada',
      'profile_updated': 'Actualizaste tu perfil'
    };
    return texts[action] || 'Actividad realizada';
  }

  return (
    <div className="app-container">
      <Sidebar collapsed={sidebarCollapsed} currentRoute="#/dashboard" />
      <div className={`main-content ${sidebarCollapsed ? 'expanded' : ''}`}>
        <Navbar title="Dashboard" onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        
        <div className="page">
          {/* Welcome */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ 
              fontFamily: "'Space Grotesk', sans-serif", 
              fontSize: '1.8rem', 
              marginBottom: '8px' 
            }}>
              ¡Hola, {user.fullName.split(' ')[0]}! 
              {user.badges?.includes('owner') && <span className="badge badge-owner">Dueño</span>}
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>Aquí está lo que está pasando en tu cuenta hoy.</p>
          </div>
          
          {/* Stats Grid */}
          <div className="stats-grid">
            {[
              { icon: <Ticket size={24} />, value: stats.tickets, label: 'Mis Entradas', change: '+2', positive: true },
              { icon: <Calendar size={24} />, value: stats.events, label: 'Eventos Activos', change: '+5', positive: true },
              { icon: <Users size={24} />, value: stats.connections, label: 'Conexiones', change: '+12', positive: true },
              { icon: <Star size={24} />, value: user.ranking || 0, label: 'Ranking', change: '+3', positive: true }
            ].map((stat, i) => (
              <div className="stat-card" key={i}>
                <div className="stat-icon">{stat.icon}</div>
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
                <div className={`stat-change ${stat.positive ? 'positive' : 'negative'}`}>
                  {stat.positive ? '↑' : '↓'} {stat.change} este mes
                </div>
              </div>
            ))}
          </div>
          
          {/* Main Grid */}
          <div className="grid grid-2" style={{ marginBottom: '32px' }}>
            {/* Upcoming Events */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                marginBottom: '20px' 
              }}>
                <h3 style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Próximos Eventos</h3>
                <a href="#/events" className="btn btn-sm btn-secondary">Ver todos</a>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {upcomingEvents.length > 0 ? upcomingEvents.map(evt => (
                  <div 
                    key={evt.id}
                    style={{ 
                      display: 'flex', 
                      gap: '16px', 
                      padding: '16px', 
                      background: 'rgba(255,255,255,0.03)', 
                      borderRadius: '12px', 
                      border: '1px solid var(--glass-border)', 
                      transition: 'all 0.3s', 
                      cursor: 'pointer' 
                    }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--purple-primary)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--glass-border)'}
                    onClick={() => window.location.hash = `#/events?id=${evt.id}`}
                  >
                    <div style={{ 
                      width: '60px', 
                      height: '60px', 
                      background: 'linear-gradient(135deg, var(--purple-dark), var(--bg-deep))', 
                      borderRadius: '12px', 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      justifyContent: 'center' 
                    }}>
                      <div style={{ 
                        fontSize: '0.75rem', 
                        textTransform: 'uppercase', 
                        color: 'var(--purple-glow)' 
                      }}>
                        {new Date(evt.date).toLocaleString('es', {month: 'short'})}
                      </div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                        {new Date(evt.date).getDate()}
                      </div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, marginBottom: '4px' }}>{evt.title}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        📍 {evt.location}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, color: 'var(--gold-primary)' }}>${evt.price}</div>
                      <div className={`badge ${evt.visibility === 'public' ? 'badge-purple' : 'badge-gold'}`}>
                        {evt.visibility}
                      </div>
                    </div>
                  </div>
                )) : (
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>
                    No hay eventos próximos
                  </p>
                )}
              </div>
            </div>
            
            {/* My Tickets */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                marginBottom: '20px' 
              }}>
                <h3 style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Mis Entradas</h3>
                <a href="#/tickets" className="btn btn-sm btn-secondary">Ver todas</a>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {recentTickets.length > 0 ? recentTickets.map(ticket => (
                  <div 
                    key={ticket.id}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '16px', 
                      padding: '16px', 
                      background: 'rgba(255,255,255,0.03)', 
                      borderRadius: '12px', 
                      border: '1px solid var(--glass-border)' 
                    }}
                  >
                    <div style={{ 
                      width: '48px', 
                      height: '48px', 
                      background: 'linear-gradient(135deg, var(--purple-primary), var(--gold-primary))', 
                      borderRadius: '12px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      fontSize: '1.5rem' 
                    }}>
                      <Ticket size={24} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600 }}>{ticket.eventTitle}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {Utils.formatDate(ticket.eventDate)}
                      </div>
                    </div>
                    <div className={`badge ${ticket.checkedIn ? 'badge-gold' : 'badge-purple'}`}>
                      {ticket.checkedIn ? 'Usado' : 'Activo'}
                    </div>
                  </div>
                )) : (
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>
                    No tienes entradas aún
                  </p>
                )}
              </div>
            </div>
          </div>
          
          {/* Activity & Quick Actions */}
          <div className="grid grid-2">
            {/* Recent Activity */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", marginBottom: '20px' }}>
                Actividad Reciente
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {recentActivity.length > 0 ? recentActivity.map((act: any, i: number) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ 
                      width: '40px', 
                      height: '40px', 
                      borderRadius: '50%', 
                      background: 'rgba(139, 92, 246, 0.1)', 
                      border: '1px solid rgba(139, 92, 246, 0.2)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center' 
                    }}>
                      {act.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.95rem' }}>{act.text}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {Utils.timeAgo(act.time)}
                      </div>
                    </div>
                  </div>
                )) : (
                  <p style={{ color: 'var(--text-muted)' }}>Sin actividad reciente</p>
                )}
              </div>
            </div>
            
            {/* Quick Actions */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", marginBottom: '20px' }}>
                Acciones Rápidas
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {[
                  { icon: <Search size={24} />, label: 'Explorar', action: '#/events' },
                  { icon: <Camera size={24} />, label: 'Escanear QR', action: '#/qr-scanner', show: AuthService.hasPermission('scan_qr') },
                  { icon: <PlusCircle size={24} />, label: 'Crear Evento', action: '#/my-events?action=create', show: AuthService.hasPermission('create_events') },
                  { icon: <MessageSquare size={24} />, label: 'Soporte', action: '#/chat' },
                  { icon: <UserCircle size={24} />, label: 'Mi Perfil', action: '#/profile' },
                  { icon: <Settings size={24} />, label: 'Configuración', action: '#/settings' }
                ].filter(a => a.show !== false).map((action, i) => (
                  <a 
                    key={i}
                    href={action.action} 
                    className="btn btn-secondary"
                    style={{ 
                      padding: '20px', 
                      textAlign: 'center', 
                      textDecoration: 'none', 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      gap: '8px' 
                    }}
                  >
                    <span style={{ fontSize: '1.5rem', color: 'var(--purple-glow)' }}>{action.icon}</span>
                    <span style={{ fontSize: '0.9rem' }}>{action.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
