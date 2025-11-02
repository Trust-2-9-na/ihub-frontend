import React, { useState, useEffect, useRef } from 'react';
import { Conversation, Message } from '../../../types/message';
import { MessageBubble } from '../message';
import { MessageInput } from '../message';
import { ChatHeader } from './ChatHeader';
import { Buttons } from '../../buttons';

interface ChatInterfaceProps {
  conversation: Conversation;
  messages: Message[];
  onSendMessage: (content: string, type: 'text' | 'file' | 'image') => void;
  onReply?: (message: Message) => void;
  onEdit?: (message: Message) => void;
  onDelete?: (message: Message) => void;
  onReaction?: (message: Message, emoji: string) => void;
  loading?: boolean;
  currentUserId?: string;
}

export function ChatInterface({
  conversation,
  messages,
  onSendMessage,
  onReply,
  onEdit,
  onDelete,
  onReaction,
  loading = false,
  currentUserId = 'current-user-id'
}: ChatInterfaceProps) {
  const [replyTo, setReplyTo] = useState<{ id: string; content: string; senderName: string } | undefined>();
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleReply = (message: Message) => {
    setReplyTo({
      id: message.id,
      content: message.content,
      senderName: message.senderName
    });
  };

  const handleCancelReply = () => {
    setReplyTo(undefined);
  };

  const handleTyping = () => {
    setIsTyping(true);
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 3000);
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col bg-gray-50">
        <ChatHeader conversation={conversation} currentUserId={currentUserId} loading />
        <div className="flex-1 p-4 space-y-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="flex items-end space-x-2 animate-pulse">
              <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-50">
      <ChatHeader 
        conversation={conversation} 
        currentUserId={currentUserId}
        onCall={() => console.log('Call')}
        onVideo={() => console.log('Video')}
        onMore={() => console.log('More')}
      />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-lg font-medium">No messages yet</p>
            <p className="text-sm text-gray-400 mt-1">Start the conversation!</p>
          </div>
        ) : (
          <>
            {messages.map((message, index) => {
              const isOwn = message.senderId === currentUserId;
              const showAvatar = index === 0 || messages[index - 1].senderId !== message.senderId;
              
              return (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isOwn={isOwn}
                  showAvatar={showAvatar}
                  onReply={handleReply}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onReaction={onReaction}
                />
              );
            })}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-end space-x-2">
                <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                  <span className="text-xs font-medium text-gray-600">
                    {conversation.participants.find(p => p.id !== currentUserId)?.name.charAt(0)}
                  </span>
                </div>
                <div className="bg-gray-100 rounded-2xl px-4 py-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Message Input */}
      <MessageInput
        onSendMessage={onSendMessage}
        onTyping={handleTyping}
        replyTo={replyTo}
        onCancelReply={handleCancelReply}
        placeholder={`Message ${conversation.type === 'group' ? conversation.name || 'Group Chat' : conversation.participants.find(p => p.id !== currentUserId)?.name || 'Unknown User'}...`}
      />
    </div>
  );
}
