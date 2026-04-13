import { Storage } from './storage';
import { Utils, simulateNetworkDelay } from './helpers';
import { AuthService } from './auth';
import { EventsService } from './events';
import type { Ticket, RefundRequest } from '@/types';

class TicketsServiceClass {
  // Create ticket
  async createTicket(eventId: string, userId: string, paymentData: { method: string; status?: string }): Promise<Ticket> {
    await simulateNetworkDelay();
    
    const event = EventsService.getEvent(eventId);
    if (!event) throw new Error('Evento no encontrado');
    
    if (event.sales.available <= 0) {
      throw new Error('Entradas agotadas');
    }
    
    const ticket: Ticket = {
      id: Utils.generateId(),
      eventId,
      userId,
      eventTitle: event.title,
      eventDate: event.date,
      eventLocation: event.location,
      price: event.price,
      currency: event.currency,
      status: 'active',
      qrData: Utils.generateQRData(eventId, userId, Date.now()),
      qrValidUntil: Date.now() + (5 * 60 * 1000), // 5 minutes
      purchaseDate: new Date().toISOString(),
      paymentMethod: paymentData.method,
      paymentStatus: paymentData.status || 'pending',
      transferHistory: [],
      checkedIn: false
    };
    
    // Save ticket
    const tickets = Storage.get<Ticket[]>('tickets') || [];
    tickets.push(ticket);
    Storage.set('tickets', tickets);
    
    // Update event attendees
    await EventsService.addAttendee(eventId, userId, { id: ticket.id, price: event.price });
    
    // Update user stats
    const user = AuthService.getAllUsers().find(u => u.id === userId);
    if (user?.stats) {
      await AuthService.updateUser(userId, {
        stats: {
          ...user.stats,
          ticketsBought: user.stats.ticketsBought + 1
        }
      });
    }
    
    AuthService.logActivity('ticket_purchased', { ticketId: ticket.id, eventId });
    
    return ticket;
  }
  
  // Get user tickets
  getUserTickets(userId: string | null = null): Ticket[] {
    const targetUserId = userId || AuthService.currentUser?.id;
    if (!targetUserId) return [];
    
    const tickets = Storage.get<Ticket[]>('tickets') || [];
    return tickets
      .filter(t => t.userId === targetUserId)
      .sort((a, b) => new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime());
  }
  
  // Get single ticket
  getTicket(ticketId: string): Ticket | undefined {
    const tickets = Storage.get<Ticket[]>('tickets') || [];
    return tickets.find(t => t.id === ticketId);
  }
  
  // Validate ticket (for organizers/staff)
  async validateTicket(qrData: string): Promise<{ valid: boolean; ticket?: Ticket; event?: any; canCheckIn: boolean }> {
    if (!AuthService.hasPermission('validate_tickets')) {
      throw new Error('No autorizado para validar entradas');
    }
    
    await simulateNetworkDelay();
    
    const parsed = Utils.parseQRData(qrData);
    if (!parsed) throw new Error('QR inválido');
    
    // Check if QR is expired (dynamic QR)
    if (Date.now() > parsed.timestamp + (5 * 60 * 1000)) {
      throw new Error('QR expirado. Solicita que actualicen el código.');
    }
    
    const tickets = Storage.get<Ticket[]>('tickets') || [];
    const ticket = tickets.find(t => 
      t.eventId === parsed.ticketId && 
      t.userId === parsed.userId &&
      t.status === 'active'
    );
    
    if (!ticket) throw new Error('Entrada no válida');
    
    // Check if already checked in
    if (ticket.checkedIn) {
      throw new Error('Entrada ya utilizada');
    }
    
    // Check if user is blacklisted
    const user = AuthService.getAllUsers().find(u => u.id === ticket.userId);
    if (user?.status === 'banned') {
      throw new Error('Usuario en lista negra');
    }
    
    // Get event details
    const event = EventsService.getEvent(ticket.eventId);
    
    return {
      valid: true,
      ticket,
      event,
      canCheckIn: true
    };
  }
  
