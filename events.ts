import { Storage } from './storage';
import { Utils, simulateNetworkDelay } from './helpers';
import { AuthService } from './auth';
import type { Event, Attendee } from '@/types';

class EventsServiceClass {
  // Create event
  async createEvent(eventData: Partial<Event>): Promise<Event> {
    await simulateNetworkDelay();
    
    if (!AuthService.hasPermission('create_events')) {
      throw new Error('No tienes permiso para crear eventos');
    }
    
    const events = Storage.get<Event[]>('events') || [];
    
    const newEvent: Event = {
      id: Utils.generateId(),
      title: eventData.title || '',
      description: eventData.description || '',
      date: eventData.date || '',
      location: eventData.location || '',
      category: eventData.category || 'fiesta',
      visibility: eventData.visibility || 'public',
      status: 'draft',
      capacity: eventData.capacity || 100,
      price: eventData.price || 0,
      currency: eventData.currency || 'USD',
      organizerId: AuthService.currentUser!.id,
      organizerName: AuthService.currentUser!.fullName,
      image: eventData.image,
      attendees: [],
      sales: {
        total: 0,
        available: eventData.capacity || 100
      },
      stats: {
        views: 0,
        likes: 0,
        shares: 0
      },
      createdAt: new Date().toISOString(),
      allowRefunds: eventData.allowRefunds ?? true,
      refundDeadline: eventData.refundDeadline
    };
    
    events.push(newEvent);
    Storage.set('events', events);
    
    // Update organizer stats
    const currentStats = AuthService.currentUser?.stats;
    if (currentStats) {
      await AuthService.updateUser(AuthService.currentUser!.id, {
        stats: {
          ...currentStats,
          eventsOrganized: currentStats.eventsOrganized + 1
        }
      });
    }
    
    AuthService.logActivity('event_created', { eventId: newEvent.id });
    
    return newEvent;
  }
  
