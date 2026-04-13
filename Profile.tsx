import { useState, useEffect } from 'react';
import { AuthService } from '@/services/auth';
import { Toast, Utils } from '@/services/helpers';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Camera, Edit, MapPin, Link, Calendar } from 'lucide-react';

export function Profile() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const user = AuthService.currentUser;

  useEffect(() => {
    if (!AuthService.init()) {
      window.location.hash = '#/auth';
    }
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    
    try {
      await AuthService.updateUser(user!.id, {
        fullName: formData.get('fullname') as string,
        profile: {
          ...user?.profile,
          bio: formData.get('bio') as string,
          location: formData.get('location') as string
        }
      });
      Toast.success('Perfil actualizado');
      setIsEditing(false);
    } catch (error: any) {
      Toast.error(error.message);
    }
  };

  if (!user) return null;

  return (
    <div className="app-container">
      <Sidebar collapsed={sidebarCollapsed} currentRoute="#/profile" />
      <div className={`main-content ${sidebarCollapsed ? 'expanded' : ''}`}>
        <Navbar title="Mi Perfil" onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        
        <div className="page">
          {/* Cover */}
          <div 
            className="glass-card" 
            style={{ 
              height: '200px', 
              marginBottom: '-60px', 
              background: 'linear-gradient(135deg, var(--purple-dark), var(--bg-deep))',
              position: 'relative'
            }}
          >
            <button 
              style={{ 
                position: 'absolute', 
                bottom: '16px', 
                right: '16px', 
                padding: '8px 16px', 
                background: 'rgba(255,255,255,0.1)', 
                border: '1px solid var(--glass-border)', 
                borderRadius: '8px', 
                color: 'var(--text-primary)', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Camera size={16} /> Cambiar Cover
            </button>
          </div>

          <div className="grid grid-3" style={{ gap: '24px' }}>
            {/* Profile Card */}
            <div className="glass-card" style={{ padding: '24px', gridColumn: 'span 2' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '24px', marginBottom: '24px' }}>
                <div style={{ position: 'relative' }}>
                  <div 
                    className="user-avatar" 
                    style={{ 
                      width: '120px', 
                      height: '120px', 
                      fontSize: '2.5rem',
                      background: 'linear-gradient(135deg, var(--purple-primary), var(--gold-primary))'
                    }}
                  >
                    {Utils.getInitials(user.fullName)}
                  </div>
                  <button 
                    style={{ 
                      position: 'absolute', 
                      bottom: '0', 
                      right: '0', 
                      width: '36px', 
                      height: '36px', 
                      borderRadius: '50%', 
                      background: 'var(--purple-primary)', 
                      border: '2px solid var(--bg-deep)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <Camera size={16} />
                  </button>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.8rem', marginBottom: '4px' }}>
                        {user.fullName}
                      </h1>
                      <p style={{ color: 'var(--text-muted)', marginBottom: '8px' }}>@{user.username}</p>
                    </div>
                    <button 
                      onClick={() => setIsEditing(!isEditing)} 
                      className="btn btn-secondary"
                    >
                      <Edit size={16} style={{ marginRight: '8px' }} /> 
                      {isEditing ? 'Cancelar' : 'Editar'}
                    </button>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                    <span className="badge badge-purple">{user.role}</span>
                    {user.badges?.map((badge, i) => (
                      <span key={i} className={`badge ${badge === 'owner' ? 'badge-gold' : ''}`}>
                        {badge}
                      </span>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '24px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    <span><MapPin size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> {user.profile?.location || 'Sin ubicación'}</span>
                    <span><Calendar size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> {new Date(user.createdAt).getFullYear()}</span>
                    <span><Link size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> urbanvip.com/{user.username}</span>
                  </div>
                </div>
              </div>

              {isEditing ? (
                <form onSubmit={handleSave}>
                  <div className="form-group">
                    <label className="form-label">Nombre Completo</label>
                    <input type="text" name="fullname" className="form-input" defaultValue={user.fullName} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Biografía</label>
                    <textarea name="bio" className="form-input" rows={3} defaultValue={user.profile?.bio} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Ubicación</label>
                    <input type="text" name="location" className="form-input" defaultValue={user.profile?.location} />
                  </div>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button type="submit" className="btn btn-primary">Guardar Cambios</button>
                    <button type="button" onClick={() => setIsEditing(false)} className="btn btn-secondary">Cancelar</button>
                  </div>
                </form>
              ) : (
                <div>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '24px' }}>
                    {user.profile?.bio || 'Sin biografía'}
                  </p>
                </div>
              )}

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', paddingTop: '24px', borderTop: '1px solid var(--glass-border)' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--purple-glow)' }}>{user.stats?.eventsAttended || 0}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Eventos</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--purple-glow)' }}>{user.stats?.ticketsBought || 0}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Entradas</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--purple-glow)' }}>{user.followers?.length || 0}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Seguidores</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--purple-glow)' }}>{user.following?.length || 0}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Siguiendo</div>
                </div>
              </div>
            </div>

            {/* Sidebar Info */}
            <div>
              <div className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
                <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Tu Progreso</h3>
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Ranking</span>
                    <span style={{ fontWeight: 600 }}>#{user.ranking}</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${Math.min((user.ranking || 0) / 100 * 100, 100)}%`, height: '100%', background: 'linear-gradient(90deg, var(--purple-primary), var(--gold-primary))', borderRadius: '4px' }}></div>
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Reputación</span>
                    <span style={{ fontWeight: 600 }}>{user.reputation}/1000</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${(user.reputation || 0) / 10}%`, height: '100%', background: 'linear-gradient(90deg, var(--success), var(--purple-primary))', borderRadius: '4px' }}></div>
                  </div>
                </div>
              </div>

              <div className="glass-card" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Badges</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {user.badges?.map((badge, i) => (
                    <span key={i} className={`badge ${badge === 'owner' ? 'badge-gold' : badge === 'verified' ? 'badge-purple' : ''}`}>
                      {badge}
                    </span>
                  )) || <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Sin badges aún</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
