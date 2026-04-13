import { Storage } from './storage';
import { Utils, Toast, simulateNetworkDelay } from './helpers';
import type { User, ActivityLog } from '@/types';

class AuthServiceClass {
  currentUser: User | null = null;
  
  // Initialize auth state
  init(): boolean {
    const user = Storage.get<User>('currentUser');
    if (user) {
      this.currentUser = user;
      return true;
    }
    return false;
  }
  
  // Login
  async login(email: string, password: string): Promise<User> {
    await simulateNetworkDelay();
    
    const users = Storage.get<User[]>('users') || this.getDefaultUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
      throw new Error('Credenciales inválidas');
    }
    
    if (user.status === 'banned') {
      throw new Error('Tu cuenta ha sido suspendida');
    }
    
    if (user.status === 'suspended') {
      throw new Error('Tu cuenta está temporalmente suspendida');
    }
    
    this.currentUser = { ...user, password: undefined };
    Storage.set('currentUser', this.currentUser, 86400); // 24 hours
    
    // Log activity
    this.logActivity('login', { timestamp: new Date().toISOString() });
    
    return this.currentUser;
  }
  
  // Register
  async register(userData: Partial<User> & { password: string }): Promise<User> {
    await simulateNetworkDelay();
    
    const users = Storage.get<User[]>('users') || this.getDefaultUsers();
    
    // Validations
    if (users.find(u => u.email === userData.email)) {
      throw new Error('El email ya está registrado');
    }
    
    if (users.find(u => u.username === userData.username)) {
      throw new Error('El username ya está en uso');
    }
    
    if (users.find(u => u.cedula === userData.cedula)) {
      throw new Error('La cédula ya está registrada');
    }
    
    const newUser: User = {
      id: Utils.generateId(),
      email: userData.email!,
      username: userData.username!,
      fullName: userData.fullName!,
      password: userData.password,
      role: 'user',
      status: 'active',
      reputation: 100,
      badges: ['newbie'],
      ranking: 0,
      followers: [],
      following: [],
      phone: userData.phone || '',
      cedula: userData.cedula || '',
      age: userData.age || 18,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      profile: {
        avatar: null,
        cover: null,
        bio: '',
        location: ''
      },
      stats: {
        eventsAttended: 0,
        eventsOrganized: 0,
        ticketsBought: 0,
        ticketsSold: 0
      }
    };
    
    users.push(newUser);
    Storage.set('users', users);
    
    // Auto login
    this.currentUser = { ...newUser, password: undefined };
    Storage.set('currentUser', this.currentUser, 86400);
    
    return this.currentUser;
  }
  
  // Logout
  logout(): void {
    this.logActivity('logout', { timestamp: new Date().toISOString() });
    this.currentUser = null;
    Storage.remove('currentUser');
    window.location.hash = '#/auth';
  }
  
  // Check permissions
  hasRole(roles: string | string[]): boolean {
    if (!this.currentUser) return false;
    if (Array.isArray(roles)) {
      return roles.includes(this.currentUser.role);
    }
    return this.currentUser.role === roles;
  }
  
  hasPermission(permission: string): boolean {
    if (!this.currentUser) return false;
    
    const permissions: Record<string, string[]> = {
      user: ['view_events', 'buy_tickets', 'edit_profile', 'request_refund', 'file_complaint', 'submit_report'],
      organizer: ['view_events', 'buy_tickets', 'edit_profile', 'create_events', 'manage_events', 'scan_qr', 'process_refunds'],
      provider: ['view_events', 'buy_tickets', 'edit_profile', 'manage_windows', 'process_sales'],
      staff: ['view_events', 'scan_qr', 'validate_tickets', 'view_attendees'],
      admin: ['*'],
      developer: ['*']
    };
    
    const userPerms = permissions[this.currentUser.role] || [];
    return userPerms.includes('*') || userPerms.includes(permission);
  }
  
  // Update user
  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    await simulateNetworkDelay();
    
    const users = Storage.get<User[]>('users') || [];
    const index = users.findIndex(u => u.id === userId);
    
    if (index === -1) throw new Error('Usuario no encontrado');
    
    users[index] = { ...users[index], ...updates };
    Storage.set('users', users);
    
    if (this.currentUser?.id === userId) {
      this.currentUser = { ...this.currentUser, ...updates };
      Storage.set('currentUser', this.currentUser, 86400);
    }
    
    return users[index];
  }
  
  // Get all users (admin only)
  getAllUsers(): User[] {
    if (!this.hasRole(['admin', 'developer'])) {
      throw new Error('No autorizado');
    }
    return Storage.get<User[]>('users') || [];
  }
  
  // Get user by ID
  getUserById(userId: string): User | undefined {
    const users = Storage.get<User[]>('users') || [];
    return users.find(u => u.id === userId);
  }
  
  // Suspend/Ban user
  async changeUserStatus(userId: string, status: 'active' | 'suspended' | 'banned', reason: string = ''): Promise<void> {
    if (!this.hasRole(['admin', 'developer'])) {
      throw new Error('No autorizado');
    }
    
    await this.updateUser(userId, { 
      status, 
      // @ts-ignore
      statusReason: reason,
      statusChangedAt: new Date().toISOString(),
      // @ts-ignore
      statusChangedBy: this.currentUser?.id
    });
    
    this.logActivity('user_status_change', { userId, status, reason });
  }
  
  // Log activity
  logActivity(action: string, data: Record<string, any>): void {
    const logs = Storage.get<ActivityLog[]>('activity_logs') || [];
    logs.push({
      id: Utils.generateId(),
      userId: this.currentUser?.id || 'anonymous',
      action,
      data,
      timestamp: new Date().toISOString(),
      ip: '127.0.0.1' // Simulated
    });
    Storage.set('activity_logs', logs);
  }
  
  // Get activity logs (admin/developer)
  getActivityLogs(filters: { userId?: string; action?: string; from?: string; to?: string } = {}): ActivityLog[] {
    if (!this.hasRole(['admin', 'developer'])) {
      throw new Error('No autorizado');
    }
    
    let logs = Storage.get<ActivityLog[]>('activity_logs') || [];
    
    if (filters.userId) {
      logs = logs.filter(l => l.userId === filters.userId);
    }
    if (filters.action) {
      logs = logs.filter(l => l.action === filters.action);
    }
    if (filters.from) {
      logs = logs.filter(l => new Date(l.timestamp) >= new Date(filters.from!));
    }
    if (filters.to) {
      logs = logs.filter(l => new Date(l.timestamp) <= new Date(filters.to!));
    }
    
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }
  
  // Default users for demo
  getDefaultUsers(): User[] {
    return [
      {
        id: 'admin_001',
        email: 'admin@urbanvip.com',
        password: 'admin123',
        username: 'admin',
        fullName: 'Administrador Dueño',
        role: 'admin',
        status: 'active',
        reputation: 1000,
        badges: ['owner', 'verified', 'platinum'],
        ranking: 1,
        phone: '04121234567',
        cedula: 'V12345678',
        age: 30,
        createdAt: '2024-01-01T00:00:00Z',
        followers: [],
        following: [],
        profile: { bio: 'Administrador del sistema', location: 'Caracas' },
        stats: { eventsAttended: 50, eventsOrganized: 100, ticketsBought: 20, ticketsSold: 500 }
      },
      {
        id: 'dev_001',
        email: 'dev@urbanvip.com',
        password: 'dev123',
        username: 'developer',
        fullName: 'Developer Master',
        role: 'developer',
        status: 'active',
        reputation: 1000,
        badges: ['developer', 'verified'],
        ranking: 2,
        phone: '04129876543',
        cedula: 'V87654321',
        age: 28,
        createdAt: '2024-01-01T00:00:00Z',
        followers: [],
        following: [],
        profile: { bio: 'Desarrollador', location: 'Caracas' },
        stats: { eventsAttended: 30, eventsOrganized: 10, ticketsBought: 15, ticketsSold: 50 }
      },
      {
        id: 'user_001',
        email: 'user@demo.com',
        password: 'user123',
        username: 'usuario_demo',
        fullName: 'Usuario Demo',
        role: 'user',
        status: 'active',
        reputation: 150,
        badges: ['verified'],
        ranking: 45,
        phone: '04145678901',
        cedula: 'V11111111',
        age: 25,
        createdAt: '2024-03-01T00:00:00Z',
        followers: [],
        following: [],
        profile: { bio: 'Amante de los eventos', location: 'Valencia' },
        stats: { eventsAttended: 10, eventsOrganized: 0, ticketsBought: 15, ticketsSold: 0 }
      },
      {
        id: 'org_001',
        email: 'organizer@demo.com',
        password: 'org123',
        username: 'organizador_demo',
        fullName: 'Organizador Demo',
        role: 'organizer',
        status: 'active',
        reputation: 300,
        badges: ['verified', 'organizer'],
        ranking: 12,
        phone: '04142345678',
        cedula: 'V22222222',
        age: 32,
        createdAt: '2024-02-15T00:00:00Z',
        followers: [],
        following: [],
        profile: { bio: 'Organizador de eventos', location: 'Caracas' },
        stats: { eventsAttended: 20, eventsOrganized: 15, ticketsBought: 10, ticketsSold: 200 }
      },
      {
        id: 'provider_001',
        email: 'provider@demo.com',
        password: 'prov123',
        username: 'proveedor_demo',
        fullName: 'Proveedor Demo',
        role: 'provider',
        status: 'active',
        reputation: 200,
        badges: ['verified', 'provider'],
        ranking: 25,
        phone: '04143456789',
        cedula: 'V33333333',
        age: 35,
        createdAt: '2024-02-20T00:00:00Z',
        followers: [],
        following: [],
        profile: { bio: 'Proveedor de servicios', location: 'Maracaibo' },
        stats: { eventsAttended: 5, eventsOrganized: 0, ticketsBought: 5, ticketsSold: 0 }
      }
    ];
  }
}

export const AuthService = new AuthServiceClass();
