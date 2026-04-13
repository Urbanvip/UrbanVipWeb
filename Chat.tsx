import { useState, useEffect, useRef } from 'react';
import { AuthService } from '@/services/auth';
import { ChatService } from '@/services/chat';
import { Toast, Utils } from '@/services/helpers';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Modal } from '@/components/Modal';
import { MessageSquare, RotateCcw, AlertTriangle, Flag, Headphones, Send, X, CheckCircle } from 'lucide-react';
import type { ChatConversationWithUser, Ticket } from '@/types';

// CHAT PAGE MODIFICADO
// El chat solo es para:
// 1. Proveedores y usuarios
// 2. Reembolso de entradas si el organizador tiene la opción de reembolso activa
// 3. Hacer quejas a los admin o meter reportes
// 4. NO se usa para chat normal

export function Chat() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [conversations, setConversations] = useState<ChatConversationWithUser[]>([]);
  const [currentConversation, setCurrentConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [newChatType, setNewChatType] = useState<'refund' | 'complaint' | 'report' | 'support' | null>(null);
  
  // Refund form
  const [eligibleTickets, setEligibleTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [refundReason, setRefundReason] = useState('');
  
  // Complaint form
  const [complaintSubject, setComplaintSubject] = useState('');
  const [complaintDescription, setComplaintDescription] = useState('');
  const [complaintCategory, setComplaintCategory] = useState('event');
  
  // Report form
  const [reportType, setReportType] = useState('user');
  const [reportedId, setReportedId] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  
  // Support form (providers only)
  const [supportSubject, setSupportSubject] = useState('');
  const [supportDescription, setSupportDescription] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const user = AuthService.currentUser;

  useEffect(() => {
    if (!AuthService.init()) {
      window.location.hash = '#/auth';
      return;
    }
    refreshConversations();
  }, []);

  useEffect(() => {
    if (currentConversation) {
      const msgs = ChatService.getMessages(currentConversation);
      setMessages(msgs);
      ChatService.markAsRead(currentConversation);
      scrollToBottom();
    }
  }, [currentConversation]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const refreshConversations = () => {
    setConversations(ChatService.getConversations());
  };

  const canInitiateChat = ChatService.canInitiateChat();

  const openNewChatModal = (type: 'refund' | 'complaint' | 'report' | 'support') => {
    setNewChatType(type);
    
    if (type === 'refund') {
      const tickets = ChatService.getEligibleTicketsForRefund();
      setEligibleTickets(tickets);
      setSelectedTicket(null);
      setRefundReason('');
    }
    
    setShowNewChatModal(true);
  };

  const createRefundConversation = async () => {
    if (!selectedTicket || !refundReason.trim()) {
      Toast.error('Por favor selecciona una entrada y proporciona un motivo');
      return;
    }

    try {
      const conversation = await ChatService.createRefundConversation(selectedTicket, refundReason);
      Toast.success('Solicitud de reembolso creada');
      setShowNewChatModal(false);
      setNewChatType(null);
      setSelectedTicket(null);
      setRefundReason('');
      refreshConversations();
      setCurrentConversation(conversation.id);
    } catch (error: any) {
      Toast.error(error.message);
    }
  };

  const createComplaintConversation = async () => {
    if (!complaintSubject.trim() || !complaintDescription.trim()) {
      Toast.error('Por completa todos los campos');
      return;
    }

    try {
      const conversation = await ChatService.createComplaintConversation(
        complaintSubject,
        complaintDescription,
        complaintCategory
      );
      Toast.success('Queja enviada correctamente');
      setShowNewChatModal(false);
      setNewChatType(null);
      setComplaintSubject('');
      setComplaintDescription('');
      setComplaintCategory('event');
      refreshConversations();
      setCurrentConversation(conversation.id);
    } catch (error: any) {
      Toast.error(error.message);
    }
  };

  const createReportConversation = async () => {
    if (!reportedId.trim() || !reportReason.trim() || !reportDescription.trim()) {
      Toast.error('Por favor completa todos los campos');
      return;
    }

    try {
      const conversation = await ChatService.createReportConversation(
        reportType,
        reportedId,
        reportReason,
        reportDescription
      );
      Toast.success('Reporte enviado correctamente');
      setShowNewChatModal(false);
      setNewChatType(null);
      setReportType('user');
      setReportedId('');
      setReportReason('');
      setReportDescription('');
      refreshConversations();
      setCurrentConversation(conversation.id);
    } catch (error: any) {
      Toast.error(error.message);
    }
  };

  const createSupportConversation = async () => {
    if (!supportSubject.trim() || !supportDescription.trim()) {
      Toast.error('Por favor completa todos los campos');
      return;
    }

    try {
      const conversation = await ChatService.createSupportConversation(
        supportSubject,
        supportDescription
      );
      Toast.success('Solicitud de soporte enviada');
      setShowNewChatModal(false);
      setNewChatType(null);
      setSupportSubject('');
      setSupportDescription('');
      refreshConversations();
      setCurrentConversation(conversation.id);
    } catch (error: any) {
      Toast.error(error.message);
    }
  };

  const sendMessage = async () => {
    if (!messageInput.trim() || !currentConversation) return;

    try {
      await ChatService.sendMessage(currentConversation, messageInput);
      setMessageInput('');
      const msgs = ChatService.getMessages(currentConversation);
      setMessages(msgs);
      refreshConversations();
      scrollToBottom();
    } catch (error: any) {
      Toast.error(error.message);
    }
  };

  const closeConversation = async () => {
    if (!currentConversation) return;
    
    if (confirm('¿Estás seguro de que deseas cerrar esta conversación?')) {
      await ChatService.closeConversation(currentConversation);
      Toast.info('Conversación cerrada');
      setCurrentConversation(null);
      refreshConversations();
    }
  };

  const currentConvData = conversations.find(c => c.id === currentConversation);

  return (
    <div className="app-container">
      <Sidebar collapsed={sidebarCollapsed} currentRoute="#/chat" />
      <div className={`main-content ${sidebarCollapsed ? 'expanded' : ''}`}>
        <Navbar title="Soporte" onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        
        <div className="page">
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.8rem', marginBottom: '24px' }}>
            Centro de Soporte
          </h1>
          
          {/* Info Banner */}
          <div className="glass-card" style={{ 
            padding: '16px 24px', 
            marginBottom: '24px', 
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(251, 191, 36, 0.05))' 
          }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              <MessageSquare size={18} style={{ marginRight: '8px', verticalAlign: 'middle', color: 'var(--purple-glow)' }} />
              Este sistema de mensajería es exclusivamente para: 
              <strong style={{ color: 'var(--text-primary)' }}> reembolsos</strong>, 
              <strong style={{ color: 'var(--text-primary)' }}> quejas</strong> y 
              <strong style={{ color: 'var(--text-primary)' }}> reportes</strong>. 
              No está disponible para chat general.
            </p>
          </div>
          
          {/* New Chat Buttons */}
          {canInitiateChat && (
            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
              <button 
                onClick={() => openNewChatModal('refund')} 
                className="btn btn-primary"
                style={{ background: 'linear-gradient(135deg, var(--success), #059669)' }}
              >
                <RotateCcw size={18} style={{ marginRight: '8px' }} />
                Solicitar Reembolso
              </button>
              <button 
                onClick={() => openNewChatModal('complaint')} 
                className="btn btn-primary"
                style={{ background: 'linear-gradient(135deg, var(--danger), #dc2626)' }}
              >
                <AlertTriangle size={18} style={{ marginRight: '8px' }} />
                Enviar Queja
              </button>
              <button 
                onClick={() => openNewChatModal('report')} 
                className="btn btn-primary"
                style={{ background: 'linear-gradient(135deg, var(--warning), #d97706)' }}
              >
                <Flag size={18} style={{ marginRight: '8px' }} />
                Reportar
              </button>
              {user?.role === 'provider' && (
                <button 
                  onClick={() => openNewChatModal('support')} 
                  className="btn btn-primary"
                >
                  <Headphones size={18} style={{ marginRight: '8px' }} />
                  Soporte Técnico
                </button>
              )}
            </div>
          )}
          
          <div className="chat-container">
            {/* Conversations List */}
            <div className="chat-sidebar">
              <div className="chat-search" style={{ padding: '16px' }}>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Buscar conversación..." 
                  style={{ margin: 0 }}
                />
              </div>
              <div className="chat-list">
                {conversations.length > 0 ? conversations.map(conv => (
                  <div 
                    key={conv.id}
                    className={`chat-item ${currentConversation === conv.id ? 'active' : ''}`}
                    onClick={() => setCurrentConversation(conv.id)}
                  >
                    <div 
                      className="user-avatar" 
                      style={{ 
                        width: '48px', 
                        height: '48px', 
                        flexShrink: 0,
                        background: conv.chatType === 'refund' ? 'linear-gradient(135deg, var(--success), #059669)' :
                                    conv.chatType === 'complaint' ? 'linear-gradient(135deg, var(--danger), #dc2626)' :
                                    conv.chatType === 'report' ? 'linear-gradient(135deg, var(--warning), #d97706)' :
                                    'linear-gradient(135deg, var(--purple-primary), var(--purple-dark))'
                      }}
                    >
                      {conv.chatType === 'refund' ? <RotateCcw size={20} /> :
                       conv.chatType === 'complaint' ? <AlertTriangle size={20} /> :
                       conv.chatType === 'report' ? <Flag size={20} /> :
                       <Headphones size={20} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center', 
                        marginBottom: '4px' 
                      }}>
                        <div style={{ 
                          fontWeight: 600, 
                          whiteSpace: 'nowrap', 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis' 
                        }}>
                          {conv.subject || ChatService.getChatTypeLabel(conv.chatType)}
                        </div>
                        {conv.lastMessage && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {Utils.timeAgo(conv.lastMessage.timestamp)}
                          </div>
                        )}
                      </div>
                      <div style={{ 
                        fontSize: '0.85rem', 
                        color: 'var(--text-secondary)', 
                        whiteSpace: 'nowrap', 
                        overflow: 'hidden', 
                        textOverflow: 'ellipsis' 
                      }}>
                        {conv.lastMessage ? 
                          (conv.lastMessage.senderId === user?.id ? 'Tú: ' : '') + 
                          conv.lastMessage.content.substring(0, 50) : 
                          'Sin mensajes'
                        }
                      </div>
                      <div style={{ marginTop: '4px' }}>
                        <span className={`chat-type-${conv.chatType}`} style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '2px 8px',
                          borderRadius: '10px',
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          background: conv.chatType === 'refund' ? 'rgba(16, 185, 129, 0.2)' :
                                      conv.chatType === 'complaint' ? 'rgba(239, 68, 68, 0.2)' :
                                      conv.chatType === 'report' ? 'rgba(245, 158, 11, 0.2)' :
                                      'rgba(139, 92, 246, 0.2)',
                          color: conv.chatType === 'refund' ? 'var(--success)' :
                                 conv.chatType === 'complaint' ? 'var(--danger)' :
                                 conv.chatType === 'report' ? 'var(--warning)' :
                                 'var(--purple-glow)'
                        }}>
                          {ChatService.getChatTypeLabel(conv.chatType)}
                        </span>
                        {conv.status === 'closed' && (
                          <span style={{
                            marginLeft: '8px',
                            padding: '2px 8px',
                            borderRadius: '10px',
                            fontSize: '0.7rem',
                            background: 'rgba(255,255,255,0.1)',
                            color: 'var(--text-muted)'
                          }}>
                            Cerrado
                          </span>
                        )}
                      </div>
                    </div>
                    {conv.unreadCount > 0 && (
                      <div style={{ 
                        width: '20px', 
                        height: '20px', 
                        background: 'var(--purple-primary)', 
                        borderRadius: '50%', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        fontSize: '0.75rem', 
                        fontWeight: 600 
                      }}>
                        {conv.unreadCount}
                      </div>
                    )}
                  </div>
                )) : (
                  <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <MessageSquare size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                    <p>No tienes conversaciones</p>
                    <p style={{ fontSize: '0.85rem', marginTop: '8px' }}>
                      {canInitiateChat ? 
                        'Crea una nueva solicitud usando los botones de arriba' : 
                        'El chat está disponible solo para usuarios y proveedores'}
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Chat Area */}
            <div className="chat-main">
              {currentConversation && currentConvData ? (
                <>
                  <div className="chat-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div 
                        className="user-avatar" 
                        style={{ 
                          width: '40px', 
                          height: '40px',
                          background: currentConvData.chatType === 'refund' ? 'linear-gradient(135deg, var(--success), #059669)' :
                                      currentConvData.chatType === 'complaint' ? 'linear-gradient(135deg, var(--danger), #dc2626)' :
                                      currentConvData.chatType === 'report' ? 'linear-gradient(135deg, var(--warning), #d97706)' :
                                      'linear-gradient(135deg, var(--purple-primary), var(--purple-dark))'
                        }}
                      >
                        {currentConvData.chatType === 'refund' ? <RotateCcw size={18} /> :
                         currentConvData.chatType === 'complaint' ? <AlertTriangle size={18} /> :
                         currentConvData.chatType === 'report' ? <Flag size={18} /> :
                         <Headphones size={18} />}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>
                          {currentConvData.subject || ChatService.getChatTypeLabel(currentConvData.chatType)}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {currentConvData.status === 'open' ? 'Abierto' : 
                           currentConvData.status === 'closed' ? 'Cerrado' : 'Resuelto'}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {currentConvData.status !== 'closed' && (
                        <button 
                          onClick={closeConversation}
                          className="action-btn"
                          title="Cerrar conversación"
                        >
                          <X size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="chat-messages" id="chat-messages">
                    {messages.map(msg => (
                      <div 
                        key={msg.id}
                        className={`message ${msg.type === 'system' ? 'system' : msg.senderId === user?.id ? 'sent' : 'received'}`}
                      >
                        <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                        <div style={{ 
                          fontSize: '0.7rem', 
                          opacity: 0.7, 
                          marginTop: '4px', 
                          textAlign: 'right' 
                        }}>
                          {new Date(msg.timestamp).toLocaleTimeString('es', {hour: '2-digit', minute: '2-digit'})}
                          {msg.senderId === user?.id && (msg.read ? ' ✓✓' : ' ✓')}
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                  
                  {currentConvData.status !== 'closed' && (
                    <div className="chat-input-area">
                      <input 
                        type="text" 
                        value={messageInput}
                        onChange={e => setMessageInput(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && sendMessage()}
                        className="chat-input" 
                        placeholder="Escribe un mensaje..."
                      />
                      <button onClick={sendMessage} className="btn btn-primary" style={{ padding: '12px 20px' }}>
                        <Send size={18} />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div style={{ 
                  flex: 1, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  color: 'var(--text-muted)' 
                }}>
                  <MessageSquare size={64} style={{ marginBottom: '16px', opacity: 0.5 }} />
                  <h3>Selecciona una conversación</h3>
                  <p>Elige un chat de la lista para ver los mensajes</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* New Chat Modal */}
      <Modal
        isOpen={showNewChatModal}
        onClose={() => {
          setShowNewChatModal(false);
          setNewChatType(null);
        }}
        title={
          newChatType === 'refund' ? 'Solicitar Reembolso' :
          newChatType === 'complaint' ? 'Enviar Queja' :
          newChatType === 'report' ? 'Enviar Reporte' :
          'Soporte Técnico'
        }
        footer={
          <>
            <button 
              className="btn btn-secondary" 
              onClick={() => {
                setShowNewChatModal(false);
                setNewChatType(null);
              }}
            >
              Cancelar
            </button>
            <button 
              className="btn btn-primary" 
              onClick={
                newChatType === 'refund' ? createRefundConversation :
                newChatType === 'complaint' ? createComplaintConversation :
                newChatType === 'report' ? createReportConversation :
                createSupportConversation
              }
            >
              Enviar
            </button>
          </>
        }
      >
        <div>
          {newChatType === 'refund' && (
            <div>
              <p style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>
                Selecciona la entrada para la que deseas solicitar reembolso:
              </p>
              {eligibleTickets.length > 0 ? (
                <div style={{ marginBottom: '16px' }}>
                  {eligibleTickets.map(ticket => (
                    <div 
                      key={ticket.id}
                      onClick={() => setSelectedTicket(ticket.id)}
                      className={`ticket-option ${selectedTicket === ticket.id ? 'selected' : ''}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px',
                        border: `1px solid ${selectedTicket === ticket.id ? 'var(--success)' : 'var(--glass-border)'}`,
                        borderRadius: '8px',
                        marginBottom: '8px',
                        cursor: 'pointer',
                        background: selectedTicket === ticket.id ? 'rgba(16, 185, 129, 0.1)' : 'transparent'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600 }}>{ticket.eventTitle}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          {Utils.formatDate(ticket.eventDate)} • ${ticket.price}
                        </div>
                      </div>
                      {selectedTicket === ticket.id && <CheckCircle size={20} color="var(--success)" />}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
                  No tienes entradas elegibles para reembolso
                </p>
              )}
              <div className="form-group">
                <label className="form-label">Motivo del reembolso</label>
                <textarea
                  className="form-input"
                  rows={3}
                  value={refundReason}
                  onChange={e => setRefundReason(e.target.value)}
                  placeholder="Explica por qué solicitas el reembolso..."
                  style={{ resize: 'none' }}
                />
              </div>
            </div>
          )}

          {newChatType === 'complaint' && (
            <div>
              <div className="form-group">
                <label className="form-label">Asunto</label>
                <input
                  type="text"
                  className="form-input"
                  value={complaintSubject}
                  onChange={e => setComplaintSubject(e.target.value)}
                  placeholder="Resumen de tu queja"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Categoría</label>
                <select
                  className="form-input"
                  value={complaintCategory}
                  onChange={e => setComplaintCategory(e.target.value)}
                >
                  <option value="event">Evento</option>
                  <option value="payment">Pago</option>
                  <option value="technical">Técnico</option>
                  <option value="other">Otro</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Descripción detallada</label>
                <textarea
                  className="form-input"
                  rows={4}
                  value={complaintDescription}
                  onChange={e => setComplaintDescription(e.target.value)}
                  placeholder="Describe tu queja en detalle..."
                  style={{ resize: 'none' }}
                />
              </div>
            </div>
          )}

          {newChatType === 'report' && (
            <div>
              <div className="form-group">
                <label className="form-label">Tipo de reporte</label>
                <select
                  className="form-input"
                  value={reportType}
                  onChange={e => setReportType(e.target.value)}
                >
                  <option value="user">Usuario</option>
                  <option value="event">Evento</option>
                  <option value="ticket">Entrada</option>
                  <option value="other">Otro</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">ID del elemento reportado</label>
                <input
                  type="text"
                  className="form-input"
                  value={reportedId}
                  onChange={e => setReportedId(e.target.value)}
                  placeholder={`ID del ${reportType}`}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Motivo</label>
                <input
                  type="text"
                  className="form-input"
                  value={reportReason}
                  onChange={e => setReportReason(e.target.value)}
                  placeholder="Motivo del reporte"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Descripción detallada</label>
                <textarea
                  className="form-input"
                  rows={4}
                  value={reportDescription}
                  onChange={e => setReportDescription(e.target.value)}
                  placeholder="Describe el incidente en detalle..."
                  style={{ resize: 'none' }}
                />
              </div>
            </div>
          )}

          {newChatType === 'support' && (
            <div>
              <div className="form-group">
                <label className="form-label">Asunto</label>
                <input
                  type="text"
                  className="form-input"
                  value={supportSubject}
                  onChange={e => setSupportSubject(e.target.value)}
                  placeholder="Resumen del problema"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Descripción detallada</label>
                <textarea
                  className="form-input"
                  rows={4}
                  value={supportDescription}
                  onChange={e => setSupportDescription(e.target.value)}
                  placeholder="Describe el problema técnico en detalle..."
                  style={{ resize: 'none' }}
                />
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
