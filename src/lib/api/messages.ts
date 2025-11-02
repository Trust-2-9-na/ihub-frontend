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







// =====================================================
//                    HELPER FUNCTIONS
// =====================================================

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

















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                              SYSTEM ADMIN API                                *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// System Admin Message Management APIs
export const systemAdminMessageApi = {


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
















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                           OPERATIONS ADMIN API                               *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Operations Admin Message Management APIs
export const operationsAdminMessageApi = {


  // GET /api/admin/messages/conversations - Get all conversations (admin view)
  async getAllConversations(): Promise<MessageApiResponse<Conversation[]>> {
    const response = await apiClient.get<any>('/api/admin/messages/conversations');
    
    if (response.success && response.data) {
      const conversations = Array.isArray(response.data) 
        ? response.data.map(transformConversationData)
        : (response.data.conversations || []).map(transformConversationData);
      
      return {
        success: true,
        data: conversations,
        message: response.message || 'All conversations retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },






  // GET /api/admin/messages/stats - Get system-wide message statistics
  async getSystemMessageStats(): Promise<MessageApiResponse<MessageStats>> {
    return apiClient.get<MessageStats>('/api/admin/messages/stats');
  },





  // DELETE /api/admin/messages/{messageId} - Delete any message (admin override)
  async deleteAnyMessage(messageId: string): Promise<MessageApiResponse<void>> {
    return apiClient.delete<void>(`/api/admin/messages/${messageId}`);
  },





  // PUT /api/admin/messages/{messageId} - Edit any message (admin override)
  async editAnyMessage(messageId: string, content: string): Promise<MessageApiResponse<Message>> {
    const response = await apiClient.put<any>(`/api/admin/messages/${messageId}`, { content });
    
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





  // GET /api/admin/messages/search - Search messages across all conversations
  async searchMessages(query: string, filters?: MessageFilters): Promise<MessageApiResponse<Message[]>> {
    const queryParams = new URLSearchParams({ q: query });
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/admin/messages/search${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    
    if (response.success && response.data) {
      const messages = Array.isArray(response.data) 
        ? response.data.map(transformMessageData)
        : (response.data.messages || []).map(transformMessageData);
      
      return {
        success: true,
        data: messages,
        message: response.message || 'Messages searched successfully',
        status: response.status
      };
    }
    
    return response;
  },
};
















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                                STUDENT API                                   *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Student Message Management APIs
export const studentMessageApi = {


  // GET /api/student/messages/conversations - Get student conversations
  async getStudentConversations(): Promise<MessageApiResponse<Conversation[]>> {
    const response = await apiClient.get<any>('/api/student/messages/conversations');
    
    if (response.success && response.data) {
      const conversations = Array.isArray(response.data) 
        ? response.data.map(transformConversationData)
        : (response.data.conversations || []).map(transformConversationData);
      
      return {
        success: true,
        data: conversations,
        message: response.message || 'Student conversations retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },





  // GET /api/student/messages/conversations/{conversationId}/messages - Get messages for student conversation
  async getStudentMessages(conversationId: string, filters?: MessageFilters): Promise<MessageApiResponse<Message[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/student/messages/conversations/${conversationId}/messages${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    
    if (response.success && response.data) {
      const messages = Array.isArray(response.data) 
        ? response.data.map(transformMessageData)
        : (response.data.messages || []).map(transformMessageData);
      
      return {
        success: true,
        data: messages,
        message: response.message || 'Student messages retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },





  // POST /api/student/messages/send - Send message as student
  async sendStudentMessage(data: CreateMessageRequest): Promise<MessageApiResponse<Message>> {
    console.log('🚀 Sending student message with data:', data);
    
    try {
      const response = await apiClient.post<any>('/api/student/messages/send', data);
      console.log('📥 Send student message response:', response);
      
      if (response.success && response.data) {
        const transformedMessage = transformMessageData(response.data);
        console.log('✨ Transformed sent student message:', transformedMessage);
        
        return {
          success: true,
          data: transformedMessage,
          message: response.data.message || 'Student message sent successfully',
          status: response.data.status_code || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to send student message',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error sending student message:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to send student message',
        status: 500
      };
    }
  },





  // PUT /api/student/messages/{messageId}/read - Mark student message as read
  async markStudentMessageAsRead(messageId: string): Promise<MessageApiResponse<void>> {
    return apiClient.put<void>(`/api/student/messages/${messageId}/read`, {});
  },


};


















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                                 MENTOR API                                   *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Mentor Message Management APIs
export const mentorMessageApi = {

  // GET /api/mentor/messages/conversations - Get mentor conversations
  async getMentorConversations(): Promise<MessageApiResponse<Conversation[]>> {
    const response = await apiClient.get<any>('/api/mentor/messages/conversations');
    
    if (response.success && response.data) {
      const conversations = Array.isArray(response.data) 
        ? response.data.map(transformConversationData)
        : (response.data.conversations || []).map(transformConversationData);
      
      return {
        success: true,
        data: conversations,
        message: response.message || 'Mentor conversations retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },





  // GET /api/mentor/messages/conversations/{conversationId}/messages - Get messages for mentor conversation
  async getMentorMessages(conversationId: string, filters?: MessageFilters): Promise<MessageApiResponse<Message[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/mentor/messages/conversations/${conversationId}/messages${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    
    if (response.success && response.data) {
      const messages = Array.isArray(response.data) 
        ? response.data.map(transformMessageData)
        : (response.data.messages || []).map(transformMessageData);
      
      return {
        success: true,
        data: messages,
        message: response.message || 'Mentor messages retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },






  // POST /api/mentor/messages/send - Send message as mentor
  async sendMentorMessage(data: CreateMessageRequest): Promise<MessageApiResponse<Message>> {
    console.log('🚀 Sending mentor message with data:', data);
    
    try {
      const response = await apiClient.post<any>('/api/mentor/messages/send', data);
      console.log('📥 Send mentor message response:', response);
      
      if (response.success && response.data) {
        const transformedMessage = transformMessageData(response.data);
        console.log('✨ Transformed sent mentor message:', transformedMessage);
        
        return {
          success: true,
          data: transformedMessage,
          message: response.data.message || 'Mentor message sent successfully',
          status: response.data.status_code || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to send mentor message',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error sending mentor message:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to send mentor message',
        status: 500
      };
    }
  },







  // PUT /api/mentor/messages/{messageId}/read - Mark mentor message as read
  async markMentorMessageAsRead(messageId: string): Promise<MessageApiResponse<void>> {
    return apiClient.put<void>(`/api/mentor/messages/${messageId}/read`, {});
  },

};

















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                                SUPERVISOR API                                *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Supervisor Message Management APIs
export const supervisorMessageApi = {

  // GET /api/supervisor/messages/conversations - Get supervisor conversations
  async getSupervisorConversations(): Promise<MessageApiResponse<Conversation[]>> {
    const response = await apiClient.get<any>('/api/supervisor/messages/conversations');
    
    if (response.success && response.data) {
      const conversations = Array.isArray(response.data) 
        ? response.data.map(transformConversationData)
        : (response.data.conversations || []).map(transformConversationData);
      
      return {
        success: true,
        data: conversations,
        message: response.message || 'Supervisor conversations retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },





  // GET /api/supervisor/messages/conversations/{conversationId}/messages - Get messages for supervisor conversation
  async getSupervisorMessages(conversationId: string, filters?: MessageFilters): Promise<MessageApiResponse<Message[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/supervisor/messages/conversations/${conversationId}/messages${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    
    if (response.success && response.data) {
      const messages = Array.isArray(response.data) 
        ? response.data.map(transformMessageData)
        : (response.data.messages || []).map(transformMessageData);
      
      return {
        success: true,
        data: messages,
        message: response.message || 'Supervisor messages retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },





  // POST /api/supervisor/messages/send - Send message as supervisor
  async sendSupervisorMessage(data: CreateMessageRequest): Promise<MessageApiResponse<Message>> {
    console.log('🚀 Sending supervisor message with data:', data);
    
    try {
      const response = await apiClient.post<any>('/api/supervisor/messages/send', data);
      console.log('📥 Send supervisor message response:', response);
      
      if (response.success && response.data) {
        const transformedMessage = transformMessageData(response.data);
        console.log('✨ Transformed sent supervisor message:', transformedMessage);
        
        return {
          success: true,
          data: transformedMessage,
          message: response.data.message || 'Supervisor message sent successfully',
          status: response.data.status_code || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to send supervisor message',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error sending supervisor message:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to send supervisor message',
        status: 500
      };
    }
  },





  // PUT /api/supervisor/messages/{messageId}/read - Mark supervisor message as read
  async markSupervisorMessageAsRead(messageId: string): Promise<MessageApiResponse<void>> {
    return apiClient.put<void>(`/api/supervisor/messages/${messageId}/read`, {});
  },
};








// =====================================================
//                    LEGACY EXPORTS
// =====================================================
// For backward compatibility, if other parts of the application still expect these names
export const messageApi = systemAdminMessageApi;
