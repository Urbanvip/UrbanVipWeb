import { useState, useEffect, useRef } from 'react';
import { AuthService } from '@/services/auth';
import { TicketsService } from '@/services/tickets';
import { Toast, Utils } from '@/services/helpers';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Camera, CheckCircle, XCircle, ScanLine } from 'lucide-react';

export function QRScanner() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{
    valid: boolean;
    ticket?: any;
    event?: any;
    canCheckIn: boolean;
  } | null>(null);
  const [qrInput, setQrInput] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!AuthService.init()) {
      window.location.hash = '#/auth';
      return;
    }
    if (!AuthService.hasPermission('scan_qr')) {
      Toast.error('No tienes permiso para escanear QR');
      window.location.hash = '#/dashboard';
    }
  }, []);

  const startCamera = async () => {
    try {
      setScanning(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      // Simulate QR detection after 3 seconds
      setTimeout(() => {
        stopCamera();
        // For demo, we'll use the input method
        setScanning(false);
      }, 3000);
    } catch (error) {
      Toast.error('No se pudo acceder a la cámara');
      setScanning(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setScanning(false);
  };

  const validateQR = async () => {
    if (!qrInput.trim()) {
      Toast.error('Ingresa el código QR');
      return;
    }

    try {
      const result = await TicketsService.validateTicket(qrInput);
      setScanResult(result);
      
      if (result.valid && result.canCheckIn) {
        // Auto check-in
        await TicketsService.checkInTicket(result.ticket!.id);
        Toast.success('Entrada validada y registrada');
      }
    } catch (error: any) {
      Toast.error(error.message);
      setScanResult({ valid: false, canCheckIn: false });
    }
  };

  const resetScan = () => {
    setScanResult(null);
    setQrInput('');
  };

  return (
    <div className="app-container">
      <Sidebar collapsed={sidebarCollapsed} currentRoute="#/qr-scanner" />
      <div className={`main-content ${sidebarCollapsed ? 'expanded' : ''}`}>
        <Navbar title="Escanear QR" onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        
        <div className="page">
          <div style={{ maxWidth: '500px', margin: '0 auto' }}>
            <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
              <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", marginBottom: '24px' }}>
                <ScanLine size={32} style={{ marginRight: '12px', verticalAlign: 'middle', color: 'var(--purple-glow)' }} />
                Validador de Entradas
              </h2>
              
              {!scanResult ? (
                <div>
                  {/* Camera Preview */}
                  <div 
                    style={{ 
                      width: '100%', 
                      aspectRatio: '1', 
                      background: 'rgba(139, 92, 246, 0.1)', 
                      border: '2px dashed var(--purple-primary)', 
                      borderRadius: '20px', 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      marginBottom: '24px', 
                      position: 'relative', 
                      overflow: 'hidden' 
                    }}
                  >
                    {scanning ? (
                      <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                    ) : (
                      <>
                        <Camera size={64} style={{ color: 'var(--purple-glow)', marginBottom: '16px' }} />
                        <p style={{ color: 'var(--text-secondary)' }}>Cámara no activa</p>
                      </>
                    )}
                    
                    {/* Scan line animation */}
                    {scanning && (
                      <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '4px',
                        background: 'linear-gradient(90deg, transparent, var(--purple-primary), transparent)',
                        animation: 'scan 2s linear infinite'
                      }} />
                    )}
                  </div>

                  {/* Manual Input */}
                  <div style={{ marginBottom: '16px' }}>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '12px' }}>
                      O ingresa el código manualmente:
                    </p>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Pega el código QR aquí"
                      value={qrInput}
                      onChange={e => setQrInput(e.target.value)}
                      style={{ marginBottom: '12px', textAlign: 'center', fontFamily: 'monospace' }}
                    />
                    <button onClick={validateQR} className="btn btn-primary" style={{ width: '100%' }}>
                      Validar Entrada
                    </button>
                  </div>

                  <button onClick={scanning ? stopCamera : startCamera} className="btn btn-secondary">
                    {scanning ? 'Detener Cámara' : 'Activar Cámara'}
                  </button>
                </div>
              ) : (
                <div>
                  {scanResult.valid ? (
                    <div style={{ padding: '20px' }}>
                      <div style={{ 
                        width: '80px', 
                        height: '80px', 
                        background: 'rgba(16, 185, 129, 0.2)', 
                        borderRadius: '50%', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        margin: '0 auto 24px' 
                      }}>
                        <CheckCircle size={48} color="var(--success)" />
                      </div>
                      <h3 style={{ color: 'var(--success)', marginBottom: '16px' }}>¡Entrada Válida!</h3>
                      
                      {scanResult.ticket && (
                        <div style={{ textAlign: 'left', marginBottom: '24px' }}>
                          <div className="glass-card" style={{ padding: '20px' }}>
                            <div style={{ marginBottom: '12px' }}>
                              <span style={{ color: 'var(--text-muted)' }}>Evento:</span>
                              <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>{scanResult.ticket.eventTitle}</div>
                            </div>
                            <div style={{ marginBottom: '12px' }}>
                              <span style={{ color: 'var(--text-muted)' }}>Fecha:</span>
                              <div>{Utils.formatDate(scanResult.ticket.eventDate)}</div>
                            </div>
                            <div style={{ marginBottom: '12px' }}>
                              <span style={{ color: 'var(--text-muted)' }}>Precio:</span>
                              <div style={{ color: 'var(--gold-primary)', fontWeight: 600 }}>
                                ${scanResult.ticket.price} {scanResult.ticket.currency}
                              </div>
                            </div>
                            <div>
                              <span style={{ color: 'var(--text-muted)' }}>Estado:</span>
                              <div style={{ color: 'var(--success)', fontWeight: 600 }}>
                                {scanResult.ticket.checkedIn ? 'Ya registrado' : 'Registrado exitosamente'}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ padding: '20px' }}>
                      <div style={{ 
                        width: '80px', 
                        height: '80px', 
                        background: 'rgba(239, 68, 68, 0.2)', 
                        borderRadius: '50%', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        margin: '0 auto 24px' 
                      }}>
                        <XCircle size={48} color="var(--danger)" />
                      </div>
                      <h3 style={{ color: 'var(--danger)', marginBottom: '16px' }}>Entrada Inválida</h3>
                      <p style={{ color: 'var(--text-secondary)' }}>
                        El código QR no es válido o ha expirado.
                      </p>
                    </div>
                  )}
                  
                  <button onClick={resetScan} className="btn btn-primary">
                    Escanear Otra Entrada
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
