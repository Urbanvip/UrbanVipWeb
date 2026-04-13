import { Storage } from './storage';
import { Utils, simulateNetworkDelay } from './helpers';
import { AuthService } from './auth';
import { EventsService } from './events';
import { TicketsService } from './tickets';
import type { ChatConversation, ChatMessage, ChatConversationWithUser, ChatType, Ticket, RefundRequest, Report, Complaint } from '@/types';

// CHAT SERVICE MODIFICADO
// El chat solo es para:
// 1. Proveedores y usuarios
// 2. Reembolso de entradas si el organizador tiene la opción de reembolso activa
// 3. Hacer quejas a los admin o meter reportes
// 4. NO se usa para chat normal

class ChatServiceClass {
  
  // Verificar si el usuario puede iniciar un chat
  canInitiateChat(): boolean {
    const user = AuthService.currentUser;
    if (!user) return false;
    
    // Solo proveedores y usuarios pueden iniciar chats
    return user.role === 'provider' || user.role === 'user';
  }
  
  // Verificar si se puede solicitar reembolso para un ticket
  canRequestRefund(ticketId: string): { allowed: boolean; reason?: string } {
    const ticket = TicketsService.getTicket(ticketId);
    if (!ticket) return { allowed: false, reason: 'Entrada no encontrada' };
    
    // Verificar que el ticket pertenece al usuario actual
    if (ticket.userId !== AuthService.currentUser?.id) {
      return { allowed: false, reason: 'No eres el dueño de esta entrada' };
    }
    
    // Verificar que el ticket no ha sido usado
    if (ticket.checkedIn) {
      return { allowed: false, reason: 'La entrada ya fue utilizada' };
    }
    
    // Verificar que el evento permite reembolsos
    if (!EventsService.allowsRefunds(ticket.eventId)) {
      return { allowed: false, reason: 'El evento no acepta reembolsos o el plazo ha vencido' };
    }
    
    // Verificar que no hay una solicitud pendiente
    const existingRequests = Storage.get<RefundRequest[]>('refund_requests') || [];
    const pendingRequest = existingRequests.find(r => r.ticketId === ticketId && r.status === 'pending');
    if (pendingRequest) {
      return { allowed: false, reason: 'Ya existe una solicitud de reembolso pendiente' };
    }
    
    return { allowed: true };
  }
  
  // Crear conversación de reembolso
  async createRefundConversation(ticketId: string, reason: string): Promise<ChatConversation> {
    await simulateNetworkDelay();
    
    if (!this.canInitiateChat()) {
      throw new Error('Solo proveedores y usuarios pueden solicitar reembolsos');
    }
    
    const check = this.canRequestRefund(ticketId);
    if (!check.allowed) {
      throw new Error(check.reason);
    }
    
    const ticket = TicketsService.getTicket(ticketId);
    if (!ticket) throw new Error('Entrada no encontrada');
    
    const event = EventsService.getEvent(ticket.eventId);
    if (!event) throw new Error('Evento no encontrado');
    
    // Crear la solicitud de reembolso primero
    const refundRequest = await TicketsService.requestRefund(ticketId, reason);
    
    // Crear conversación con el organizador
    const conversation: ChatConversation = {
      id: Utils.generateId(),
      user1: AuthService.currentUser!.id, // Usuario solicitante
      user2: event.organizerId, // Organizador del evento
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastMessage: undefined,
      unreadCount: 0,
      chatType: 'refund',
      status: 'open',
      subject: `Solicitud de reembolso - ${ticket.eventTitle}`,
      relatedTicketId: ticketId,
      relatedEventId: ticket.eventId,
      relatedRefundRequestId: refundRequest.id
    };
    
    const conversations = Storage.get<ChatConversation[]>('conversations') || [];
    conversations.push(conversation);
    Storage.set('conversations', conversations);
    
    // Enviar mensaje inicial del sistema
    await this.sendMessage(conversation.id, 
      `Solicitud de reembolso creada para el evento "${ticket.eventTitle}".\n\n` +
      `Motivo: ${reason}\n` +
      `Monto: $${ticket.price} ${ticket.currency}\n` +
      `ID de solicitud: ${refundRequest.id}`,
      'system'
    );
    
    AuthService.logActivity('refund_conversation_created', { 
      conversationId: conversation.id, 
      ticketId, 
      refundRequestId: refundRequest.id 
    });
    
    return conversation;
  }
  
