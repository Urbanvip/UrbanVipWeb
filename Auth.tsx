import { useState, useEffect } from 'react';
import { AuthService } from '@/services/auth';
import { Utils, Toast, Loading } from '@/services/helpers';
import { User, Mail, Phone, CreditCard, Calendar, Lock, Camera } from 'lucide-react';

export function Auth() {
  const [currentTab, setCurrentTab] = useState<'login' | 'register'>('login');
  const [isLoading, setIsLoading] = useState(false);

  // Check if already logged in
  useEffect(() => {
    if (AuthService.init()) {
      window.location.hash = '#/dashboard';
    }
    
    // Check URL params for tab
    const params = new URLSearchParams(window.location.hash.split('?')[1]);
    const tab = params.get('tab');
    if (tab === 'register' || tab === 'login') {
      setCurrentTab(tab);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    Loading.show();
    
    try {
      const formData = new FormData(e.currentTarget);
      const email = formData.get('email') as string;
      const password = formData.get('password') as string;
      
      await AuthService.login(email, password);
      Toast.success('¡Bienvenido de vuelta!');
      window.location.hash = '#/dashboard';
    } catch (error: any) {
      Toast.error(error.message);
    } finally {
      setIsLoading(false);
      Loading.hide();
    }
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    Loading.show();
    
    try {
      const formData = new FormData(e.currentTarget);
      
      const userData = {
        fullName: formData.get('fullname') as string,
        username: formData.get('username') as string,
        email: formData.get('email') as string,
        age: parseInt(formData.get('age') as string),
        phone: formData.get('phone') as string,
        cedula: formData.get('cedula') as string,
        password: formData.get('password') as string
      };
      
      // Validations
      if (!Utils.isValidEmail(userData.email)) {
        throw new Error('Email inválido');
      }
      if (!Utils.isValidPhone(userData.phone)) {
        throw new Error('Teléfono inválido. Formato: 04121234567');
      }
      if (!Utils.isValidCedula(userData.cedula)) {
        throw new Error('Cédula inválida. Formato: V12345678');
      }
      if (userData.age < 18) {
        throw new Error('Debes ser mayor de 18 años');
      }
      
      await AuthService.register(userData);
      Toast.success('¡Cuenta creada exitosamente!');
      window.location.hash = '#/dashboard';
    } catch (error: any) {
      Toast.error(error.message);
    } finally {
      setIsLoading(false);
      Loading.hide();
    }
  };

  const fillDemo = (email: string, password: string) => {
    const emailInput = document.getElementById('login-email') as HTMLInputElement;
    const passwordInput = document.getElementById('login-password') as HTMLInputElement;
    if (emailInput) emailInput.value = email;
    if (passwordInput) passwordInput.value = password;
    setCurrentTab('login');
  };

  return (
    <div className="page" style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      padding: '40px' 
    }}>
      <div className="bg-gradient"></div>
      <div className="bg-mesh"></div>
      
      <div className="glass-card" style={{ 
        width: '100%', 
        maxWidth: '480px', 
        padding: '40px', 
        position: 'relative', 
        zIndex: 1 
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div className="logo" style={{ fontSize: '2rem', marginBottom: '8px' }}>UrbanVIP</div>
          <p style={{ color: 'var(--text-secondary)' }}>
            {currentTab === 'login' ? 'Inicia sesión en tu cuenta' : 'Crea tu cuenta exclusiva'}
          </p>
        </div>
        
        {/* Tabs */}
        <div style={{ 
          display: 'flex', 
          gap: '8px', 
          marginBottom: '32px', 
          padding: '4px', 
          background: 'rgba(255,255,255,0.05)', 
          borderRadius: '12px' 
        }}>
          <button 
            onClick={() => setCurrentTab('login')} 
            className={`btn ${currentTab === 'login' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
          >
            Iniciar Sesión
          </button>
          <button 
            onClick={() => setCurrentTab('register')} 
            className={`btn ${currentTab === 'register' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
          >
            Registrarse
          </button>
        </div>
        
        {currentTab === 'login' ? (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">
                <Mail size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Email
              </label>
              <input 
                type="email" 
                id="login-email"
                name="email"
                className="form-input" 
                placeholder="tu@email.com" 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                <Lock size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Contraseña
              </label>
              <input 
                type="password" 
                id="login-password"
                name="password"
                className="form-input" 
                placeholder="••••••••" 
                required 
              />
            </div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: '24px' 
            }}>
              <label style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                cursor: 'pointer', 
                fontSize: '0.9rem', 
                color: 'var(--text-secondary)' 
              }}>
                <input type="checkbox" style={{ accentColor: 'var(--purple-primary)' }} /> Recordarme
              </label>
              <a href="#" style={{ fontSize: '0.9rem', color: 'var(--purple-glow)', textDecoration: 'none' }}>
                ¿Olvidaste tu contraseña?
              </a>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={isLoading}>
              {isLoading ? 'Cargando...' : 'Iniciar Sesión →'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label className="form-label">
                <User size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Nombre Completo *
              </label>
              <input type="text" name="fullname" className="form-input" placeholder="Juan Pérez" required />
            </div>
            <div className="form-group">
              <label className="form-label">
                <User size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Username *
              </label>
              <input type="text" name="username" className="form-input" placeholder="@juanperez" required />
            </div>
            <div className="form-group">
              <label className="form-label">
                <Mail size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Email *
              </label>
              <input type="email" name="email" className="form-input" placeholder="tu@email.com" required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">
                  <Calendar size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                  Edad *
                </label>
                <input type="number" name="age" className="form-input" placeholder="25" min="18" required />
              </div>
              <div className="form-group">
                <label className="form-label">
                  <Phone size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                  Teléfono *
                </label>
                <input type="tel" name="phone" className="form-input" placeholder="04121234567" required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">
                <CreditCard size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Cédula *
              </label>
              <input type="text" name="cedula" className="form-input" placeholder="V12345678" required />
            </div>
            <div className="form-group">
              <label className="form-label">
                <Lock size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Contraseña *
              </label>
              <input 
                type="password" 
                name="password" 
                className="form-input" 
                placeholder="Mínimo 8 caracteres" 
                minLength={8} 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                <Camera size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Selfie de Verificación *
              </label>
              <div 
                style={{ 
                  border: '2px dashed var(--glass-border)', 
                  borderRadius: '12px', 
                  padding: '24px', 
                  textAlign: 'center', 
                  cursor: 'pointer', 
                  transition: 'all 0.3s' 
                }}
                onClick={() => document.getElementById('reg-selfie')?.click()}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--purple-primary)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--glass-border)'}
              >
                <Camera size={40} style={{ margin: '0 auto 12px', color: 'var(--purple-glow)' }} />
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Haz clic para subir selfie</p>
                <input type="file" id="reg-selfie" name="selfie" accept="image/*" capture="user" style={{ display: 'none' }} required />
              </div>
            </div>
            <div className="form-group">
              <label style={{ 
                display: 'flex', 
                alignItems: 'flex-start', 
                gap: '12px', 
                cursor: 'pointer', 
                fontSize: '0.9rem', 
                color: 'var(--text-secondary)' 
              }}>
                <input type="checkbox" name="terms" required style={{ marginTop: '4px', accentColor: 'var(--purple-primary)' }} />
                <span>
                  Acepto los <a href="#" style={{ color: 'var(--purple-glow)' }}>Términos de Servicio</a> y la{' '}
                  <a href="#" style={{ color: 'var(--purple-glow)' }}>Política de Privacidad</a>
                </span>
              </label>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={isLoading}>
              {isLoading ? 'Creando cuenta...' : 'Crear Cuenta →'}
            </button>
          </form>
        )}
        
        {/* Demo Accounts */}
        <div style={{ 
          marginTop: '32px', 
          paddingTop: '24px', 
          borderTop: '1px solid var(--glass-border)' 
        }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '12px' }}>
            Cuentas de demo:
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
            <button onClick={() => fillDemo('admin@urbanvip.com', 'admin123')} className="badge badge-gold" style={{ cursor: 'pointer' }}>
              Admin
            </button>
            <button onClick={() => fillDemo('dev@urbanvip.com', 'dev123')} className="badge badge-purple" style={{ cursor: 'pointer' }}>
              Developer
            </button>
            <button onClick={() => fillDemo('user@demo.com', 'user123')} className="badge" style={{ cursor: 'pointer', background: 'rgba(255,255,255,0.1)', color: 'var(--text-secondary)' }}>
              Usuario
            </button>
            <button onClick={() => fillDemo('organizer@demo.com', 'org123')} className="badge badge-purple" style={{ cursor: 'pointer' }}>
              Organizador
            </button>
            <button onClick={() => fillDemo('provider@demo.com', 'prov123')} className="badge" style={{ cursor: 'pointer', background: 'rgba(16, 185, 129, 0.2)', color: 'var(--success)' }}>
              Proveedor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
