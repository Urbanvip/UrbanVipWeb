import { useState, useEffect } from 'react';
import { AuthService } from '@/services/auth';
import { EventsService } from '@/services/events';
import { Toast, Utils } from '@/services/helpers';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Modal } from '@/components/Modal';
import { Plus, Calendar, MapPin, Edit2, Trash2, Check, X } from 'lucide-react';

export function MyEvents() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [events, setEvents] = useState<any[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  useEffect(() => {
    if (!AuthService.init()) {
      window.location.hash = '#/auth';
      return;
    }
    if (!AuthService.hasPermission('create_events')) {
      Toast.error('No tienes permiso para crear eventos');
      window.location.hash = '#/dashboard';
      return;
    }
    loadEvents();
  }, []);

  const loadEvents = () => {
    const allEvents = EventsService.getEvents({});
    const myEvents = allEvents.filter(e => e.organizerId === AuthService.currentUser?.id);
    setEvents(myEvents);
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      await EventsService.createEvent({
        title: formData.get('title') as string,
        description: formData.get('description') as string,
        date: formData.get('date') as string,
        location: formData.get('location') as string,
        category: formData.get('category') as string,
        visibility: formData.get('visibility') as any,
        capacity: parseInt(formData.get('capacity') as string),
        price: parseFloat(formData.get('price') as string),
        allowRefunds: formData.get('allowRefunds') === 'on'
      });
      Toast.success('Evento creado exitosamente');
      setShowCreateModal(false);
      loadEvents();
    } catch (error: any) {
      Toast.error(error.message);
    }
  };

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedEvent) return;

    const formData = new FormData(e.currentTarget);

    try {
      await EventsService.updateEvent(selectedEvent.id, {
        title: formData.get('title') as string,
        description: formData.get('description') as string,
        date: formData.get('date') as string,
        location: formData.get('location') as string,
        category: formData.get('category') as string,
        visibility: formData.get('visibility') as any,
        capacity: parseInt(formData.get('capacity') as string),
        price: parseFloat(formData.get('price') as string),
        allowRefunds: formData.get('allowRefunds') === 'on'
      });
      Toast.success('Evento actualizado');
      setShowEditModal(false);
      setSelectedEvent(null);
      loadEvents();
    } catch (error: any) {
      Toast.error(error.message);
    }
  };

  const handleDelete = async (eventId: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este evento?')) return;

    try {
      await EventsService.deleteEvent(eventId);
      Toast.success('Evento eliminado');
      loadEvents();
    } catch (error: any) {
      Toast.error(error.message);
    }
  };

  const openEditModal = (event: any) => {
    setSelectedEvent(event);
    setShowEditModal(true);
  };

  const getVisibilityLabel = (v: string) => {
    const labels: Record<string, string> = {
      public: 'Público',
      private: 'Privado',
      hidden: 'Oculto',
      ultra: 'Ultra'
    };
    return labels[v] || v;
  };

  return (
    <div className="app-container">
      <Sidebar collapsed={sidebarCollapsed} currentRoute="#/my-events" />
      <div className={`main-content ${sidebarCollapsed ? 'expanded' : ''}`}>
        <Navbar title="Mis Eventos" onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        
        <div className="page">
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '32px' 
          }}>
            <div>
              <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.8rem' }}>
                Mis Eventos
              </h1>
              <p style={{ color: 'var(--text-secondary)' }}>Gestiona tus eventos creados</p>
            </div>
            <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
              <Plus size={18} style={{ marginRight: '8px' }} /> Crear Evento
            </button>
          </div>

          {/* Events List */}
          <div className="grid grid-2">
            {events.length > 0 ? events.map(event => (
              <div key={event.id} className="glass-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", marginBottom: '4px' }}>{event.title}</h3>
                    <span className="badge badge-purple">{getVisibilityLabel(event.visibility)}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => openEditModal(event)} className="action-btn">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(event.id)} className="action-btn">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <p style={{ color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.6 }}>
                  {event.description}
                </p>

                <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  <span><Calendar size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> {Utils.formatDate(event.date)}</span>
                  <span><MapPin size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> {event.location}</span>
                </div>

                <div style={{ display: 'flex', gap: '16px', paddingTop: '16px', borderTop: '1px solid var(--glass-border)' }}>
                  <div style={{ flex: 1, textAlign: 'center', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                    <div style={{ fontWeight: 700, color: 'var(--purple-glow)' }}>${event.price}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Precio</div>
                  </div>
                  <div style={{ flex: 1, textAlign: 'center', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                    <div style={{ fontWeight: 700, color: 'var(--purple-glow)' }}>{event.sales.total}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Vendidas</div>
                  </div>
                  <div style={{ flex: 1, textAlign: 'center', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                    <div style={{ fontWeight: 700, color: 'var(--purple-glow)' }}>{event.sales.available}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Disponibles</div>
                  </div>
                </div>

                <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Reembolsos:</span>
                  {event.allowRefunds ? (
                    <span style={{ color: 'var(--success)', fontSize: '0.85rem' }}><Check size={14} /> Activados</span>
                  ) : (
                    <span style={{ color: 'var(--danger)', fontSize: '0.85rem' }}><X size={14} /> Desactivados</span>
                  )}
                </div>
              </div>
            )) : (
              <div className="glass-card" style={{ gridColumn: '1 / -1', padding: '60px', textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📅</div>
                <h3 style={{ marginBottom: '8px' }}>No tienes eventos</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                  Crea tu primer evento y comienza a vender entradas
                </p>
                <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
                  <Plus size={18} style={{ marginRight: '8px' }} /> Crear Evento
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Crear Nuevo Evento"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancelar</button>
            <button type="submit" form="create-event-form" className="btn btn-primary">Crear Evento</button>
          </>
        }
      >
        <form id="create-event-form" onSubmit={handleCreate}>
          <div className="form-group">
            <label className="form-label">Título *</label>
            <input type="text" name="title" className="form-input" required />
          </div>
          <div className="form-group">
            <label className="form-label">Descripción *</label>
            <textarea name="description" className="form-input" rows={3} required />
          </div>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Fecha y Hora *</label>
              <input type="datetime-local" name="date" className="form-input" required />
            </div>
            <div className="form-group">
              <label className="form-label">Ubicación *</label>
              <input type="text" name="location" className="form-input" required />
            </div>
          </div>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Categoría *</label>
              <select name="category" className="form-input" required>
                <option value="fiesta">Fiesta</option>
                <option value="gastronomia">Gastronomía</option>
                <option value="musica">Música</option>
                <option value="arte">Arte</option>
                <option value="exclusivo">Exclusivo</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Visibilidad *</label>
              <select name="visibility" className="form-input" required>
                <option value="public">Público</option>
                <option value="private">Privado</option>
                <option value="hidden">Oculto</option>
                <option value="ultra">Ultra</option>
              </select>
            </div>
          </div>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Capacidad *</label>
              <input type="number" name="capacity" className="form-input" min="1" defaultValue="100" required />
            </div>
            <div className="form-group">
              <label className="form-label">Precio (USD) *</label>
              <input type="number" name="price" className="form-input" min="0" step="0.01" defaultValue="0" required />
            </div>
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
              <input type="checkbox" name="allowRefunds" defaultChecked style={{ accentColor: 'var(--purple-primary)' }} />
              <span>Permitir reembolsos para este evento</span>
            </label>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => { setShowEditModal(false); setSelectedEvent(null); }}
        title="Editar Evento"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => { setShowEditModal(false); setSelectedEvent(null); }}>Cancelar</button>
            <button type="submit" form="edit-event-form" className="btn btn-primary">Guardar Cambios</button>
          </>
        }
      >
        {selectedEvent && (
          <form id="edit-event-form" onSubmit={handleEdit}>
            <div className="form-group">
              <label className="form-label">Título *</label>
              <input type="text" name="title" className="form-input" defaultValue={selectedEvent.title} required />
            </div>
            <div className="form-group">
              <label className="form-label">Descripción *</label>
              <textarea name="description" className="form-input" rows={3} defaultValue={selectedEvent.description} required />
            </div>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Fecha y Hora *</label>
                <input 
                  type="datetime-local" 
                  name="date" 
                  className="form-input" 
                  defaultValue={selectedEvent.date.slice(0, 16)} 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Ubicación *</label>
                <input type="text" name="location" className="form-input" defaultValue={selectedEvent.location} required />
              </div>
            </div>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Categoría *</label>
                <select name="category" className="form-input" defaultValue={selectedEvent.category} required>
                  <option value="fiesta">Fiesta</option>
                  <option value="gastronomia">Gastronomía</option>
                  <option value="musica">Música</option>
                  <option value="arte">Arte</option>
                  <option value="exclusivo">Exclusivo</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Visibilidad *</label>
                <select name="visibility" className="form-input" defaultValue={selectedEvent.visibility} required>
                  <option value="public">Público</option>
                  <option value="private">Privado</option>
                  <option value="hidden">Oculto</option>
                  <option value="ultra">Ultra</option>
                </select>
              </div>
            </div>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Capacidad *</label>
                <input type="number" name="capacity" className="form-input" min="1" defaultValue={selectedEvent.capacity} required />
              </div>
              <div className="form-group">
                <label className="form-label">Precio (USD) *</label>
                <input type="number" name="price" className="form-input" min="0" step="0.01" defaultValue={selectedEvent.price} required />
              </div>
            </div>
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <input type="checkbox" name="allowRefunds" defaultChecked={selectedEvent.allowRefunds} style={{ accentColor: 'var(--purple-primary)' }} />
                <span>Permitir reembolsos para este evento</span>
              </label>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
