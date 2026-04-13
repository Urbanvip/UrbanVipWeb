import { useEffect, useState } from 'react';
import { AuthService } from '@/services/auth';
import { Loading } from '@/services/helpers';
import { Landing } from '@/pages/Landing';
import { Auth } from '@/pages/Auth';
import { Dashboard } from '@/pages/Dashboard';
import { Events } from '@/pages/Events';
import { Tickets } from '@/pages/Tickets';
import { Chat } from '@/pages/Chat';
import { QRScanner } from '@/pages/QRScanner';
import { Admin } from '@/pages/Admin';
import { Profile } from '@/pages/Profile';
import { Settings } from '@/pages/Settings';
import { MyEvents } from '@/pages/MyEvents';

function App() {
  const [currentRoute, setCurrentRoute] = useState(window.location.hash);

  useEffect(() => {
    // Initialize loading overlay
    Loading.init();
    
    // Handle hash changes
    const handleHashChange = () => {
      setCurrentRoute(window.location.hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    
    // Check auth on mount
    AuthService.init();

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const renderRoute = () => {
    const route = currentRoute.split('?')[0];

    switch (route) {
      case '':
      case '#/':
        return <Landing />;
      case '#/auth':
        return <Auth />;
      case '#/dashboard':
        return <Dashboard />;
      case '#/events':
        return <Events />;
      case '#/tickets':
        return <Tickets />;
      case '#/chat':
        return <Chat />;
      case '#/qr-scanner':
        return <QRScanner />;
      case '#/admin':
        return <Admin />;
      case '#/profile':
        return <Profile />;
      case '#/settings':
        return <Settings />;
      case '#/my-events':
        return <MyEvents />;
      default:
        return <Landing />;
    }
  };

  return (
    <div className="app">
      {renderRoute()}
    </div>
  );
}

export default App;
