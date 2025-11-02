import React, { useState } from 'react';
import { 
  // Submission Window Components
  SubmissionWindowsList,
  SubmissionWindowCard,
  SubmissionWindowFilters,
  SubmissionWindowSearch,
  SubmissionWindowStatus,
  
  // Messaging Components
  ChatInterface,
  ConversationList,
  MessageBubble,
  MessageInput,
  MessageNotification,
  UnreadBadge,
  
  // Notification Components
  NotificationDropdown,
  NotificationCard,
  NotificationList,
  NotificationBadge,
  NotificationSettings,
  NotificationPreferences
} from '../components';

// Example data
const exampleSubmissionWindows = [
  {
    id: '1',
    title: 'Spring 2024 Research Proposals',
    description: 'Submit your research proposals for the spring semester',
    school: 'Computer Science',
    program: 'Masters',
    startDate: '2024-01-15',
    endDate: '2024-03-15',
    status: 'active',
    proposalCount: 25,
    studentCount: 150
  },
  {
    id: '2',
    title: 'Summer 2024 Internship Applications',
    description: 'Apply for summer internship opportunities',
    school: 'Engineering',
    program: 'Undergraduate',
    startDate: '2024-04-01',
    endDate: '2024-05-31',
    status: 'upcoming',
    proposalCount: 0,
    studentCount: 200
  }
];

const exampleConversations = [
  {
    id: '1',
    type: 'direct' as const,
    participants: [
      { id: 'user1', name: 'John Doe', avatar: null, isOnline: true },
      { id: 'user2', name: 'Jane Smith', avatar: null, isOnline: false }
    ],
    lastMessage: {
      id: 'msg1',
      content: 'Hey, how is the project going?',
      senderId: 'user1',
      senderName: 'John Doe',
      timestamp: new Date().toISOString(),
      type: 'text' as const,
      status: 'read'
    },
    unreadCount: 0
  }
];

const exampleMessages = [
  {
    id: 'msg1',
    content: 'Hey, how is the project going?',
    senderId: 'user1',
    senderName: 'John Doe',
    senderAvatar: null,
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    type: 'text' as const,
    status: 'read',
    isEdited: false,
    reactions: []
  },
  {
    id: 'msg2',
    content: 'Great! I just finished the first draft.',
    senderId: 'user2',
    senderName: 'Jane Smith',
    senderAvatar: null,
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    type: 'text' as const,
    status: 'read',
    isEdited: false,
    reactions: []
  }
];

const exampleNotifications = [
  {
    id: '1',
    title: 'New Message',
    message: 'You have a new message from John Doe',
    type: 'info',
    timestamp: new Date().toISOString(),
    isRead: false,
    actionUrl: '/messages'
  },
  {
    id: '2',
    title: 'Proposal Approved',
    message: 'Your research proposal has been approved',
    type: 'success',
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    isRead: true,
    actionUrl: '/proposals'
  }
];

export function NewComponentStructureExample() {
  const [selectedWindow, setSelectedWindow] = useState<string | undefined>();
  const [selectedConversation, setSelectedConversation] = useState(exampleConversations[0]);
  const [notificationSettings, setNotificationSettings] = useState({
    email: true,
    push: true,
    sms: false,
    inApp: true
  });

  return (
    <div className="p-8 space-y-12">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          New Component Structure Example
        </h1>
        <p className="text-lg text-gray-600">
          Demonstrating the improved component organization
        </p>
      </div>

      {/* Submission Window Components */}
      <section className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">Submission Window Components</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Submission Windows List</h3>
            <SubmissionWindowsList
              windows={exampleSubmissionWindows}
              onSelectWindow={setSelectedWindow}
              showSelectButton={true}
              selectedWindowId={selectedWindow}
            />
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Individual Window Card</h3>
            <SubmissionWindowCard
              window={exampleSubmissionWindows[0]}
              onSelectWindow={setSelectedWindow}
              showSelectButton={true}
              selectedWindowId={selectedWindow}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Window Status</h3>
            <div className="space-y-2">
              <SubmissionWindowStatus status="active" />
              <SubmissionWindowStatus status="upcoming" />
              <SubmissionWindowStatus status="closed" />
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Window Filters</h3>
            <SubmissionWindowFilters
              statusFilter="all"
              onStatusFilterChange={() => {}}
              statusCounts={{ all: 2, active: 1, upcoming: 1, closed: 0 }}
            />
          </div>
        </div>
      </section>

      {/* Messaging Components */}
      <section className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">Messaging Components</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Conversation List</h3>
            <ConversationList
              conversations={exampleConversations}
              onSelectConversation={setSelectedConversation}
              selectedConversationId={selectedConversation.id}
            />
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Chat Interface</h3>
            <div className="h-96 border border-gray-200 rounded-lg">
              <ChatInterface
                conversation={selectedConversation}
                messages={exampleMessages}
                onSendMessage={(content, type) => console.log('Send message:', content, type)}
                currentUserId="user2"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Message Components</h3>
            <div className="space-y-4">
              <MessageBubble
                message={exampleMessages[0]}
                isOwn={false}
                showAvatar={true}
              />
              <MessageBubble
                message={exampleMessages[1]}
                isOwn={true}
                showAvatar={false}
              />
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Message Input</h3>
            <MessageInput
              onSendMessage={(content, type) => console.log('Send:', content, type)}
              placeholder="Type a message..."
            />
          </div>
        </div>
      </section>

      {/* Notification Components */}
      <section className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">Notification Components</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Dropdown</h3>
            <NotificationDropdown
              notifications={exampleNotifications}
              unreadCount={1}
              onMarkAsRead={(notification) => console.log('Mark as read:', notification)}
              onViewAll={() => console.log('View all')}
            />
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Notification List</h3>
            <NotificationList
              notifications={exampleNotifications}
              onMarkAsRead={(notification) => console.log('Mark as read:', notification)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Badges</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <span>Unread Count:</span>
                <UnreadBadge count={5} />
                <UnreadBadge count={99} />
                <UnreadBadge count={1000} />
              </div>
              <div className="flex items-center space-x-4">
                <span>Notification Badge:</span>
                <NotificationBadge count={3} color="blue" />
                <NotificationBadge count={7} color="green" />
                <NotificationBadge count={1} variant="dot" color="red" />
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Settings</h3>
            <NotificationSettings
              settings={notificationSettings}
              onSettingsChange={setNotificationSettings}
            />
          </div>
        </div>
      </section>

      {/* Usage Examples */}
      <section className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">Usage Examples</h2>
        
        <div className="bg-gray-50 p-6 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Import Examples</h3>
          <pre className="bg-gray-800 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
{`// Import specific components
import { 
  SubmissionWindowsList,
  ChatInterface,
  NotificationDropdown 
} from '../components';

// Import all components from a feature
import * as SubmissionWindow from '../components/submission-window';
import * as Messaging from '../components/messaging';
import * as Notifications from '../components/notification';

// Use in your components
function MyPage() {
  return (
    <div>
      <SubmissionWindowsList windows={windows} />
      <ChatInterface conversation={conversation} messages={messages} />
      <NotificationDropdown notifications={notifications} />
    </div>
  );
}`}
          </pre>
        </div>
      </section>
    </div>
  );
}
