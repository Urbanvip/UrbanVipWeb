import { useState, useEffect } from 'react';
import { AuthService } from '@/services/auth';
import { Toast } from '@/services/helpers';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Bell, Lock, Moon, Globe, Shield, Smartphone } from 'lucide-react';

export function Settings() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'notifications' | 'security' | 'privacy'>('general');

  useEffect(() => {
    if (!AuthService.init()) {
      window.location.hash = '#/auth';
    }
  }, []);

  const handleSave = () => {
    Toast.success('Configuración guardada');
  };

  return (
    <div className="app-container">
      <Sidebar collapsed={sidebarCollapsed} currentRoute="#/settings" />
      <div className={`main-content ${sidebarCollapsed ? 'expanded' : ''}`}>
        <Navbar title="Configuración" onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        
        <div className="page">
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.8rem', marginBottom: '24px' }}>
            Configuración
          </h1>

          <div className="grid grid-2" style={{ alignItems: 'start' }}>
            {/* Sidebar Tabs */}
            <div className="glass-card" style={{ padding: '8px' }}>
              {[
                { id: 'general', label: 'General', icon: <Globe size={18} /> },
                { id: 'notifications', label: 'Notificaciones', icon: <Bell size={18} /> },
                { id: 'security', label: 'Seguridad', icon: <Lock size={18} /> },
                { id: 'privacy', label: 'Privacidad', icon: <Shield size={18} /> }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ 
                    width: '100%', 
                    justifyContent: 'flex-start', 
                    marginBottom: '4px',
                    background: activeTab === tab.id ? undefined : 'transparent',
                    border: activeTab === tab.id ? undefined : 'none'
                  }}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="glass-card" style={{ padding: '24px' }}>
              {activeTab === 'general' && (
                <div>
                  <h3 style={{ marginBottom: '20px' }}>Configuración General</h3>
                  
                  <div className="form-group">
                    <label className="form-label">Idioma</label>
                    <select className="form-input">
                      <option value="es">Español</option>
                      <option value="en">English</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Zona Horaria</label>
                    <select className="form-input">
                      <option value="America/Caracas">Caracas (GMT-4)</option>
                      <option value="America/New_York">New York (GMT-5)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                      <Moon size={20} />
                      <span>Modo Oscuro</span>
                      <input type="checkbox" checked style={{ marginLeft: 'auto', accentColor: 'var(--purple-primary)' }} />
                    </label>
                  </div>

                  <button onClick={handleSave} className="btn btn-primary">Guardar Cambios</button>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div>
                  <h3 style={{ marginBottom: '20px' }}>Notificaciones</h3>
                  
                  {[
                    { label: 'Nuevos eventos', desc: 'Recibe notificaciones cuando haya nuevos eventos' },
                    { label: 'Recordatorios', desc: 'Recordatorios de eventos próximos' },
                    { label: 'Mensajes', desc: 'Notificaciones de nuevos mensajes' },
                    { label: 'Promociones', desc: 'Ofertas especiales y promociones' }
                  ].map((item, i) => (
                    <div key={i} className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Bell size={20} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500 }}>{item.label}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{item.desc}</div>
                      </div>
                      <input type="checkbox" defaultChecked={i < 3} style={{ accentColor: 'var(--purple-primary)' }} />
                    </div>
                  ))}

                  <button onClick={handleSave} className="btn btn-primary">Guardar Cambios</button>
                </div>
              )}

              {activeTab === 'security' && (
                <div>
                  <h3 style={{ marginBottom: '20px' }}>Seguridad</h3>
                  
                  <div className="form-group">
                    <label className="form-label">Contraseña Actual</label>
                    <input type="password" className="form-input" placeholder="••••••••" />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Nueva Contraseña</label>
                    <input type="password" className="form-input" placeholder="••••••••" />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Confirmar Contraseña</label>
                    <input type="password" className="form-input" placeholder="••••••••" />
                  </div>

                  <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Smartphone size={20} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500 }}>Autenticación de Dos Factores</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Añade una capa extra de seguridad</div>
                    </div>
                    <button className="btn btn-sm btn-secondary">Configurar</button>
                  </div>

                  <button onClick={handleSave} className="btn btn-primary">Actualizar Contraseña</button>
                </div>
              )}

              {activeTab === 'privacy' && (
                <div>
                  <h3 style={{ marginBottom: '20px' }}>Privacidad</h3>
                  
                  {[
                    { label: 'Perfil Público', desc: 'Permite que otros usuarios vean tu perfil' },
                    { label: 'Mostrar Actividad', desc: 'Muestra tu actividad reciente' },
                    { label: 'Permitir Mensajes', desc: 'Recibir mensajes de otros usuarios' },
                    { label: 'Mostrar Ubicación', desc: 'Mostrar tu ubicación en el perfil' }
                  ].map((item, i) => (
                    <div key={i} className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Shield size={20} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500 }}>{item.label}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{item.desc}</div>
                      </div>
                      <input type="checkbox" defaultChecked={i < 2} style={{ accentColor: 'var(--purple-primary)' }} />
                    </div>
                  ))}

                  <button onClick={handleSave} className="btn btn-primary">Guardar Cambios</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
