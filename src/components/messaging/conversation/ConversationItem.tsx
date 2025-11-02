import React from 'react';
import { Conversation } from '../../../types/message';

interface ConversationItemProps {
  conversation: Conversation;
  currentUserId?: string;
  isSelected?: boolean;
  onClick?: () => void;
}

export function ConversationItem({
  conversation,
  currentUserId = 'current-user-id',
  isSelected = false,
  onClick
}: ConversationItemProps) {
  const getConversationName = () => {
    if (conversation.type === 'group') {
      return conversation.name || 'Group Chat';
    }
    const otherParticipant = conversation.participants.find(p => p.id !== currentUserId);
    return otherParticipant?.name || 'Unknown User';
  };

  const getConversationAvatar = () => {
    if (conversation.type === 'group') {
      return conversation.avatar;
    }
    const otherParticipant = conversation.participants.find(p => p.id !== currentUserId);
    return otherParticipant?.avatar;
  };

  const getLastMessagePreview = () => {
    if (!conversation.lastMessage) return 'No messages yet';
    
    const { content, senderId, type } = conversation.lastMessage;
    const isOwn = senderId === currentUserId;
    
    if (type === 'image') {
      return isOwn ? 'You sent a photo' : 'Sent a photo';
    }
    if (type === 'file') {
      return isOwn ? 'You sent a file' : 'Sent a file';
    }
    
    const prefix = isOwn ? 'You: ' : '';
    return prefix + (content.length > 50 ? content.substring(0, 50) + '...' : content);
  };

  const formatLastMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return 'now';
    } else if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    } else if (diffInHours < 168) { // 7 days
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const getOnlineStatus = () => {
    if (conversation.type === 'group') {
      const onlineCount = conversation.participants.filter(p => p.isOnline).length;
      return onlineCount > 0 ? `${onlineCount} online` : '';
    }
    const otherParticipant = conversation.participants.find(p => p.id !== currentUserId);
    return otherParticipant?.isOnline ? 'Online' : '';
  };

  return (
    <div
      onClick={onClick}
      className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
        isSelected ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
      }`}
    >
      <div className="flex items-center space-x-3">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
            {getConversationAvatar() ? (
              <img 
                src={getConversationAvatar()} 
                alt={getConversationName()}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <span className="text-lg font-medium text-gray-600">
                {getConversationName().charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          
          {/* Online Status */}
          {conversation.type === 'direct' && (
            <div className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-white rounded-full ${
              conversation.participants.find(p => p.id !== currentUserId)?.isOnline 
                ? 'bg-green-400' 
                : 'bg-gray-300'
            }`}></div>
          )}
        </div>

        {/* Conversation Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className={`text-sm font-medium truncate ${
              isSelected ? 'text-blue-900' : 'text-gray-900'
            }`}>
              {getConversationName()}
            </h3>
            {conversation.lastMessage && (
              <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                {formatLastMessageTime(conversation.lastMessage.timestamp)}
              </span>
            )}
          </div>
          
          <div className="flex items-center justify-between">
            <p className={`text-sm truncate ${
              isSelected ? 'text-blue-700' : 'text-gray-600'
            }`}>
              {getLastMessagePreview()}
            </p>
            
            {/* Unread Count */}
            {conversation.unreadCount > 0 && (
              <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-medium text-white bg-blue-600 rounded-full">
                {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
              </span>
            )}
          </div>
          
          {/* Online Status */}
          {getOnlineStatus() && (
            <p className="text-xs text-green-600 mt-1">
              {getOnlineStatus()}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
