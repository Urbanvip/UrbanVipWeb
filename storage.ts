// Local Storage Manager with TTL support
const PREFIX = 'urbanvip_';

export const Storage = {
  set<T>(key: string, value: T, ttl: number | null = null): void {
    const item = {
      value,
      created: Date.now(),
      ttl: ttl ? ttl * 1000 : null
    };
    localStorage.setItem(PREFIX + key, JSON.stringify(item));
  },
  
  get<T>(key: string): T | null {
    const item = localStorage.getItem(PREFIX + key);
    if (!item) return null;
    
    try {
      const parsed = JSON.parse(item);
      
      // Check TTL
      if (parsed.ttl && Date.now() - parsed.created > parsed.ttl) {
        this.remove(key);
        return null;
      }
      
      return parsed.value as T;
    } catch (e) {
      return null;
    }
  },
  
  remove(key: string): void {
    localStorage.removeItem(PREFIX + key);
  },
  
  clear(): void {
    Object.keys(localStorage)
      .filter(key => key.startsWith(PREFIX))
      .forEach(key => localStorage.removeItem(key));
  },
  
  // Session specific
  setSession<T>(key: string, value: T): void {
    sessionStorage.setItem(PREFIX + key, JSON.stringify(value));
  },
  
  getSession<T>(key: string): T | null {
    const item = sessionStorage.getItem(PREFIX + key);
    return item ? JSON.parse(item) as T : null;
  }
};

// Cache Manager
export const Cache = {
  data: new Map<string, { value: any; expiry: number }>(),
  
  set<T>(key: string, value: T, ttlMinutes: number = 5): void {
    this.data.set(key, {
      value,
      expiry: Date.now() + (ttlMinutes * 60 * 1000)
    });
  },
  
  get<T>(key: string): T | null {
    const item = this.data.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiry) {
      this.data.delete(key);
      return null;
    }
    
    return item.value as T;
  },
  
  invalidate(key: string): void {
    this.data.delete(key);
  },
  
  clear(): void {
    this.data.clear();
  }
};