  // Get all events with filters
  getEvents(filters: { status?: string; category?: string; dateFrom?: string; dateTo?: string; search?: string } = {}): Event[] {
    let events = Storage.get<Event[]>('events') || this.getDefaultEvents();
    const currentUser = AuthService.currentUser;
    
    // Filter by visibility based on user role
    events = events.filter(event => {
      // Public events visible to all
      if (event.visibility === 'public') return true;
      
      // Organizer sees own events
      if (event.organizerId === currentUser?.id) return true;
      
      // Admin/Developer see all
      if (currentUser?.role === 'admin' || currentUser?.role === 'developer') return true;
      
      // Private events - only invited
      if (event.visibility === 'private') {
        return event.invitedUsers?.includes(currentUser?.id || '');
      }
      
      // Hidden events - by invitation, ranking, or badge
      if (event.visibility === 'hidden') {
        if (event.invitedUsers?.includes(currentUser?.id || '')) return true;
        if (event.requiredRanking && (currentUser?.ranking || 0) >= event.requiredRanking) return true;
        if (event.requiredBadge && currentUser?.badges?.includes(event.requiredBadge)) return true;
        return false;
      }
      
      // Ultra hidden - only direct invitation or token
      if (event.visibility === 'ultra') {
        return event.invitedUsers?.includes(currentUser?.id || '') && 
               event.accessTokens?.includes((currentUser as any)?.accessToken);
      }
      
      return false;
    });
    
    // Apply additional filters
    if (filters.status) {
      events = events.filter(e => e.status === filters.status);
    }
    if (filters.category) {
      events = events.filter(e => e.category === filters.category);
    }
    if (filters.dateFrom) {
      events = events.filter(e => new Date(e.date) >= new Date(filters.dateFrom!));
    }
    if (filters.dateTo) {
      events = events.filter(e => new Date(e.date) <= new Date(filters.dateTo!));
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      events = events.filter(e => 
        e.title?.toLowerCase().includes(search) ||
        e.description?.toLowerCase().includes(search) ||
        e.location?.toLowerCase().includes(search)
      );
    }
    
    return events.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  
  // Get single event
  getEvent(eventId: string): Event | undefined {
    const events = Storage.get<Event[]>('events') || this.getDefaultEvents();
    return events.find(e => e.id === eventId);
  }
  
  // Update event
  async updateEvent(eventId: string, updates: Partial<Event>): Promise<Event> {
    await simulateNetworkDelay();
    
    const events = Storage.get<Event[]>('events') || [];
    const index = events.findIndex(e => e.id === eventId);
    
    if (index === -1) throw new Error('Evento no encontrado');
    
    const event = events[index];
    
    // Check permissions
    if (event.organizerId !== AuthService.currentUser?.id && 
        !AuthService.hasRole(['admin', 'developer'])) {
      throw new Error('No autorizado para editar este evento');
    }
    
    events[index] = { ...event, ...updates, updatedAt: new Date().toISOString() };
    Storage.set('events', events);
    
    AuthService.logActivity('event_updated', { eventId, updates });
    
    return events[index];
  }
  
  // Delete event
  async deleteEvent(eventId: string): Promise<void> {
    await simulateNetworkDelay();
    
    const events = Storage.get<Event[]>('events') || [];
    const event = events.find(e => e.id === eventId);
    
    if (!event) throw new Error('Evento no encontrado');
    
    if (event.organizerId !== AuthService.currentUser?.id && 
        !AuthService.hasRole(['admin', 'developer'])) {
      throw new Error('No autorizado');
    }
    
    const filtered = events.filter(e => e.id !== eventId);
    Storage.set('events', filtered);
    
    AuthService.logActivity('event_deleted', { eventId });
  }
  
  // Add attendee
  async addAttendee(eventId: string, userId: string, ticketData: { id: string; price: number }): Promise<Attendee> {
    await simulateNetworkDelay();
    
    const events = Storage.get<Event[]>('events') || [];
    const event = events.find(e => e.id === eventId);
    
    if (!event) throw new Error('Evento no encontrado');
    
    if (event.sales.available <= 0) {
      throw new Error('Evento agotado');
    }
    
    const attendee: Attendee = {
      userId,
      ticketId: ticketData.id,
      status: 'confirmed',
      checkedIn: false,
      registeredAt: new Date().toISOString()
    };
    
    event.attendees = event.attendees || [];
    event.attendees.push(attendee);
    event.sales.available--;
    event.sales.total++;
    
    Storage.set('events', events);
    
    return attendee;
  }
  
  // Remove attendee (expel)
  async removeAttendee(eventId: string, userId: string, reason: string = ''): Promise<void> {
    if (!AuthService.hasPermission('manage_events')) {
      throw new Error('No autorizado');
    }
    
    await simulateNetworkDelay();
    
    const events = Storage.get<Event[]>('events') || [];
    const event = events.find(e => e.id === eventId);
    
    if (!event) throw new Error('Evento no encontrado');
    
    const attendeeIndex = event.attendees?.findIndex(a => a.userId === userId) ?? -1;
    if (attendeeIndex === -1) throw new Error('Asistente no encontrado');
    
    event.attendees![attendeeIndex].status = 'expelled';
    event.attendees![attendeeIndex].expelledReason = reason;
    event.attendees![attendeeIndex].expelledAt = new Date().toISOString();
    event.attendees![attendeeIndex].expelledBy = AuthService.currentUser!.id;
    
    event.sales.available++;
    
    Storage.set('events', events);
    
    AuthService.logActivity('attendee_expelled', { eventId, userId, reason });
  }
  
  // Check in attendee
  async checkInAttendee(eventId: string, userId: string): Promise<Attendee> {
    if (!AuthService.hasPermission('scan_qr')) {
      throw new Error('No autorizado');
    }
    
    await simulateNetworkDelay();
    
    const events = Storage.get<Event[]>('events') || [];
    const event = events.find(e => e.id === eventId);
    
    if (!event) throw new Error('Evento no encontrado');
    
    const attendee = event.attendees?.find(a => a.userId === userId);
    if (!attendee) throw new Error('Asistente no registrado');
    
    if (attendee.checkedIn) {
      throw new Error('Asistente ya registrado');
    }
    
    if (attendee.status === 'expelled') {
      throw new Error('Asistente expulsado del evento');
    }
    
    attendee.checkedIn = true;
    attendee.checkedInAt = new Date().toISOString();
    
    Storage.set('events', events);
    
    return attendee;
  }
  
  // Like event
  async likeEvent(eventId: string): Promise<void> {
    const events = Storage.get<Event[]>('events') || [];
    const event = events.find(e => e.id === eventId);
    
    if (event) {
      event.stats.likes = (event.stats.likes || 0) + 1;
      Storage.set('events', events);
    }
  }
  
  // Get event statistics
  getEventStats(eventId: string): Record<string, number> | null {
    const event = this.getEvent(eventId);
    if (!event) return null;
    
    return {
      totalAttendees: event.attendees?.length || 0,
      checkedIn: event.attendees?.filter(a => a.checkedIn).length || 0,
      expelled: event.attendees?.filter(a => a.status === 'expelled').length || 0,
      revenue: event.attendees?.reduce((sum, a) => sum + (a.ticketId ? event.price : 0), 0) || 0,
      capacityUsed: ((event.attendees?.length || 0) / (event.capacity || 1)) * 100,
      ...event.stats
    };
  }
  
  // Check if event allows refunds
  allowsRefunds(eventId: string): boolean {
    const event = this.getEvent(eventId);
    if (!event) return false;
    
    if (!event.allowRefunds) return false;
    
    // Check refund deadline
    if (event.refundDeadline) {
      return new Date() < new Date(event.refundDeadline);
    }
    
    // Default: allow refunds up to 24 hours before event
    const eventDate = new Date(event.date);
    const refundDeadline = new Date(eventDate.getTime() - 24 * 60 * 60 * 1000);
    return new Date() < refundDeadline;
  }
  
  // Get default events
  getDefaultEvents(): Event[] {
    return [
      {
        id: 'evt_001',
        title: 'Noche Neón Privada',
        description: 'Experiencia inmersiva con DJ internacional, zona VIP exclusiva y servicio premium de bebidas.',
        date: '2026-04-15T22:00:00',
        location: 'Club Secreto, Caracas',
        category: 'fiesta',
        visibility: 'public',
        status: 'published',
        capacity: 200,
        price: 150,
        currency: 'USD',
        organizerId: 'org_001',
        organizerName: 'Organizador Demo',
        image: 'https://images.unsplash.com/photo-1571266028243-e4733b0f0bb0?w=800',
        attendees: [],
        sales: { total: 45, available: 155 },
        stats: { views: 1200, likes: 89, shares: 23 },
        createdAt: '2026-03-01T00:00:00Z',
        allowRefunds: true
      },
      {
        id: 'evt_002',
        title: 'Cena de Gala Secreta',
        description: 'Evento oculto solo para miembros Gold+. Ubicación revelada 24h antes. Menú degustación 7 tiempos.',
        date: '2026-04-22T20:00:00',
        location: 'Ubicación secreta',
        category: 'gastronomia',
        visibility: 'hidden',
        requiredBadge: 'gold',
        status: 'published',
        capacity: 50,
        price: 350,
        currency: 'USD',
        organizerId: 'org_001',
        organizerName: 'Organizador Demo',
        image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
        attendees: [],
        sales: { total: 12, available: 38 },
        stats: { views: 300, likes: 45, shares: 8 },
        createdAt: '2026-03-05T00:00:00Z',
        allowRefunds: true
      },
      {
        id: 'evt_003',
        title: 'After Hours Platinum',
        description: 'Continuación exclusiva post-evento principal. Acceso solo con badge Platinum.',
        date: '2026-04-29T23:00:00',
        location: 'Penthouse VIP',
        category: 'exclusivo',
        visibility: 'ultra',
        status: 'published',
        capacity: 30,
        price: 75,
        currency: 'USD',
        organizerId: 'admin_001',
        organizerName: 'Administrador Dueño',
        image: 'https://images.unsplash.com/photo-1514525253440-b393452e8d26?w=800',
        invitedUsers: ['user_001'],
        accessTokens: ['VIP_PLATINUM_2026'],
        attendees: [],
        sales: { total: 5, available: 25 },
        stats: { views: 50, likes: 12, shares: 2 },
        createdAt: '2026-03-10T00:00:00Z',
        allowRefunds: false
      }
    ];
  }
}

export const EventsService = new EventsServiceClass();
