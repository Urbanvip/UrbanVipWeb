import { Storage } from './storage';
import { Utils, simulateNetworkDelay } from './helpers';
import { AuthService } from './auth';
import type { Transaction, PaymentMethod } from '@/types';

class PaymentsServiceClass {
  // Process payment
  async processPayment(amount: number, currency: string, method: string, details: Record<string, string>): Promise<Transaction> {
    await simulateNetworkDelay(500, 1000);
    
    // Simulate payment processing
    const success = Math.random() > 0.1; // 90% success rate
    
    const transaction: Transaction = {
      id: Utils.generateId(),
      userId: AuthService.currentUser?.id || '',
      amount,
      currency,
      method,
      status: success ? 'completed' : 'failed',
      details,
      timestamp: new Date().toISOString(),
      reference: Utils.generateToken(12).toUpperCase()
    };
    
    const transactions = Storage.get<Transaction[]>('transactions') || [];
    transactions.push(transaction);
    Storage.set('transactions', transactions);
    
    if (!success) {
      throw new Error('Error procesando el pago. Intente nuevamente.');
    }
    
    AuthService.logActivity('payment_processed', { transactionId: transaction.id, amount });
    
    return transaction;
  }
  
  // Get user transactions
  getUserTransactions(userId: string | null = null): Transaction[] {
    const targetUserId = userId || AuthService.currentUser?.id;
    if (!targetUserId) return [];
    
    const transactions = Storage.get<Transaction[]>('transactions') || [];
    return transactions
      .filter(t => t.userId === targetUserId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }
  
  // Get all transactions (admin)
  getAllTransactions(): Transaction[] {
    if (!AuthService.hasRole(['admin', 'developer'])) {
      throw new Error('No autorizado');
    }
    
    return Storage.get<Transaction[]>('transactions') || [];
  }
  
  // Simulate payment methods
  getPaymentMethods(): PaymentMethod[] {
    return [
      {
        id: 'pago_movil',
        name: 'Pago Móvil',
        description: 'Transferencia rápida Venezuela',
        icon: '📱',
        fields: ['bank', 'phone', 'cedula']
      },
      {
        id: 'transferencia',
        name: 'Transferencia Bancaria',
        description: 'Transferencia a cuenta corriente',
        icon: '🏦',
        fields: ['bank', 'accountNumber', 'reference']
      },
      {
        id: 'wallet',
        name: 'UrbanVIP Wallet',
        description: 'Saldo disponible: $0.00',
        icon: '💎',
        fields: []
      }
    ];
  }
  
  // Get total revenue
  getTotalRevenue(): number {
    const transactions = Storage.get<Transaction[]>('transactions') || [];
    return transactions
      .filter(t => t.status === 'completed')
      .reduce((sum, t) => sum + t.amount, 0);
  }
  
  // Get revenue by event
  getRevenueByEvent(eventId: string): number {
    // This would need to link transactions to tickets to events
    // For now, return 0 as placeholder
    return 0;
  }
}

export const PaymentsService = new PaymentsServiceClass();