  // Check in ticket
  async checkInTicket(ticketId: string): Promise<Ticket> {
    if (!AuthService.hasPermission('scan_qr')) {
      throw new Error('No autorizado');
    }
    
    await simulateNetworkDelay();
    
    const tickets = Storage.get<Ticket[]>('tickets') || [];
    const ticket = tickets.find(t => t.id === ticketId);
    
    if (!ticket) throw new Error('Entrada no encontrada');
    
    if (ticket.checkedIn) {
      throw new Error('Ya registrado');
    }
    
    ticket.checkedIn = true;
    ticket.checkedInAt = new Date().toISOString();
    ticket.checkedInBy = AuthService.currentUser!.id;
    
    Storage.set('tickets', tickets);
    
    // Update event attendee
    await EventsService.checkInAttendee(ticket.eventId, ticket.userId);
    
    AuthService.logActivity('ticket_checked_in', { ticketId, eventId: ticket.eventId });
    
    return ticket;
  }
  
  // Transfer ticket
  async transferTicket(ticketId: string, newUserId: string): Promise<Ticket> {
    await simulateNetworkDelay();
    
    const tickets = Storage.get<Ticket[]>('tickets') || [];
    const ticket = tickets.find(t => t.id === ticketId);
    
    if (!ticket) throw new Error('Entrada no encontrada');
    
    if (ticket.userId !== AuthService.currentUser?.id) {
      throw new Error('No eres el dueño de esta entrada');
    }
    
    if (ticket.checkedIn) {
      throw new Error('No puedes transferir una entrada ya utilizada');
    }
    
    // Record transfer
    ticket.transferHistory.push({
      from: ticket.userId,
      to: newUserId,
      date: new Date().toISOString()
    });
    
    const oldUserId = ticket.userId;
    ticket.userId = newUserId;
    ticket.transferredAt = new Date().toISOString();
    ticket.qrData = Utils.generateQRData(ticket.eventId, newUserId, Date.now());
    
    Storage.set('tickets', tickets);
    
    // Update stats
    const oldUser = AuthService.getAllUsers().find(u => u.id === oldUserId);
    const newUser = AuthService.getAllUsers().find(u => u.id === newUserId);
    
    if (oldUser?.stats) {
      await AuthService.updateUser(oldUserId, {
        stats: {
          ...oldUser.stats,
          ticketsBought: Math.max(0, oldUser.stats.ticketsBought - 1)
        }
      });
    }
    if (newUser?.stats) {
      await AuthService.updateUser(newUserId, {
        stats: {
          ...newUser.stats,
          ticketsBought: newUser.stats.ticketsBought + 1
        }
      });
    }
    
    AuthService.logActivity('ticket_transferred', { ticketId, from: oldUserId, to: newUserId });
    
    return ticket;
  }
  
  // Request refund (new - user initiated)
  async requestRefund(ticketId: string, reason: string): Promise<RefundRequest> {
    await simulateNetworkDelay();
    
    const tickets = Storage.get<Ticket[]>('tickets') || [];
    const ticket = tickets.find(t => t.id === ticketId);
    
    if (!ticket) throw new Error('Entrada no encontrada');
    
    if (ticket.userId !== AuthService.currentUser?.id) {
      throw new Error('No eres el dueño de esta entrada');
    }
    
    if (ticket.checkedIn) {
      throw new Error('No se puede solicitar reembolso de una entrada ya utilizada');
    }
    
    // Check if event allows refunds
    if (!EventsService.allowsRefunds(ticket.eventId)) {
      throw new Error('Este evento no acepta reembolsos o el plazo ha vencido');
    }
    
    // Check if there's already a pending refund request
    const existingRequest = Storage.get<RefundRequest[]>('refund_requests') || [];
    const pendingRequest = existingRequest.find(r => r.ticketId === ticketId && r.status === 'pending');
    if (pendingRequest) {
      throw new Error('Ya existe una solicitud de reembolso pendiente para esta entrada');
    }
    
    const refundRequest: RefundRequest = {
      id: Utils.generateId(),
      ticketId,
      userId: ticket.userId,
      eventId: ticket.eventId,
      reason,
      status: 'pending',
      requestedAt: new Date().toISOString()
    };
    
    existingRequest.push(refundRequest);
    Storage.set('refund_requests', existingRequest);
    
    // Update ticket with refund request
    ticket.refundRequest = refundRequest;
    Storage.set('tickets', tickets);
    
    AuthService.logActivity('refund_requested', { ticketId, refundRequestId: refundRequest.id, reason });
    
    return refundRequest;
  }
  
