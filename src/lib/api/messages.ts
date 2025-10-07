import { apiClient } from './apiClient';
import { 
  Message, 
  Conversation, 
  CreateMessageRequest, 
  CreateConversationRequest,
  MessageFilters, 
  MessageStats,
  MessageApiResponse,
  TypingIndicator
} from '../../types/message';

// Helper function to transform backend message data to frontend format
const transformMessageData = (backendMessage: any): Message => {
  console.log('🔄 Transforming individual message:', backendMessage);
  
  const transformed = {
    id: backendMessage.message_id?.toString() || backendMessage.id?.toString() || '',
    senderId: backendMessage.sender_id?.toString() || backendMessage.senderId?.toString() || '',
    senderName: backendMessage.sender_name || backendMessage.senderName || '',
    senderAvatar: backendMessage.sender_avatar || backendMessage.senderAvatar,
    recipientId: backendMessage.recipient_id?.toString() || backendMessage.recipientId?.toString() || '',
    recipientName: backendMessage.recipient_name || backendMessage.recipientName || '',
    recipientAvatar: backendMessage.recipient_avatar || backendMessage.recipientAvatar,
    content: backendMessage.content || '',
    type: backendMessage.type || 'text',
    status: backendMessage.status || 'sent',
    timestamp: backendMessage.timestamp || backendMessage.created_at || backendMessage.createdAt || '',
    conversationId: backendMessage.conversation_id?.toString() || backendMessage.conversationId?.toString() || '',
    replyTo: backendMessage.reply_to?.toString() || backendMessage.replyTo?.toString(),
    attachments: backendMessage.attachments || [],
    isEdited: backendMessage.is_edited || backendMessage.isEdited || false,
    editedAt: backendMessage.edited_at || backendMessage.editedAt,
    reactions: backendMessage.reactions || [],
  };
  
  console.log('✨ Transformed message:', transformed);
  return transformed;
};

// Helper function to transform backend conversation data to frontend format
const transformConversationData = (backendConversation: any): Conversation => {
  console.log('🔄 Transforming individual conversation:', backendConversation);
  
  const transformed = {
    id: backendConversation.conversation_id?.toString() || backendConversation.id?.toString() || '',
    participants: backendConversation.participants || [],
    lastMessage: backendConversation.last_message ? transformMessageData(backendConversation.last_message) : undefined,
    unreadCount: backendConversation.unread_count || backendConversation.unreadCount || 0,
    isArchived: backendConversation.is_archived || backendConversation.isArchived || false,
    isPinned: backendConversation.is_pinned || backendConversation.isPinned || false,
    createdAt: backendConversation.created_at || backendConversation.createdAt || '',
    updatedAt: backendConversation.updated_at || backendConversation.updatedAt || '',
    type: backendConversation.type || 'direct',
    name: backendConversation.name,
    description: backendConversation.description,
    avatar: backendConversation.avatar,
  };
  
  console.log('✨ Transformed conversation:', transformed);
  return transformed;
};

// Message APIs
export const messageApi = {
  // GET /api/messages/conversations - Get all conversations
  async getConversations(): Promise<MessageApiResponse<Conversation[]>> {
    const response = await apiClient.get<any>('/api/messages/conversations');
    
    if (response.success && response.data) {
      const conversations = Array.isArray(response.data) 
        ? response.data.map(transformConversationData)
        : (response.data.conversations || []).map(transformConversationData);
      
      return {
        success: true,
        data: conversations,
        message: response.message || 'Conversations retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // GET /api/messages/conversations/{conversationId}/messages - Get messages for a conversation
  async getMessages(conversationId: string, filters?: MessageFilters): Promise<MessageApiResponse<Message[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/messages/conversations/${conversationId}/messages${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    
    if (response.success && response.data) {
      const messages = Array.isArray(response.data) 
        ? response.data.map(transformMessageData)
        : (response.data.messages || []).map(transformMessageData);
      
      return {
        success: true,
        data: messages,
        message: response.message || 'Messages retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // POST /api/messages/send - Send a new message
  async sendMessage(data: CreateMessageRequest): Promise<MessageApiResponse<Message>> {
    console.log('🚀 Sending message with data:', data);
    
    try {
      const response = await apiClient.post<any>('/api/messages/send', data);
      console.log('📥 Send message response:', response);
      
      if (response.success && response.data) {
        const transformedMessage = transformMessageData(response.data);
        console.log('✨ Transformed sent message:', transformedMessage);
        
        return {
          success: true,
          data: transformedMessage,
          message: response.data.message || 'Message sent successfully',
          status: response.data.status_code || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to send message',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error sending message:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to send message',
        status: 500
      };
    }
  },

  // POST /api/messages/conversations - Create a new conversation
  async createConversation(data: CreateConversationRequest): Promise<MessageApiResponse<Conversation>> {
    console.log('🚀 Creating conversation with data:', data);
    
    try {
      const response = await apiClient.post<any>('/api/messages/conversations', data);
      console.log('📥 Create conversation response:', response);
      
      if (response.success && response.data) {
        const transformedConversation = transformConversationData(response.data);
        console.log('✨ Transformed created conversation:', transformedConversation);
        
        return {
          success: true,
          data: transformedConversation,
          message: response.data.message || 'Conversation created successfully',
          status: response.data.status_code || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to create conversation',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error creating conversation:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create conversation',
        status: 500
      };
    }
  },

  // PUT /api/messages/{messageId}/read - Mark message as read
  async markAsRead(messageId: string): Promise<MessageApiResponse<void>> {
    return apiClient.put<void>(`/api/messages/${messageId}/read`, {});
  },

  // PUT /api/messages/conversations/{conversationId}/read - Mark all messages in conversation as read
  async markConversationAsRead(conversationId: string): Promise<MessageApiResponse<void>> {
    return apiClient.put<void>(`/api/messages/conversations/${conversationId}/read`, {});
  },

  // DELETE /api/messages/{messageId} - Delete a message
  async deleteMessage(messageId: string): Promise<MessageApiResponse<void>> {
    return apiClient.delete<void>(`/api/messages/${messageId}`);
  },

  // PUT /api/messages/{messageId} - Edit a message
  async editMessage(messageId: string, content: string): Promise<MessageApiResponse<Message>> {
    const response = await apiClient.put<any>(`/api/messages/${messageId}`, { content });
    
    if (response.success && response.data) {
      return {
        success: true,
        data: transformMessageData(response.data),
        message: response.message || 'Message edited successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // POST /api/messages/{messageId}/reactions - Add reaction to message
  async addReaction(messageId: string, emoji: string): Promise<MessageApiResponse<void>> {
    return apiClient.post<void>(`/api/messages/${messageId}/reactions`, { emoji });
  },

  // DELETE /api/messages/{messageId}/reactions/{reactionId} - Remove reaction from message
  async removeReaction(messageId: string, reactionId: string): Promise<MessageApiResponse<void>> {
    return apiClient.delete<void>(`/api/messages/${messageId}/reactions/${reactionId}`);
  },

  // GET /api/messages/stats - Get message statistics
  async getMessageStats(): Promise<MessageApiResponse<MessageStats>> {
    return apiClient.get<MessageStats>('/api/messages/stats');
  },

  // POST /api/messages/typing - Send typing indicator
  async sendTypingIndicator(conversationId: string): Promise<MessageApiResponse<void>> {
    return apiClient.post<void>('/api/messages/typing', { conversationId });
  },
};
