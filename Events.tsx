import { useState, useEffect } from 'react';
import { AuthService } from '@/services/auth';
import { EventsService } from '@/services/events';
import { TicketsService } from '@/services/tickets';
import { PaymentsService } from '@/services/payments';
import { Toast, Loading } from '@/services/helpers';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Modal } from '@/components/Modal';
import { Search, Plus, Heart, MapPin } from 'lucide-react';

export function Events() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    visibility: ''
  });
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('pago_movil');

  useEffect(() => {
    if (!AuthService.init()) {
      window.location.hash = '#/auth';
    }
  }, []);

  const events = EventsService.getEvents(filters);
  
  const handleSearch = (value: string) => {
    setFilters(prev => ({ ...prev, search: value }));
  };

  const handleCategory = (value: string) => {
    setFilters(prev => ({ ...prev, category: value }));
  };

  const handleVisibility = (value: string) => {
    setFilters(prev => ({ ...prev, visibility: value }));
  };

  const resetFilters = () => {
    setFilters({ search: '', category: '', visibility: '' });
  };

  const buyTicket = async (eventId: string) => {
    const event = EventsService.getEvent(eventId);
    if (!event) return;

    // Check if user already has a ticket
    const userTickets = TicketsService.getUserTickets();
    const existingTicket = userTickets.find(t => t.eventId === eventId);
    if (existingTicket) {
      Toast.warning('Ya tienes una entrada para este evento');
      return;
    }

    setSelectedEvent(eventId);
    setShowPaymentModal(true);
  };

  const processPayment = async () => {
    if (!selectedEvent) return;

    Loading.show();
    try {
      const event = EventsService.getEvent(selectedEvent);
      if (!event) throw new Error('Evento no encontrado');

      // Process payment
      await PaymentsService.processPayment(
        event.price,
        event.currency,
        paymentMethod,
        { method: paymentMethod }
      );

      // Create ticket
      await TicketsService.createTicket(
        selectedEvent,
        AuthService.currentUser!.id,
        { method: paymentMethod, status: 'completed' }
      );

      Toast.success('¡Entrada comprada exitosamente!');
      setShowPaymentModal(false);
      setSelectedEvent(null);
    } catch (error: any) {
      Toast.error(error.message);
    } finally {
      Loading.hide();
    }
  };

  const likeEvent = async (eventId: string) => {
    await EventsService.likeEvent(eventId);
    Toast.success('¡Te gusta este evento!');
  };

  const getVisibilityBadge = (visibility: string) => {
    const badges: Record<string, { class: string; label: string }> = {
      public: { class: 'badge-purple', label: 'Público' },
      private: { class: 'badge-gold', label: 'Privado' },
      hidden: { class: '', label: 'Oculto' },
      ultra: { class: '', label: 'Ultra' }
    };
    const badge = badges[visibility] || badges.public;
    return (
      <span 
        className={`badge ${badge.class}`}
        style={visibility === 'hidden' ? { background: 'rgba(139, 92, 246, 0.3)', color: 'var(--purple-glow)', border: '1px solid var(--purple-primary)' } : 
               visibility === 'ultra' ? { background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.3), rgba(139, 92, 246, 0.2))', color: 'var(--gold-primary)', border: '1px solid var(--gold-primary)' } : {}}
      >
        {badge.label}
      </span>
    );
  };

  return (
    <div className="app-container">
      <Sidebar collapsed={sidebarCollapsed} currentRoute="#/events" />
      <div className={`main-content ${sidebarCollapsed ? 'expanded' : ''}`}>
        <Navbar title="Eventos" onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        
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
                Descubre Eventos
              </h1>
              <p style={{ color: 'var(--text-secondary)' }}>
                Explora experiencias exclusivas seleccionadas para ti
              </p>
            </div>
            
            {AuthService.hasPermission('create_events') && (
              <button className="btn btn-primary">
                <Plus size={18} /> Crear Evento
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="glass-card" style={{ padding: '20px', marginBottom: '24px' }}>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '2fr 1fr 1fr auto', 
              gap: '16px', 
              alignItems: 'end' 
            }}>
              <div>
                <label className="form-label">
                  <Search size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                  Buscar
                </label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Nombre, ubicación..." 
                  value={filters.search}
                  onChange={e => handleSearch(e.target.value)}
                />
              </div>
              
              <div>
                <label className="form-label">Categoría</label>
                <select 
                  className="form-input" 
                  value={filters.category}
                  onChange={e => handleCategory(e.target.value)}
                >
                  <option value="">Todas</option>
                  <option value="fiesta">Fiesta</option>
                  <option value="gastronomia">Gastronomía</option>
                  <option value="musica">Música</option>
                  <option value="arte">Arte</option>
                  <option value="exclusivo">Exclusivo</option>
                </select>
              </div>

              <div>
                <label className="form-label">Visibilidad</label>
                <select 
                  className="form-input" 
                  value={filters.visibility}
                  onChange={e => handleVisibility(e.target.value)}
                >
                  <option value="">Todas</option>
                  <option value="public">Público</option>
                  <option value="private">Privado</option>
                  <option value="hidden">Oculto</option>
                </select>
              </div>

              <button onClick={resetFilters} className="btn btn-secondary">Limpiar</button>
            </div>
          </div>

          {/* Events Grid */}
          <div className="grid grid-3">
            {events.length > 0 ? events.map(event => {
              const userTickets = TicketsService.getUserTickets();
              const hasTicket = userTickets.some(t => t.eventId === event.id);
              
              return (
                <div 
                  key={event.id}
                  className="glass-card event-card hover-lift" 
                  style={{ overflow: 'hidden' }}
                >
                  <div style={{ 
                    height: '180px', 
                    background: `linear-gradient(135deg, ${event.visibility === 'ultra' ? 'var(--purple-dark), var(--bg-deep)' : 'rgba(255,255,255,0.05), rgba(255,255,255,0.02)'})`, 
                    position: 'relative', 
                    overflow: 'hidden' 
                  }}>
                    {event.image && (
                      <img 
                        src={event.image} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} 
                        alt={event.title}
                      />
                    )}
                    <div style={{ 
                      position: 'absolute', 
                      top: 0, 
                      left: 0, 
                      width: '100%', 
                      height: '100%', 
                      background: 'linear-gradient(180deg, transparent, rgba(10,10,15,0.9))' 
                    }}></div>
                    <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
                      {getVisibilityBadge(event.visibility)}
                    </div>
                    <div style={{ position: 'absolute', bottom: '12px', left: '12px' }}>
                      <div style={{ 
                        fontSize: '0.8rem', 
                        color: 'var(--purple-glow)', 
                        fontWeight: 600 
                      }}>
                        {new Date(event.date).toLocaleDateString('es-ES', {day: '2-digit', month: 'short'}).toUpperCase()}
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '20px' }}>
                    <h3 style={{ 
                      fontFamily: "'Space Grotesk', sans-serif", 
                      fontSize: '1.2rem', 
                      marginBottom: '8px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {event.title}
                    </h3>
                    <p style={{ 
                      color: 'var(--text-secondary)', 
                      fontSize: '0.9rem', 
                      marginBottom: '12px',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {event.description}
                    </p>
                    
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      paddingTop: '12px', 
                      borderTop: '1px solid var(--glass-border)' 
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '6px', 
                        color: 'var(--text-muted)', 
                        fontSize: '0.85rem' 
                      }}>
                        <MapPin size={14} /> {event.location}
                      </div>
                      <div style={{ fontWeight: 700, color: 'var(--gold-primary)', fontSize: '1.1rem' }}>
                        ${event.price}
                      </div>
                    </div>

                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      marginTop: '12px', 
                      fontSize: '0.8rem', 
                      color: 'var(--text-muted)' 
                    }}>
                      <span>{event.sales.available} disponibles</span>
                      <span>por {event.organizerName}</span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                      {hasTicket ? (
                        <div className="btn btn-gold" style={{ flex: 1, cursor: 'default' }}>
                          ✓ Ya tienes entrada
                        </div>
                      ) : event.sales.available > 0 ? (
                        <button 
                          onClick={() => buyTicket(event.id)} 
                          className="btn btn-primary"
                          style={{ flex: 1 }}
                        >
                          Comprar Entrada
                        </button>
                      ) : (
                        <div className="btn btn-secondary" style={{ flex: 1, cursor: 'not-allowed' }}>
                          Agotado
                        </div>
                      )}
                      <button 
                        onClick={() => likeEvent(event.id)}
                        className="btn btn-secondary"
                        style={{ padding: '12px' }}
                      >
                        <Heart size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="glass-card" style={{ gridColumn: '1 / -1', padding: '60px', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
                <h3 style={{ marginBottom: '8px' }}>No se encontraron eventos</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Intenta ajustar tus filtros o vuelve más tarde</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Comprar Entrada"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowPaymentModal(false)}>
              Cancelar
            </button>
            <button className="btn btn-primary" onClick={processPayment}>
              Confirmar Pago
            </button>
          </>
        }
      >
        <div>
          <p style={{ marginBottom: '16px' }}>Selecciona tu método de pago:</p>
          {PaymentsService.getPaymentMethods().map(method => (
            <div 
              key={method.id}
              onClick={() => setPaymentMethod(method.id)}
              style={{ 
                padding: '16px', 
                border: `1px solid ${paymentMethod === method.id ? 'var(--purple-primary)' : 'var(--glass-border)'}`, 
                borderRadius: '12px', 
                marginBottom: '12px',
                cursor: 'pointer',
                background: paymentMethod === method.id ? 'rgba(139, 92, 246, 0.1)' : 'transparent'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '1.5rem' }}>{method.icon}</span>
                <div>
                  <div style={{ fontWeight: 600 }}>{method.name}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{method.description}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