  // Process refund (organizer/admin)
  async processRefund(refundRequestId: string, approve: boolean, note: string = ''): Promise<RefundRequest> {
    if (!AuthService.hasPermission('process_refunds')) {
      throw new Error('No autorizado para procesar reembolsos');
    }
    
    await simulateNetworkDelay();
    
    const refundRequests = Storage.get<RefundRequest[]>('refund_requests') || [];
    const requestIndex = refundRequests.findIndex(r => r.id === refundRequestId);
    
    if (requestIndex === -1) throw new Error('Solicitud de reembolso no encontrada');
    
    const request = refundRequests[requestIndex];
    request.status = approve ? 'approved' : 'rejected';
    request.resolvedAt = new Date().toISOString();
    request.resolvedBy = AuthService.currentUser!.id;
    request.resolutionNote = note;
    
    Storage.set('refund_requests', refundRequests);
    
    if (approve) {
      // Process the actual refund
      await this.executeRefund(request.ticketId, request.reason);
    }
    
    AuthService.logActivity('refund_processed', { refundRequestId, approved: approve, note });
    
    return request;
  }
  
  // Execute refund (internal)
  private async executeRefund(ticketId: string, reason: string): Promise<Ticket> {
    const tickets = Storage.get<Ticket[]>('tickets') || [];
    const ticket = tickets.find(t => t.id === ticketId);
    
    if (!ticket) throw new Error('Entrada no encontrada');
    
    ticket.status = 'refunded';
    ticket.refundedAt = new Date().toISOString();
    ticket.refundedBy = AuthService.currentUser!.id;
    ticket.refundReason = reason;
    
    Storage.set('tickets', tickets);
    
    // Update event available spots
    const event = EventsService.getEvent(ticket.eventId);
    if (event) {
      event.sales.available++;
      const attendeeIndex = event.attendees?.findIndex(a => a.ticketId === ticketId) ?? -1;
      if (attendeeIndex !== -1) {
        event.attendees![attendeeIndex].status = 'refunded';
      }
      
      const events = Storage.get<Event[]>('events') || [];
      const evtIndex = events.findIndex(e => e.id === ticket.eventId);
      events[evtIndex] = event;
      Storage.set('events', events);
    }
    
    return ticket;
  }
  
  // Get refund requests for user
  getUserRefundRequests(userId: string | null = null): RefundRequest[] {
    const targetUserId = userId || AuthService.currentUser?.id;
    if (!targetUserId) return [];
    
    const requests = Storage.get<RefundRequest[]>('refund_requests') || [];
    return requests.filter(r => r.userId === targetUserId);
  }
  
  // Get all refund requests (admin/organizer)
  getAllRefundRequests(): RefundRequest[] {
    if (!AuthService.hasRole(['admin', 'developer', 'organizer'])) {
      throw new Error('No autorizado');
    }
    
    const requests = Storage.get<RefundRequest[]>('refund_requests') || [];
    
    // Organizers only see requests for their events
    if (AuthService.currentUser?.role === 'organizer') {
      const events = EventsService.getEvents({});
      const myEventIds = events.filter(e => e.organizerId === AuthService.currentUser?.id).map(e => e.id);
      return requests.filter(r => myEventIds.includes(r.eventId));
    }
    
    return requests;
  }
  
  // Regenerate QR (for dynamic QR)
  regenerateQR(ticketId: string): string {
    const tickets = Storage.get<Ticket[]>('tickets') || [];
    const ticket = tickets.find(t => t.id === ticketId);
    
    if (!ticket) throw new Error('Entrada no encontrada');
    
    if (ticket.userId !== AuthService.currentUser?.id) {
      throw new Error('No autorizado');
    }
    
    ticket.qrData = Utils.generateQRData(ticket.eventId, ticket.userId, Date.now());
    ticket.qrValidUntil = Date.now() + (5 * 60 * 1000);
    
    Storage.set('tickets', tickets);
    
    return ticket.qrData;
  }
  
  // Get ticket statistics
  getTicketStats(): Record<string, number> {
    const tickets = Storage.get<Ticket[]>('tickets') || [];
    
    return {
      total: tickets.length,
      active: tickets.filter(t => t.status === 'active' && !t.checkedIn).length,
      used: tickets.filter(t => t.checkedIn).length,
      refunded: tickets.filter(t => t.status === 'refunded').length,
      transferred: tickets.filter(t => t.transferHistory?.length > 0).length,
      revenue: tickets
        .filter(t => t.status !== 'refunded')
        .reduce((sum, t) => sum + (t.price || 0), 0)
    };
  }
}

export const TicketsService = new TicketsServiceClass();
