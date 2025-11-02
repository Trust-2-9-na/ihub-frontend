import React from 'react';
import { Conversation } from '../../../types/message';
import { Buttons } from '../../buttons';

interface ChatHeaderProps {
  conversation: Conversation;
  currentUserId?: string;
  loading?: boolean;
  onCall?: () => void;
  onVideo?: () => void;
  onMore?: () => void;
}

export function ChatHeader({
  conversation,
  currentUserId = 'current-user-id',
  loading = false,
  onCall,
  onVideo,
  onMore
}: ChatHeaderProps) {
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

  const getOnlineStatus = () => {
    if (conversation.type === 'group') {
      const onlineCount = conversation.participants.filter(p => p.isOnline).length;
      return `${onlineCount} online`;
    }
    const otherParticipant = conversation.participants.find(p => p.id !== currentUserId);
    return otherParticipant?.isOnline ? 'Online' : 'Offline';
  };

  if (loading) {
    return (
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-2 animate-pulse"></div>
            <div className="h-3 bg-gray-200 rounded w-1/4 animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-b border-gray-200 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {/* Avatar */}
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
              {getConversationAvatar() ? (
                <img 
                  src={getConversationAvatar()} 
                  alt={getConversationName()}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <span className="text-sm font-medium text-gray-600">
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
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {getConversationName()}
            </h3>
            <p className="text-sm text-gray-500">
              {getOnlineStatus()}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2">
          {onCall && (
            <Buttons 
              onClick={onCall}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              title="Call"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </Buttons>
          )}
          
          {onVideo && (
            <Buttons 
              onClick={onVideo}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              title="Video call"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </Buttons>
          )}
          
          {onMore && (
            <Buttons 
              onClick={onMore}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              title="More options"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </Buttons>
          )}
        </div>
      </div>
    </div>
  );
}
