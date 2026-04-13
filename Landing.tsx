import { useEffect } from 'react';
import { AuthService } from '@/services/auth';
import { ArrowRight, Sparkles, Lock, Smartphone, Gem, Zap, Shield, MessageSquare } from 'lucide-react';

export function Landing() {
  useEffect(() => {
    // Check if already logged in
    if (AuthService.init()) {
      window.location.hash = '#/dashboard';
    }
  }, []);

  const scrollToFeatures = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  const features = [
    { icon: <Lock size={32} />, title: 'Acceso Ultra Exclusivo', desc: 'Eventos ocultos solo por invitación, ranking o badges especiales.' },
    { icon: <Smartphone size={32} />, title: 'QR Dinámico Seguro', desc: 'Códigos únicos que cambian cada 5 minutos. Validación en tiempo real.' },
    { icon: <Gem size={32} />, title: 'Perfil Tipo Red Social', desc: 'Crea tu identidad digital con fotos, posts, stories y seguidores.' },
    { icon: <Zap size={32} />, title: 'Ventanas de Venta', desc: 'Sistema completo de puntos de venta: barras, taquillas, stands VIP.' },
    { icon: <Shield size={32} />, title: 'Seguridad Avanzada', desc: 'Verificación con selfie, sistema antifraude y blacklist global.' },
    { icon: <MessageSquare size={32} />, title: 'Soporte Integrado', desc: 'Sistema de reembolsos, quejas y reportes directo con admins.' }
  ];

  return (
    <div className="page" style={{ minHeight: '100vh' }}>
      <div className="bg-gradient"></div>
      <div className="bg-mesh"></div>
      
      {/* Navigation */}
      <nav style={{ 
        position: 'fixed', 
        top: 0, 
        width: '100%', 
        padding: '20px 5%', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        zIndex: 100, 
        background: 'rgba(10, 10, 15, 0.8)', 
        backdropFilter: 'blur(20px)', 
        borderBottom: '1px solid var(--glass-border)' 
      }}>
        <div className="logo">UrbanVIP</div>
        <div style={{ display: 'flex', gap: '20px' }}>
          <a href="#/auth" className="btn btn-secondary">Iniciar Sesión</a>
          <a href="#/auth?tab=register" className="btn btn-primary">Registrarse</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        padding: '120px 5% 80px', 
        position: 'relative' 
      }}>
        <div style={{ maxWidth: '650px', zIndex: 2 }}>
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '8px', 
            padding: '8px 16px', 
            background: 'rgba(139, 92, 246, 0.15)', 
            border: '1px solid rgba(139, 92, 246, 0.3)', 
            borderRadius: '50px', 
            fontSize: '0.85rem', 
            color: 'var(--purple-glow)', 
            marginBottom: '24px' 
          }}>
            <Sparkles size={16} /> Acceso Exclusivo
          </div>
          <h1 style={{ 
            fontFamily: "'Space Grotesk', sans-serif", 
            fontSize: 'clamp(3rem, 6vw, 5rem)', 
            fontWeight: 700, 
            lineHeight: 1.1, 
            marginBottom: '24px' 
          }}>
            Descubre <span className="text-gradient">Experiencias</span> Únicas
          </h1>
          <p style={{ 
            fontSize: '1.25rem', 
            color: 'var(--text-secondary)', 
            marginBottom: '40px', 
            maxWidth: '540px' 
          }}>
            La plataforma premium para eventos exclusivos, acceso VIP y conexiones con personas que comparten tu estilo de vida.
          </p>
          <div style={{ display: 'flex', gap: '16px' }}>
            <a href="#/auth?tab=register" className="btn btn-primary btn-lg">
              Unirse Ahora <ArrowRight size={20} />
            </a>
            <button onClick={scrollToFeatures} className="btn btn-secondary btn-lg">
              Ver Características
            </button>
          </div>
        </div>
        
        {/* Phone Mockup */}
        <div style={{ 
          position: 'absolute', 
          right: '5%', 
          top: '50%', 
          transform: 'translateY(-50%)', 
          width: '300px' 
        }} className="float">
          <div style={{ 
            width: '260px', 
            height: '520px', 
            background: 'linear-gradient(145deg, #1a1a2e, #0f0f1a)', 
            borderRadius: '40px', 
            padding: '10px', 
            boxShadow: '0 50px 100px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.1)', 
            margin: '0 auto' 
          }}>
            <div style={{ 
              width: '100%', 
              height: '100%', 
              background: 'linear-gradient(180deg, rgba(139, 92, 246, 0.3), rgba(10, 10, 15, 0.95))', 
              borderRadius: '32px', 
              padding: '20px', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '12px' 
            }}>
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ 
                  width: '60px', 
                  height: '60px', 
                  background: 'linear-gradient(135deg, var(--purple-primary), var(--gold-primary))', 
                  borderRadius: '50%', 
                  margin: '0 auto 12px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '1.5rem' 
                }}>👤</div>
                <div style={{ fontWeight: 600 }}>John Doe</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--purple-glow)' }}>★ VIP Gold</div>
              </div>
              {[1, 2, 3].map((i) => (
                <div key={i} style={{ 
                  background: 'rgba(255,255,255,0.05)', 
                  border: '1px solid rgba(255,255,255,0.1)', 
                  borderRadius: '12px', 
                  padding: '12px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '10px' 
                }}>
                  <div style={{ 
                    width: '40px', 
                    height: '40px', 
                    background: 'linear-gradient(135deg, var(--purple-primary), var(--purple-dark))', 
                    borderRadius: '50%' 
                  }}></div>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Evento Exclusivo</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>15 Abril • 22:00</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{ padding: '100px 5%' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ 
            fontFamily: "'Space Grotesk', sans-serif", 
            fontSize: 'clamp(2rem, 4vw, 3rem)', 
            marginBottom: '16px' 
          }}>
            Experiencia <span style={{ color: 'var(--purple-glow)' }}>Premium</span>
          </h2>
          <p style={{ 
            color: 'var(--text-secondary)', 
            fontSize: '1.1rem', 
            maxWidth: '600px', 
            margin: '0 auto' 
          }}>
            Diseñada para quienes buscan lo extraordinario.
          </p>
        </div>
        
        <div className="grid grid-3" style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {features.map((f, i) => (
            <div 
              key={i} 
              className="glass-card" 
              style={{ 
                padding: '32px', 
                transition: 'all 0.3s',
                cursor: 'default'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-8px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ 
                width: '56px', 
                height: '56px', 
                borderRadius: '16px', 
                background: 'rgba(139, 92, 246, 0.1)', 
                border: '1px solid rgba(139, 92, 246, 0.2)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '1.6rem', 
                marginBottom: '20px',
                color: 'var(--purple-glow)'
              }}>{f.icon}</div>
              <h3 style={{ 
                fontFamily: "'Space Grotesk', sans-serif", 
                fontSize: '1.2rem', 
                marginBottom: '12px' 
              }}>{f.title}</h3>
              <p style={{ 
                color: 'var(--text-secondary)', 
                fontSize: '0.95rem', 
                lineHeight: 1.6 
              }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ 
        padding: '100px 5%', 
        background: 'linear-gradient(180deg, transparent, rgba(139, 92, 246, 0.05), transparent)' 
      }}>
        <div className="glass-card" style={{ 
          maxWidth: '800px', 
          margin: '0 auto', 
          padding: '60px', 
          textAlign: 'center', 
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(251, 191, 36, 0.05))' 
        }}>
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '8px', 
            padding: '12px 24px', 
            background: 'rgba(251, 191, 36, 0.2)', 
            border: '1px solid var(--gold-primary)', 
            borderRadius: '50px', 
            fontSize: '0.9rem', 
            fontWeight: 600, 
            color: 'var(--gold-primary)', 
            marginBottom: '24px' 
          }}>♛ MEMBRESÍA VIP</div>
          <h2 style={{ 
            fontFamily: "'Space Grotesk', sans-serif", 
            fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', 
            marginBottom: '16px' 
          }}>
            Desbloquea el Acceso <span style={{ color: 'var(--gold-primary)' }}>Total</span>
          </h2>
          <p style={{ 
            color: 'var(--text-secondary)', 
            marginBottom: '32px', 
            maxWidth: '500px', 
            marginLeft: 'auto', 
            marginRight: 'auto' 
          }}>
            Únete a la élite de UrbanVIP y accede a eventos imposibles de encontrar.
          </p>
          <a href="#/auth?tab=register" className="btn btn-gold btn-lg">Comenzar Ahora</a>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ 
        padding: '60px 5% 30px', 
        borderTop: '1px solid var(--glass-border)', 
        background: 'rgba(10, 10, 15, 0.8)' 
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto', 
          display: 'grid', 
          gridTemplateColumns: '2fr 1fr 1fr 1fr', 
          gap: '40px', 
          marginBottom: '40px' 
        }}>
          <div>
            <div className="logo" style={{ marginBottom: '16px' }}>UrbanVIP</div>
            <p style={{ 
              color: 'var(--text-secondary)', 
              fontSize: '0.9rem', 
              lineHeight: 1.7 
            }}>
              La plataforma definitiva para experiencias exclusivas y eventos premium.
            </p>
          </div>
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '16px' }}>Plataforma</h4>
            <ul style={{ 
              listStyle: 'none', 
              color: 'var(--text-secondary)', 
              fontSize: '0.9rem', 
              lineHeight: 2 
            }}>
              <li><a href="#/auth" style={{ color: 'inherit', textDecoration: 'none' }}>Características</a></li>
              <li><a href="#/auth" style={{ color: 'inherit', textDecoration: 'none' }}>Eventos</a></li>
              <li><a href="#/auth" style={{ color: 'inherit', textDecoration: 'none' }}>Membresías</a></li>
            </ul>
          </div>
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '16px' }}>Roles</h4>
            <ul style={{ 
              listStyle: 'none', 
              color: 'var(--text-secondary)', 
              fontSize: '0.9rem', 
              lineHeight: 2 
            }}>
              <li>Usuario</li>
              <li>Organizador</li>
              <li>Proveedor</li>
              <li>Staff</li>
            </ul>
          </div>
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '16px' }}>Legal</h4>
            <ul style={{ 
              listStyle: 'none', 
              color: 'var(--text-secondary)', 
              fontSize: '0.9rem', 
              lineHeight: 2 
            }}>
              <li>Términos</li>
              <li>Privacidad</li>
              <li>Seguridad</li>
            </ul>
          </div>
        </div>
        <div style={{ 
          paddingTop: '30px', 
          borderTop: '1px solid var(--glass-border)', 
          textAlign: 'center', 
          color: 'var(--text-muted)', 
          fontSize: '0.85rem' 
        }}>
          © 2026 UrbanVIP. Todos los derechos reservados.
        </div>
      </footer>
    </div>
  );
}