  // Crear conversación de queja
  async createComplaintConversation(subject: string, description: string, category: string): Promise<ChatConversation> {
    await simulateNetworkDelay();
    
    if (!this.canInitiateChat()) {
      throw new Error('Solo proveedores y usuarios pueden enviar quejas');
    }
    
    // Crear la queja primero
    const complaint: Complaint = {
      id: Utils.generateId(),
      userId: AuthService.currentUser!.id,
      subject,
      description,
      category: category as any,
      status: 'open',
      createdAt: new Date().toISOString()
    };
    
    const complaints = Storage.get<Complaint[]>('complaints') || [];
    complaints.push(complaint);
    Storage.set('complaints', complaints);
    
    // Buscar un admin para asignar la conversación
    const admins = AuthService.getAllUsers().filter(u => u.role === 'admin' || u.role === 'developer');
    const assignedAdmin = admins.length > 0 ? admins[0].id : 'admin_001';
    
    // Crear conversación con el admin
    const conversation: ChatConversation = {
      id: Utils.generateId(),
      user1: AuthService.currentUser!.id,
      user2: assignedAdmin,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastMessage: undefined,
      unreadCount: 0,
      chatType: 'complaint',
      status: 'open',
      subject: `Queja: ${subject}`,
      // @ts-ignore
      relatedComplaintId: complaint.id
    };
    
    const conversations = Storage.get<ChatConversation[]>('conversations') || [];
    conversations.push(conversation);
    Storage.set('conversations', conversations);
    
    // Enviar mensaje inicial
    await this.sendMessage(conversation.id,
      `Nueva queja registrada:\n\n` +
      `Asunto: ${subject}\n` +
      `Categoría: ${category}\n` +
      `Descripción: ${description}\n\n` +
      `ID de queja: ${complaint.id}`,
      'system'
    );
    
    AuthService.logActivity('complaint_conversation_created', {
      conversationId: conversation.id,
      complaintId: complaint.id
    });
    
    return conversation;
  }
  
  // Crear conversación de reporte
  async createReportConversation(reportType: string, reportedId: string, reason: string, description: string): Promise<ChatConversation> {
    await simulateNetworkDelay();
    
    if (!this.canInitiateChat()) {
      throw new Error('Solo proveedores y usuarios pueden enviar reportes');
    }
    
    // Crear el reporte primero
    const report: Report = {
      id: Utils.generateId(),
      reporterId: AuthService.currentUser!.id,
      reportedId,
      type: reportType as any,
      reason,
      description,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    const reports = Storage.get<Report[]>('reports') || [];
    reports.push(report);
    Storage.set('reports', reports);
    
    // Buscar un admin
    const admins = AuthService.getAllUsers().filter(u => u.role === 'admin' || u.role === 'developer');
    const assignedAdmin = admins.length > 0 ? admins[0].id : 'admin_001';
    
    // Crear conversación con el admin
    const conversation: ChatConversation = {
      id: Utils.generateId(),
      user1: AuthService.currentUser!.id,
      user2: assignedAdmin,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastMessage: undefined,
      unreadCount: 0,
      chatType: 'report',
      status: 'open',
      subject: `Reporte: ${reason}`,
      // @ts-ignore
      relatedReportId: report.id
    };
    
    const conversations = Storage.get<ChatConversation[]>('conversations') || [];
    conversations.push(conversation);
    Storage.set('conversations', conversations);
    
    // Enviar mensaje inicial
    await this.sendMessage(conversation.id,
      `Nuevo reporte enviado:\n\n` +
      `Tipo: ${reportType}\n` +
      `ID reportado: ${reportedId}\n` +
      `Motivo: ${reason}\n` +
      `Descripción: ${description}\n\n` +
      `ID de reporte: ${report.id}`,
      'system'
    );
    
    AuthService.logActivity('report_conversation_created', {
      conversationId: conversation.id,
      reportId: report.id
    });
    
    return conversation;
  }
  
  // Crear conversación de soporte (solo para proveedores)
  async createSupportConversation(subject: string, description: string): Promise<ChatConversation> {
    await simulateNetworkDelay();
    
    const user = AuthService.currentUser;
    if (!user || user.role !== 'provider') {
      throw new Error('Solo los proveedores pueden solicitar soporte técnico');
    }
    
    // Buscar un admin
    const admins = AuthService.getAllUsers().filter(u => u.role === 'admin' || u.role === 'developer');
    const assignedAdmin = admins.length > 0 ? admins[0].id : 'admin_001';
    
    // Crear conversación con el admin
    const conversation: ChatConversation = {
      id: Utils.generateId(),
      user1: user.id,
      user2: assignedAdmin,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastMessage: undefined,
      unreadCount: 0,
      chatType: 'support',
      status: 'open',
      subject: `Soporte: ${subject}`
    };
    
    const conversations = Storage.get<ChatConversation[]>('conversations') || [];
    conversations.push(conversation);
    Storage.set('conversations', conversations);
    
    // Enviar mensaje inicial
    await this.sendMessage(conversation.id,
      `Solicitud de soporte técnico:\n\n` +
      `Asunto: ${subject}\n` +
      `Descripción: ${description}\n\n` +
      `ID de conversación: ${conversation.id}`,
      'system'
    );
    
    AuthService.logActivity('support_conversation_created', {
      conversationId: conversation.id
    });
    
    return conversation;
  }
  
  // Enviar mensaje
  async sendMessage(conversationId: string, content: string, type: 'text' | 'system' = 'text'): Promise<ChatMessage> {
    await simulateNetworkDelay(100, 200);
    
    const messages = Storage.get<ChatMessage[]>('messages') || [];
    
    const message: ChatMessage = {
      id: Utils.generateId(),
      conversationId,
      senderId: type === 'system' ? 'system' : AuthService.currentUser!.id,
      content,
      type,
      timestamp: new Date().toISOString(),
      read: false
    };
    
    messages.push(message);
    Storage.set('messages', messages);
    
    // Update conversation
    const conversations = Storage.get<ChatConversation[]>('conversations') || [];
    const conv = conversations.find(c => c.id === conversationId);
    if (conv) {
      conv.lastMessage = message;
      conv.updatedAt = message.timestamp;
      Storage.set('conversations', conversations);
    }
    
    return message;
  }
  
  // Get conversation messages
  getMessages(conversationId: string, limit: number = 50): ChatMessage[] {
    const messages = Storage.get<ChatMessage[]>('messages') || [];
    return messages
      .filter(m => m.conversationId === conversationId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-limit);
  }
  
  // Get user conversations
  getConversations(): ChatConversationWithUser[] {
    const currentUserId = AuthService.currentUser?.id;
    if (!currentUserId) return [];
    
    const conversations = Storage.get<ChatConversation[]>('conversations') || [];
    const users = AuthService.getAllUsers();
    
    return conversations
      .filter(c => c.user1 === currentUserId || c.user2 === currentUserId)
      .map(c => {
        const otherUserId = c.user1 === currentUserId ? c.user2 : c.user1;
        const otherUser = users.find(u => u.id === otherUserId);
        return {
          ...c,
          otherUser: otherUser ? {
            id: otherUser.id,
            name: otherUser.fullName,
            avatar: otherUser.profile?.avatar,
            role: otherUser.role,
            status: otherUser.status
          } : {
            id: otherUserId,
            name: 'Sistema',
            role: 'system',
            status: 'active'
          }
        };
      })
      .sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime());
  }
  
