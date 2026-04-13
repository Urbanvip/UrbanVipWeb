import { useState, useEffect } from 'react';
import { AuthService } from '@/services/auth';
import { EventsService } from '@/services/events';
import { TicketsService } from '@/services/tickets';
import { PaymentsService } from '@/services/payments';
import { Toast, Utils } from '@/services/helpers';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Modal } from '@/components/Modal';
import { Users, Calendar, Ticket, DollarSign, Ban, CheckCircle, Eye } from 'lucide-react';

export function Admin() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'users' | 'events' | 'refunds' | 'logs'>('users');
  const [users, setUsers] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [refunds, setRefunds] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [selectedRefund, setSelectedRefund] = useState<any>(null);
  const [refundNote, setRefundNote] = useState('');

  useEffect(() => {
    if (!AuthService.init()) {
      window.location.hash = '#/auth';
      return;
    }
    if (!AuthService.hasRole(['admin', 'developer'])) {
      Toast.error('No autorizado');
      window.location.hash = '#/dashboard';
      return;
    }
    loadData();
  }, [activeTab]);

  const loadData = () => {
    try {
      if (activeTab === 'users') {
        setUsers(AuthService.getAllUsers());
      } else if (activeTab === 'events') {
        setEvents(EventsService.getEvents({}));
      } else if (activeTab === 'refunds') {
        setRefunds(TicketsService.getAllRefundRequests());
      } else if (activeTab === 'logs') {
        setLogs(AuthService.getActivityLogs({}));
      }
    } catch (error: any) {
      Toast.error(error.message);
    }
  };

  const openUserModal = (user: any) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const changeUserStatus = async (status: 'active' | 'suspended' | 'banned') => {
    if (!selectedUser) return;
    
    try {
      await AuthService.changeUserStatus(selectedUser.id, status, 'Cambio por admin');
      Toast.success(`Usuario ${status === 'active' ? 'activado' : status === 'suspended' ? 'suspendido' : 'baneado'}`);
      setShowUserModal(false);
      loadData();
    } catch (error: any) {
      Toast.error(error.message);
    }
  };

  const openRefundModal = (refund: any) => {
    setSelectedRefund(refund);
    setRefundNote('');
    setShowRefundModal(true);
  };

  const processRefund = async (approve: boolean) => {
    if (!selectedRefund) return;

    try {
      await TicketsService.processRefund(selectedRefund.id, approve, refundNote);
      Toast.success(`Reembolso ${approve ? 'aprobado' : 'rechazado'}`);
      setShowRefundModal(false);
      loadData();
    } catch (error: any) {
      Toast.error(error.message);
    }
  };

  const stats = {
    totalUsers: users.length,
    totalEvents: events.length,
    totalRevenue: PaymentsService.getTotalRevenue(),
    pendingRefunds: refunds.filter(r => r.status === 'pending').length
  };

  return (
    <div className="app-container">
      <Sidebar collapsed={sidebarCollapsed} currentRoute="#/admin" />
      <div className={`main-content ${sidebarCollapsed ? 'expanded' : ''}`}>
        <Navbar title="Panel de Administración" onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        
        <div className="page">
          {/* Stats */}
          <div className="stats-grid" style={{ marginBottom: '32px' }}>
            {[
              { icon: <Users size={24} />, value: stats.totalUsers, label: 'Usuarios' },
              { icon: <Calendar size={24} />, value: stats.totalEvents, label: 'Eventos' },
              { icon: <DollarSign size={24} />, value: `$${stats.totalRevenue.toFixed(2)}`, label: 'Ingresos' },
              { icon: <Ticket size={24} />, value: stats.pendingRefunds, label: 'Reembolsos Pendientes' }
            ].map((stat, i) => (
              <div className="stat-card" key={i}>
                <div className="stat-icon">{stat.icon}</div>
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="glass-card" style={{ padding: '4px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', gap: '4px' }}>
              {[
                { id: 'users', label: 'Usuarios', icon: <Users size={18} /> },
                { id: 'events', label: 'Eventos', icon: <Calendar size={18} /> },
                { id: 'refunds', label: 'Reembolsos', icon: <Ticket size={18} /> },
                { id: 'logs', label: 'Logs', icon: <Eye size={18} /> }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1 }}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="glass-card" style={{ padding: '24px' }}>
            {activeTab === 'users' && (
              <div>
                <h3 style={{ marginBottom: '20px' }}>Gestión de Usuarios</h3>
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Usuario</th>
                        <th>Rol</th>
                        <th>Estado</th>
                        <th>Reputación</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(user => (
                        <tr key={user.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div className="user-avatar" style={{ width: '36px', height: '36px' }}>
                                {Utils.getInitials(user.fullName)}
                              </div>
                              <div>
                                <div style={{ fontWeight: 600 }}>{user.fullName}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.email}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${user.role === 'admin' ? 'badge-gold' : user.role === 'developer' ? 'badge-purple' : ''}`}>
                              {user.role}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${user.status === 'active' ? '' : user.status === 'suspended' ? '' : ''}`}
                              style={{
                                background: user.status === 'active' ? 'rgba(16, 185, 129, 0.2)' :
                                           user.status === 'suspended' ? 'rgba(245, 158, 11, 0.2)' :
                                           'rgba(239, 68, 68, 0.2)',
                                color: user.status === 'active' ? 'var(--success)' :
                                       user.status === 'suspended' ? 'var(--warning)' :
                                       'var(--danger)'
                              }}
                            >
                              {user.status}
                            </span>
                          </td>
                          <td>{user.reputation}</td>
                          <td>
                            <div className="table-actions">
                              <button onClick={() => openUserModal(user)} className="action-btn">
                                <Eye size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'events' && (
              <div>
                <h3 style={{ marginBottom: '20px' }}>Gestión de Eventos</h3>
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Evento</th>
                        <th>Organizador</th>
                        <th>Fecha</th>
                        <th>Ventas</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {events.map(event => (
                        <tr key={event.id}>
                          <td>
                            <div style={{ fontWeight: 600 }}>{event.title}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{event.location}</div>
                          </td>
                          <td>{event.organizerName}</td>
                          <td>{Utils.formatDate(event.date)}</td>
                          <td>{event.sales.total} / {event.capacity}</td>
                          <td>
                            <span className="badge badge-purple">{event.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'refunds' && (
              <div>
                <h3 style={{ marginBottom: '20px' }}>Solicitudes de Reembolso</h3>
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Usuario</th>
                        <th>Evento</th>
                        <th>Monto</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {refunds.map(refund => {
                        const ticket = TicketsService.getTicket(refund.ticketId);
                        const user = AuthService.getUserById(refund.userId);
                        return (
                          <tr key={refund.id}>
                            <td>{refund.id.slice(-8).toUpperCase()}</td>
                            <td>{user?.fullName || refund.userId}</td>
                            <td>{ticket?.eventTitle || 'N/A'}</td>
                            <td>${ticket?.price || 0}</td>
                            <td>
                              <span 
                                className="badge"
                                style={{
                                  background: refund.status === 'pending' ? 'rgba(245, 158, 11, 0.2)' :
                                             refund.status === 'approved' ? 'rgba(16, 185, 129, 0.2)' :
                                             'rgba(239, 68, 68, 0.2)',
                                  color: refund.status === 'pending' ? 'var(--warning)' :
                                         refund.status === 'approved' ? 'var(--success)' :
                                         'var(--danger)'
                                }}
                              >
                                {refund.status === 'pending' ? 'Pendiente' :
                                 refund.status === 'approved' ? 'Aprobado' : 'Rechazado'}
                              </span>
                            </td>
                            <td>
                              {refund.status === 'pending' && (
                                <div className="table-actions">
                                  <button onClick={() => openRefundModal(refund)} className="action-btn">
                                    <Eye size={16} />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'logs' && (
              <div>
                <h3 style={{ marginBottom: '20px' }}>Registro de Actividad</h3>
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        <th>Usuario</th>
                        <th>Acción</th>
                        <th>Detalles</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map(log => {
                        const user = AuthService.getUserById(log.userId);
                        return (
                          <tr key={log.id}>
                            <td>{Utils.formatDate(log.timestamp, 'long')}</td>
                            <td>{user?.fullName || log.userId}</td>
                            <td>{log.action}</td>
                            <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                              {JSON.stringify(log.data).substring(0, 50)}...
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* User Modal */}
      <Modal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
        title="Detalles del Usuario"
      >
        {selectedUser && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div className="user-avatar" style={{ width: '60px', height: '60px', fontSize: '1.5rem' }}>
                {Utils.getInitials(selectedUser.fullName)}
              </div>
              <div>
                <h3 style={{ marginBottom: '4px' }}>{selectedUser.fullName}</h3>
                <p style={{ color: 'var(--text-muted)' }}>{selectedUser.email}</p>
              </div>
            </div>
            
            <div className="grid grid-2" style={{ marginBottom: '24px' }}>
              <div className="glass-card" style={{ padding: '16px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Rol</div>
                <div style={{ fontWeight: 600 }}>{selectedUser.role}</div>
              </div>
              <div className="glass-card" style={{ padding: '16px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Estado</div>
                <div style={{ fontWeight: 600 }}>{selectedUser.status}</div>
              </div>
              <div className="glass-card" style={{ padding: '16px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Reputación</div>
                <div style={{ fontWeight: 600 }}>{selectedUser.reputation}</div>
              </div>
              <div className="glass-card" style={{ padding: '16px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Ranking</div>
                <div style={{ fontWeight: 600 }}>{selectedUser.ranking}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              {selectedUser.status !== 'active' && (
                <button onClick={() => changeUserStatus('active')} className="btn btn-primary" style={{ flex: 1 }}>
                  <CheckCircle size={18} style={{ marginRight: '8px' }} /> Activar
                </button>
              )}
              {selectedUser.status !== 'suspended' && (
                <button onClick={() => changeUserStatus('suspended')} className="btn btn-secondary" style={{ flex: 1 }}>
                  Suspender
                </button>
              )}
              {selectedUser.status !== 'banned' && (
                <button onClick={() => changeUserStatus('banned')} className="btn btn-danger" style={{ flex: 1 }}>
                  <Ban size={18} style={{ marginRight: '8px' }} /> Banear
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Refund Modal */}
      <Modal
        isOpen={showRefundModal}
        onClose={() => setShowRefundModal(false)}
        title="Procesar Reembolso"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowRefundModal(false)}>Cancelar</button>
            <button className="btn btn-danger" onClick={() => processRefund(false)}>Rechazar</button>
            <button className="btn btn-primary" onClick={() => processRefund(true)}>Aprobar</button>
          </>
        }
      >
        {selectedRefund && (
          <div>
            <div className="form-group">
              <label className="form-label">Motivo del reembolso</label>
              <div className="glass-card" style={{ padding: '16px' }}>
                {selectedRefund.reason}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Nota de resolución (opcional)</label>
              <textarea
                className="form-input"
                rows={3}
                value={refundNote}
                onChange={e => setRefundNote(e.target.value)}
                placeholder="Agrega una nota sobre la decisión..."
                style={{ resize: 'none' }}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
