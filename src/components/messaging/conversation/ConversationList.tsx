import React from 'react';
import { Conversation } from '../../../types/message';
import { ConversationItem } from './ConversationItem';
import { ConversationSearch } from './ConversationSearch';

interface ConversationListProps {
  conversations: Conversation[];
  currentUserId?: string;
  onSelectConversation?: (conversation: Conversation) => void;
  selectedConversationId?: string;
  loading?: boolean;
  searchTerm?: string;
  onSearchChange?: (term: string) => void;
}

export function ConversationList({
  conversations,
  currentUserId = 'current-user-id',
  onSelectConversation,
  selectedConversationId,
  loading = false,
  searchTerm = '',
  onSearchChange
}: ConversationListProps) {
  if (loading) {
    return (
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <div className="h-10 bg-gray-200 rounded animate-pulse"></div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="p-4 border-b border-gray-100 animate-pulse">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Messages</h2>
        {onSearchChange && (
          <ConversationSearch
            searchTerm={searchTerm}
            onSearchChange={onSearchChange}
          />
        )}
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 p-4">
            <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-lg font-medium">No conversations</p>
            <p className="text-sm text-gray-400 mt-1">Start a new conversation!</p>
          </div>
        ) : (
          conversations.map((conversation) => (
            <ConversationItem
              key={conversation.id}
              conversation={conversation}
              currentUserId={currentUserId}
              isSelected={selectedConversationId === conversation.id}
              onClick={() => onSelectConversation?.(conversation)}
            />
          ))
        )}
      </div>
    </div>
  );
}