  // Get single conversation
  getConversation(conversationId: string): ChatConversationWithUser | undefined {
    const conversations = this.getConversations();
    return conversations.find(c => c.id === conversationId);
  }
  
  // Mark as read
  async markAsRead(conversationId: string): Promise<void> {
    const messages = Storage.get<ChatMessage[]>('messages') || [];
    messages.forEach(m => {
      if (m.conversationId === conversationId && m.senderId !== AuthService.currentUser?.id) {
        m.read = true;
      }
    });
    Storage.set('messages', messages);
    
    // Update unread count in conversation
    const conversations = Storage.get<ChatConversation[]>('conversations') || [];
    const conv = conversations.find(c => c.id === conversationId);
    if (conv) {
      conv.unreadCount = 0;
      Storage.set('conversations', conversations);
    }
  }
  
  // Cerrar conversación
  async closeConversation(conversationId: string): Promise<void> {
    const conversations = Storage.get<ChatConversation[]>('conversations') || [];
    const conv = conversations.find(c => c.id === conversationId);
    if (conv) {
      conv.status = 'closed';
      Storage.set('conversations', conversations);
      
      await this.sendMessage(conversationId, 'Esta conversación ha sido cerrada.', 'system');
    }
  }
  
  // Admin: Get all conversations
  getAllConversations(): ChatConversation[] {
    if (!AuthService.hasRole(['admin', 'developer'])) {
      throw new Error('No autorizado');
    }
    
    return Storage.get<ChatConversation[]>('conversations') || [];
  }
  
  // Get tickets eligible for refund
  getEligibleTicketsForRefund(): Ticket[] {
    if (!this.canInitiateChat()) return [];
    
    const tickets = TicketsService.getUserTickets();
    return tickets.filter(ticket => {
      const check = this.canRequestRefund(ticket.id);
      return check.allowed;
    });
  }
  
  // Get chat type label
  getChatTypeLabel(type: ChatType): string {
    const labels: Record<ChatType, string> = {
      refund: 'Reembolso',
      complaint: 'Queja',
      report: 'Reporte',
      support: 'Soporte'
    };
    return labels[type] || type;
  }
  
  // Get chat type color
  getChatTypeColor(type: ChatType): string {
    const colors: Record<ChatType, string> = {
      refund: 'var(--success)',
      complaint: 'var(--danger)',
      report: 'var(--warning)',
      support: 'var(--purple-glow)'
    };
    return colors[type] || 'var(--text-secondary)';
  }
}

export const ChatService = new ChatServiceClass();
