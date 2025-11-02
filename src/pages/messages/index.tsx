import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import ProtectedRoute from '../../guards/ProtectedRoute';
import { messageApi } from '../../lib/api/messages';
import { Conversation, Message } from '../../types/message';
import { ConversationList, ChatInterface } from '../../components/messaging';
import Toast from '../../components/common/Toast';

import { Buttons } from '../../components/buttons/index';
export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Load conversations on component mount
  useEffect(() => {
    loadConversations();
  }, []);

  // Load messages when conversation is selected
  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  const loadConversations = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Loading conversations...');
      const response = await messageApi.getConversations();
      
      if (response.success && response.data) {
        console.log('✅ Conversations loaded successfully:', response.data);
        setConversations(response.data);
      } else {
        console.error('❌ Failed to load conversations:', response.message);
        setError(response.message || 'Failed to load conversations');
      }
    } catch (err) {
      console.error('❌ Error loading conversations:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while loading conversations');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    setMessagesLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Loading messages for conversation:', conversationId);
      const response = await messageApi.getMessages(conversationId);
      
      if (response.success && response.data) {
        console.log('✅ Messages loaded successfully:', response.data);
        setMessages(response.data);
        
        // Mark conversation as read
        await messageApi.markConversationAsRead(conversationId);
      } else {
        console.error('❌ Failed to load messages:', response.message);
        setError(response.message || 'Failed to load messages');
      }
    } catch (err) {
      console.error('❌ Error loading messages:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while loading messages');
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setError(null);
  };

  const handleSendMessage = async (content: string, type: 'text' | 'file' | 'image') => {
    if (!selectedConversation) return;

    try {
      console.log('🚀 Sending message:', { content, type });
      
      // For direct messages, find the recipient
      const recipientId = selectedConversation.type === 'direct' 
        ? selectedConversation.participants.find(p => p.id !== 'current-user-id')?.id
        : selectedConversation.id;

      if (!recipientId) {
        setToast({ message: 'Unable to determine recipient', type: 'error' });
        return;
      }

      const response = await messageApi.sendMessage({
        recipientId,
        content,
        type,
      });

      if (response.success && response.data) {
        console.log('✅ Message sent successfully:', response.data);
        
        // Add the new message to the current messages
        setMessages(prev => [...prev, response.data!]);
        
        // Update the conversation's last message
        setConversations(prev => 
          prev.map(conv => 
            conv.id === selectedConversation.id 
              ? { ...conv, lastMessage: response.data, unreadCount: 0 }
              : conv
          )
        );
        
        setToast({ 
          message: response.data.message || 'Message sent successfully', 
          type: 'success' 
        });
      } else {
        console.error('❌ Failed to send message:', response.message);
        setToast({ 
          message: response.message || 'Failed to send message', 
          type: 'error' 
        });
      }
    } catch (error) {
      console.error('❌ Error sending message:', error);
      setToast({ 
        message: 'Failed to send message. Please try again.', 
        type: 'error' 
      });
    }
  };

  const handleReply = (message: Message) => {
    // This is handled by the MessageInput component
    console.log('Reply to message:', message);
  };

  const handleEdit = async (message: Message) => {
    try {
      const newContent = prompt('Edit message:', message.content);
      if (newContent && newContent !== message.content) {
        const response = await messageApi.editMessage(message.id, newContent);
        
        if (response.success && response.data) {
          setMessages(prev => 
            prev.map(msg => 
              msg.id === message.id ? response.data! : msg
            )
          );
          setToast({ message: 'Message edited successfully', type: 'success' });
        } else {
          setToast({ message: 'Failed to edit message', type: 'error' });
        }
      }
    } catch (error) {
      console.error('Error editing message:', error);
      setToast({ message: 'Failed to edit message', type: 'error' });
    }
  };

  const handleDelete = async (message: Message) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      try {
        const response = await messageApi.deleteMessage(message.id);
        
        if (response.success) {
          setMessages(prev => prev.filter(msg => msg.id !== message.id));
          setToast({ message: 'Message deleted successfully', type: 'success' });
        } else {
          setToast({ message: 'Failed to delete message', type: 'error' });
        }
      } catch (error) {
        console.error('Error deleting message:', error);
        setToast({ message: 'Failed to delete message', type: 'error' });
      }
    }
  };

  const handleReaction = async (message: Message, emoji: string) => {
    try {
      const response = await messageApi.addReaction(message.id, emoji);
      
      if (response.success) {
        // Update the message with the new reaction
        setMessages(prev => 
          prev.map(msg => 
            msg.id === message.id 
              ? { 
                  ...msg, 
                  reactions: [
                    ...(msg.reactions || []), 
                    {
                      id: Date.now().toString(),
                      emoji,
                      userId: 'current-user-id',
                      userName: 'You',
                      timestamp: new Date().toISOString()
                    }
                  ]
                }
              : msg
          )
        );
      }
    } catch (error) {
      console.error('Error adding reaction:', error);
      setToast({ message: 'Failed to add reaction', type: 'error' });
    }
  };

  const handleSearch = (query: string) => {
    // Implement search functionality
    console.log('Search conversations:', query);
  };

  return (
    <ProtectedRoute allowedRoles={['student', 'supervisor', 'mentor']}>
      <DashboardLayout>
        <div className="h-screen flex bg-gray-100">
          {/* Conversation List */}
          <ConversationList
            conversations={conversations}
            selectedConversationId={selectedConversation?.id}
            onSelectConversation={handleSelectConversation}
            onSearch={handleSearch}
            loading={loading}
          />

          {/* Chat Interface */}
          {selectedConversation ? (
            <ChatInterface
              conversation={selectedConversation}
              messages={messages}
              onSendMessage={handleSendMessage}
              onReply={handleReply}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onReaction={handleReaction}
              loading={messagesLoading}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Welcome to Messages</h3>
                <p className="text-gray-500 mb-4">Select a conversation to start messaging</p>
                <Buttons variant="contained" color="add">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Start New Conversation
                </Buttons>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="fixed top-4 right-4 bg-red-50 border border-red-200 rounded-lg p-4 z-50">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{error}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Toast Notifications */}
          {toast && (
            <Toast
              message={toast.message}
              type={toast.type}
              onClose={() => setToast(null)}
            />
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
