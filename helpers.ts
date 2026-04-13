// Utility Functions

export const Utils = {
  // Generate unique ID
  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },
  
  // Format currency
  formatCurrency(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: currency
    }).format(amount);
  },
  
  // Format date
  formatDate(date: string | Date, format: 'short' | 'long' = 'short'): string {
    const d = new Date(date);
    const options: Intl.DateTimeFormatOptions = format === 'short' 
      ? { day: '2-digit', month: 'short', year: 'numeric' }
      : { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' };
    return d.toLocaleDateString('es-ES', options);
  },
  
  // Format relative time
  timeAgo(date: string | Date): string {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    
    const intervals: Record<string, number> = {
      año: 31536000,
      mes: 2592000,
      semana: 604800,
      día: 86400,
      hora: 3600,
      minuto: 60,
      segundo: 1
    };
    
    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / secondsInUnit);
      if (interval >= 1) {
        return `Hace ${interval} ${unit}${interval > 1 ? 's' : ''}`;
      }
    }
    return 'Justo ahora';
  },
  
  // Validate email
  isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },
  
  // Validate phone (Venezuela)
  isValidPhone(phone: string): boolean {
    return /^0(4(12|14|16|24|26)|2(12|3|4|5|6))\d{7}$/.test(phone);
  },
  
  // Validate Venezuelan ID
  isValidCedula(cedula: string): boolean {
    return /^[VE]\d{6,9}$/.test(cedula.toUpperCase());
  },
  
  // Debounce function
  debounce<T extends (...args: any[]) => void>(func: T, wait: number): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout;
    return function executedFunction(...args: Parameters<T>) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },
  
  // Deep clone
  deepClone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
  },
  
  // Get initials from name
  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  },
  
  // Generate QR Data
  generateQRData(ticketId: string, userId: string, timestamp: number): string {
    return btoa(`${ticketId}:${userId}:${timestamp}:${Math.random().toString(36).substr(2, 9)}`);
  },
  
  // Parse QR Data
  parseQRData(qrString: string): { ticketId: string; userId: string; timestamp: number; nonce: string } | null {
    try {
      const decoded = atob(qrString);
      const [ticketId, userId, timestamp, nonce] = decoded.split(':');
      return { ticketId, userId, timestamp: parseInt(timestamp), nonce };
    } catch (e) {
      return null;
    }
  },
  
  // Generate secure token
  generateToken(length: number = 32): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let token = '';
    for (let i = 0; i < length; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return token;
  }
};

// Toast Notifications
export const Toast = {
  container: null as HTMLElement | null,
  
  init(): void {
    this.container = document.getElementById('toast-container');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      this.container.style.cssText = 'position: fixed; top: 100px; right: 20px; z-index: 9998; display: flex; flex-direction: column; gap: 12px;';
      document.body.appendChild(this.container);
    }
  },
  
  show(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', duration: number = 3000): void {
    if (!this.container) this.init();
    if (!this.container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons: Record<string, string> = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };
    
    toast.innerHTML = `
      <span style="font-size: 1.2rem;">${icons[type]}</span>
      <span>${message}</span>
    `;
    
    this.container.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideIn 0.3s ease reverse';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },
  
  success(message: string): void { this.show(message, 'success'); },
  error(message: string): void { this.show(message, 'error'); },
  warning(message: string): void { this.show(message, 'warning'); },
  info(message: string): void { this.show(message, 'info'); }
};

// Loading State
export const Loading = {
  overlay: null as HTMLElement | null,
  
  init(): void {
    this.overlay = document.getElementById('loading-overlay');
    if (!this.overlay) {
      this.overlay = document.createElement('div');
      this.overlay.id = 'loading-overlay';
      this.overlay.className = 'hidden';
      this.overlay.innerHTML = '<div class="spinner"></div>';
      document.body.appendChild(this.overlay);
    }
  },
  
  show(): void {
    if (!this.overlay) this.init();
    if (this.overlay) this.overlay.classList.remove('hidden');
  },
  
  hide(): void {
    if (!this.overlay) this.init();
    if (this.overlay) this.overlay.classList.add('hidden');
  }
};

// Simulate network delay
export const simulateNetworkDelay = (min: number = 200, max: number = 500): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, min + Math.random() * (max - min)));
};
