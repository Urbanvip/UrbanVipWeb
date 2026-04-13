// Tipos para UrbanVIP

export interface User {
  id: string;
  email: string;
  password?: string;
  username: string;
  fullName: string;
  role: 'user' | 'organizer' | 'provider' | 'staff' | 'admin' | 'developer';
  status: 'active' | 'suspended' | 'banned';
  reputation: number;
  badges: string[];
  ranking: number;
  phone: string;
  cedula: string;
  age: number;
  createdAt: string;
  lastLogin?: string;
  followers?: string[];
  following?: string[];
  profile?: {
    avatar?: string;
    cover?: string;
    bio?: string;
    location?: string;
  };
  stats?: {
    eventsAttended: number;
    eventsOrganized: number;
    ticketsBought: number;
    ticketsSold: number;
  };
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  category: string;
  visibility: 'public' | 'private' | 'hidden' | 'ultra';
  status: 'draft' | 'published' | 'cancelled';
  capacity: number;
  price: number;
  currency: string;
  organizerId: string;
  organizerName: string;
  image?: string;
  attendees?: Attendee[];
  sales: {
    total: number;
    available: number;
  };
  stats: {
    views: number;
    likes: number;
    shares: number;
  };
  createdAt: string;
  updatedAt?: string;
  invitedUsers?: string[];
  accessTokens?: string[];
  requiredRanking?: number;
  requiredBadge?: string;
  allowRefunds?: boolean;
  refundDeadline?: string;
}

export interface Attendee {
  userId: string;
  ticketId: string;
  status: 'confirmed' | 'expelled' | 'refunded';
  checkedIn: boolean;
  registeredAt: string;
  checkedInAt?: string;
  expelledReason?: string;
  expelledAt?: string;
  expelledBy?: string;
}

export interface Ticket {
  id: string;
  eventId: string;
  userId: string;
  eventTitle: string;
  eventDate: string;
  eventLocation: string;
  price: number;
  currency: string;
  status: 'active' | 'refunded' | 'cancelled';
  qrData: string;
  qrValidUntil: number;
  purchaseDate: string;
  paymentMethod: string;
  paymentStatus: 'pending' | 'completed' | 'failed';
  transferHistory: TransferRecord[];
  checkedIn: boolean;
  checkedInAt?: string;
  checkedInBy?: string;
  refundedAt?: string;
  refundedBy?: string;
  refundReason?: string;
  refundRequest?: RefundRequest;
}

export interface TransferRecord {
  from: string;
  to: string;
  date: string;
}

export interface RefundRequest {
  id: string;
  ticketId: string;
  userId: string;
  eventId: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionNote?: string;
}

// Chat Types - MODIFICADO PARA SOPORTE/REEMBOLSOS/QUEJAS
export type ChatType = 'refund' | 'complaint' | 'report' | 'support';

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: 'text' | 'system' | 'refund_request' | 'complaint_filed' | 'report_submitted';
  timestamp: string;
  read: boolean;
  metadata?: {
    ticketId?: string;
    eventId?: string;
    refundRequestId?: string;
    reportId?: string;
  };
}

export interface ChatConversation {
  id: string;
  user1: string;
  user2: string;
  createdAt: string;
  updatedAt?: string;
  lastMessage?: ChatMessage;
  unreadCount: number;
  chatType: ChatType;
  status: 'open' | 'closed' | 'resolved';
  subject?: string;
  relatedTicketId?: string;
  relatedEventId?: string;
  relatedRefundRequestId?: string;
}

export interface ChatConversationWithUser extends ChatConversation {
  otherUser?: {
    id: string;
    name: string;
    avatar?: string;
    role: string;
    status: string;
  };
}

export interface PaymentMethod {
  id: string;
  name: string;
  description: string;
  icon: string;
  fields: string[];
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  method: string;
  status: 'pending' | 'completed' | 'failed';
  details: Record<string, string>;
  timestamp: string;
  reference: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  data: Record<string, any>;
  timestamp: string;
  ip: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reportedId?: string;
  eventId?: string;
  type: 'user' | 'event' | 'ticket' | 'other';
  reason: string;
  description: string;
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  resolution?: string;
}

export interface Complaint {
  id: string;
  userId: string;
  subject: string;
  description: string;
  category: 'event' | 'payment' | 'technical' | 'other';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  createdAt: string;
  updatedAt?: string;
  assignedTo?: string;
  resolution?: string;
}
