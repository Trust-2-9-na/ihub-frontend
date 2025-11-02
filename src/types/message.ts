export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  recipientId: string;
  recipientName: string;
  recipientAvatar?: string;
  content: string;
  type: 'text' | 'file' | 'image' | 'system';
  status: 'sent' | 'delivered' | 'read';
  timestamp: string;
  conversationId: string;
  replyTo?: string;
  attachments?: MessageAttachment[];
  isEdited?: boolean;
  editedAt?: string;
  reactions?: MessageReaction[];
}

export interface MessageAttachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  thumbnailUrl?: string;
}

export interface MessageReaction {
  id: string;
  emoji: string;
  userId: string;
  userName: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  participants: ConversationParticipant[];
  lastMessage?: Message;
  unreadCount: number;
  isArchived: boolean;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  type: 'direct' | 'group';
  name?: string; // For group conversations
  description?: string; // For group conversations
  avatar?: string; // For group conversations
}

export interface ConversationParticipant {
  id: string;
  name: string;
  avatar?: string;
  role: 'admin' | 'member';
  joinedAt: string;
  lastSeen?: string;
  isOnline: boolean;
}

export interface CreateMessageRequest {
  recipientId: string;
  content: string;
  type: 'text' | 'file' | 'image';
  replyTo?: string;
  attachments?: File[];
}

export interface CreateConversationRequest {
  participantIds: string[];
  name?: string;
  description?: string;
  type: 'direct' | 'group';
}

export interface MessageFilters {
  conversationId?: string;
  search?: string;
  type?: 'text' | 'file' | 'image' | 'system';
  dateFrom?: string;
  dateTo?: string;
}

export interface MessageStats {
  totalMessages: number;
  unreadMessages: number;
  totalConversations: number;
  activeConversations: number;
}

export interface MessageApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  status?: number;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface TypingIndicator {
  userId: string;
  userName: string;
  conversationId: string;
  timestamp: string;
}
