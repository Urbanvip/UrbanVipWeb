import { useState, useEffect } from 'react';
import { AuthService } from '@/services/auth';
import { TicketsService } from '@/services/tickets';
import { Toast, Loading, Utils } from '@/services/helpers';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Modal } from '@/components/Modal';
import { Ticket, RefreshCw, ArrowLeftRight, RotateCcw, Check, Clock } from 'lucide-react';

export function Tickets() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [tickets, setTickets] = useState(TicketsService.getUserTickets());
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [transferUserId, setTransferUserId] = useState('');
  const [refundReason, setRefundReason] = useState('');

  useEffect(() => {
    if (!AuthService.init()) {
      window.location.hash = '#/auth';
    }
  }, []);

  const refreshTickets = () => {
    setTickets(TicketsService.getUserTickets());
  };

  const regenerateQR = (ticketId: string) => {
    try {
      const qrData = TicketsService.regenerateQR(ticketId);
      Toast.success('QR actualizado');
      refreshTickets();
    } catch (error: any) {
      Toast.error(error.message);
    }
  };

  const openTransferModal = (ticketId: string) => {
    setSelectedTicket(ticketId);
    setShowTransferModal(true);
  };

  const transferTicket = async () => {
    if (!selectedTicket || !transferUserId) return;

    Loading.show();
    try {
      await TicketsService.transferTicket(selectedTicket, transferUserId);
      Toast.success('Entrada transferida exitosamente');
      setShowTransferModal(false);
      setTransferUserId('');
      setSelectedTicket(null);
      refreshTickets();
    } catch (error: any) {
      Toast.error(error.message);
    } finally {
      Loading.hide();
    }
  };

  const openRefundModal = (ticketId: string) => {
    setSelectedTicket(ticketId);
    setShowRefundModal(true);
  };

  const requestRefund = async () => {
    if (!selectedTicket || !refundReason.trim()) {
      Toast.error('Por favor ingresa un motivo para el reembolso');
      return;
    }

    Loading.show();
    try {
      await TicketsService.requestRefund(selectedTicket, refundReason);
      Toast.success('Solicitud de reembolso enviada');
      setShowRefundModal(false);
      setRefundReason('');
      setSelectedTicket(null);
      refreshTickets();
    } catch (error: any) {
      Toast.error(error.message);
    } finally {
      Loading.hide();
    }
  };

  const stats = {
    total: tickets.length,
    active: tickets.filter(t => t.status === 'active' && !t.checkedIn).length,
    used: tickets.filter(t => t.checkedIn).length,
    transferred: tickets.filter(t => t.transferHistory?.length > 0).length
  };

  return (
    <div className="app-container">
      <Sidebar collapsed={sidebarCollapsed} currentRoute="#/tickets" />
      <div className={`main-content ${sidebarCollapsed ? 'expanded' : ''}`}>
        <Navbar title="Mis Entradas" onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        
        <div className="page">
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '32px' 
          }}>
            <div>
              <h1 style={{ 
                fontFamily: "'Space Grotesk', sans-serif", 
                fontSize: '1.8rem', 
                marginBottom: '8px' 
              }}>
                Mis Entradas
              </h1>
              <p style={{ color: 'var(--text-secondary)' }}>
                Gestiona tus entradas y accesos a eventos
              </p>
            </div>
            <a href="#/events" className="btn btn-primary">Explorar Eventos</a>
          </div>
          
          {/* Stats */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: '32px' }}>
            {[
              { label: 'Total', value: stats.total, icon: <Ticket size={24} /> },
              { label: 'Activas', value: stats.active, icon: <Check size={24} /> },
              { label: 'Usadas', value: stats.used, icon: <Check size={24} /> },
              { label: 'Transferidas', value: stats.transferred, icon: <ArrowLeftRight size={24} /> }
            ].map((stat, i) => (
              <div className="stat-card" key={i}>
                <div className="stat-icon">{stat.icon}</div>
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
          
          {/* Tickets List */}
          <div className="grid grid-2">
            {tickets.length > 0 ? tickets.map(ticket => (
              <div 
                key={ticket.id}
                className="glass-card" 
                style={{ 
                  padding: '24px', 
                  position: 'relative', 
                  overflow: 'hidden' 
                }}
              >
                {ticket.checkedIn && (
                  <div style={{ 
                    position: 'absolute', 
                    top: '20px', 
                    right: '20px', 
                    padding: '8px 16px', 
                    background: 'rgba(16, 185, 129, 0.2)', 
                    border: '1px solid var(--success)', 
                    borderRadius: '20px', 
                    color: 'var(--success)', 
                    fontSize: '0.85rem', 
                    fontWeight: 600, 
                    transform: 'rotate(12deg)' 
                  }}>
                    USADO
                  </div>
                )}
                {ticket.status === 'refunded' && (
                  <div style={{ 
                    position: 'absolute', 
                    top: '20px', 
                    right: '20px', 
                    padding: '8px 16px', 
                    background: 'rgba(239, 68, 68, 0.2)', 
                    border: '1px solid var(--danger)', 
                    borderRadius: '20px', 
                    color: 'var(--danger)', 
                    fontSize: '0.85rem', 
                    fontWeight: 600, 
                    transform: 'rotate(12deg)' 
                  }}>
                    REEMBOLSADO
                  </div>
                )}
                {ticket.refundRequest?.status === 'pending' && (
                  <div style={{ 
                    position: 'absolute', 
                    top: '20px', 
                    right: '20px', 
                    padding: '8px 16px', 
                    background: 'rgba(245, 158, 11, 0.2)', 
                    border: '1px solid var(--warning)', 
                    borderRadius: '20px', 
                    color: 'var(--warning)', 
                    fontSize: '0.85rem', 
                    fontWeight: 600, 
                    transform: 'rotate(12deg)' 
                  }}>
                    REEMBOLSO PENDIENTE
                  </div>
                )}
                
                <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                  <div style={{ 
                    width: '80px', 
                    height: '80px', 
                    background: 'linear-gradient(135deg, var(--purple-primary), var(--gold-primary))', 
                    borderRadius: '16px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontSize: '2rem' 
                  }}>
                    <Ticket size={40} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ 
                      fontFamily: "'Space Grotesk', sans-serif", 
                      fontSize: '1.3rem', 
                      marginBottom: '8px' 
                    }}>
                      {ticket.eventTitle}
                    </h3>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '4px' }}>
                      <Clock size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                      {Utils.formatDate(ticket.eventDate)}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '8px' }}>
                      📍 {ticket.eventLocation}
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--gold-primary)', fontSize: '1.1rem' }}>
                      ${ticket.price}
                    </div>
                  </div>
                </div>
                
                {/* QR Code */}
                {!ticket.checkedIn && ticket.status === 'active' && !ticket.refundRequest && (
                  <div style={{ 
                    background: 'white', 
                    padding: '20px', 
                    borderRadius: '12px', 
                    marginBottom: '20px', 
                    textAlign: 'center' 
                  }}>
                    <div 
                      id={`qr-${ticket.id}`}
                      style={{ 
                        width: '200px', 
                        height: '200px', 
                        margin: '0 auto', 
                        background: '#f0f0f0', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        fontFamily: 'monospace', 
                        fontSize: '0.7rem', 
                        wordBreak: 'break-all', 
                        color: '#333', 
                        padding: '10px' 
                      }}
                    >
                      {ticket.qrData}
                    </div>
                    <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '12px' }}>
                      Escanea este código en la entrada
                    </p>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '12px' }}>
                      <button 
                        onClick={() => regenerateQR(ticket.id)} 
                        className="btn btn-sm btn-secondary"
                      >
                        <RefreshCw size={14} style={{ marginRight: '4px' }} /> Actualizar QR
                      </button>
                      <button 
                        onClick={() => openTransferModal(ticket.id)} 
                        className="btn btn-sm btn-secondary"
                      >
                        <ArrowLeftRight size={14} style={{ marginRight: '4px' }} /> Transferir
                      </button>
                    </div>
                    <button 
                      onClick={() => openRefundModal(ticket.id)} 
                      className="btn btn-sm btn-danger"
                      style={{ marginTop: '8px', width: '100%' }}
                    >
                      <RotateCcw size={14} style={{ marginRight: '4px' }} /> Solicitar Reembolso
                    </button>
                  </div>
                )}
                
                {/* Transfer History */}
                {ticket.transferHistory?.length > 0 && (
                  <div style={{ 
                    padding: '16px', 
                    background: 'rgba(255,255,255,0.03)', 
                    borderRadius: '12px', 
                    marginBottom: '16px' 
                  }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                      Historial de transferencias:
                    </div>
                    {ticket.transferHistory.map((transfer, i) => (
                      <div key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        Transferido el {Utils.formatDate(transfer.date)}
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Refund Request Info */}
                {ticket.refundRequest && (
                  <div style={{ 
                    padding: '16px', 
                    background: 'rgba(255,255,255,0.03)', 
                    borderRadius: '12px', 
                    marginBottom: '16px' 
                  }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                      Solicitud de reembolso:
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Estado: <span className={`refund-status refund-status-${ticket.refundRequest.status}`}>
                        {ticket.refundRequest.status === 'pending' ? 'Pendiente' : 
                         ticket.refundRequest.status === 'approved' ? 'Aprobado' : 'Rechazado'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Motivo: {ticket.refundRequest.reason}
                    </div>
                  </div>
                )}
                
                <div style={{ 
                  display: 'flex', 
                  gap: '12px', 
                  paddingTop: '16px', 
                  borderTop: '1px solid var(--glass-border)' 
                }}>
                  <div style={{ 
                    flex: 1, 
                    padding: '12px', 
                    background: 'rgba(255,255,255,0.03)', 
                    borderRadius: '8px', 
                    textAlign: 'center' 
                  }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Estado</div>
                    <div style={{ 
                      fontWeight: 600, 
                      color: ticket.checkedIn ? 'var(--success)' : 
                             ticket.status === 'refunded' ? 'var(--danger)' : 
                             'var(--purple-glow)' 
                    }}>
                      {ticket.checkedIn ? 'Usado' : 
                       ticket.status === 'refunded' ? 'Reembolsado' : 
                       ticket.refundRequest?.status === 'pending' ? 'Reembolso Pendiente' :
                       'Activo'}
                    </div>
                  </div>
                  <div style={{ 
                    flex: 1, 
                    padding: '12px', 
                    background: 'rgba(255,255,255,0.03)', 
                    borderRadius: '8px', 
                    textAlign: 'center' 
                  }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Compra</div>
                    <div style={{ fontWeight: 600 }}>{Utils.formatDate(ticket.purchaseDate)}</div>
                  </div>
                  <div style={{ 
                    flex: 1, 
                    padding: '12px', 
                    background: 'rgba(255,255,255,0.03)', 
                    borderRadius: '8px', 
                    textAlign: 'center' 
                  }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Ref</div>
                    <div style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '0.8rem' }}>
                      {ticket.id.slice(-6).toUpperCase()}
                    </div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="glass-card" style={{ gridColumn: '1 / -1', padding: '60px', textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🎫</div>
                <h3 style={{ marginBottom: '8px' }}>No tienes entradas aún</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                  Explora eventos y compra tu primera entrada
                </p>
                <a href="#/events" className="btn btn-primary">Ver Eventos</a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Transfer Modal */}
      <Modal
        isOpen={showTransferModal}
        onClose={() => {
          setShowTransferModal(false);
          setTransferUserId('');
          setSelectedTicket(null);
        }}
        title="Transferir Entrada"
        footer={
          <>
            <button 
              className="btn btn-secondary" 
              onClick={() => {
                setShowTransferModal(false);
                setTransferUserId('');
                setSelectedTicket(null);
              }}
            >
              Cancelar
            </button>
            <button className="btn btn-primary" onClick={transferTicket}>
              Transferir
            </button>
          </>
        }
      >
        <div>
          <p style={{ marginBottom: '16px' }}>
            Ingresa el ID del usuario al que deseas transferir esta entrada:
          </p>
          <input
            type="text"
            className="form-input"
            placeholder="ID de usuario"
            value={transferUserId}
            onChange={e => setTransferUserId(e.target.value)}
          />
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            Nota: Una vez transferida, no podrás recuperar esta entrada.
          </p>
        </div>
      </Modal>

      {/* Refund Modal */}
      <Modal
        isOpen={showRefundModal}
        onClose={() => {
          setShowRefundModal(false);
          setRefundReason('');
          setSelectedTicket(null);
        }}
        title="Solicitar Reembolso"
        footer={
          <>
            <button 
              className="btn btn-secondary" 
              onClick={() => {
                setShowRefundModal(false);
                setRefundReason('');
                setSelectedTicket(null);
              }}
            >
              Cancelar
            </button>
            <button className="btn btn-primary" onClick={requestRefund}>
              Enviar Solicitud
            </button>
          </>
        }
      >
        <div>
          <p style={{ marginBottom: '16px' }}>
            Por favor, indica el motivo de tu solicitud de reembolso:
          </p>
          <textarea
            className="form-input"
            placeholder="Motivo del reembolso..."
            rows={4}
            value={refundReason}
            onChange={e => setRefundReason(e.target.value)}
            style={{ resize: 'none' }}
          />
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            Tu solicitud será revisada por el organizador. Recibirás una notificación cuando sea procesada.
          </p>
        </div>
      </Modal>
    </div>
  );
}
