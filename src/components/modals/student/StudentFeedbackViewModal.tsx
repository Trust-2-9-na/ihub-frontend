import React, { useState } from 'react';
import { MessageCircle, Star, Calendar, User, X, Filter, Search } from 'lucide-react';
import { Buttons } from '../../buttons/index';

interface Feedback {
  id: string;
  title: string;
  content: string;
  mentorName: string;
  createdAt: string;
  type: string;
  priority: string;
}

interface StudentFeedbackViewModalProps {
  feedback: Feedback[];
  onClose: () => void;
  onComplete: (success: boolean) => void;
}

export default function StudentFeedbackViewModal({ 
  feedback, 
  onClose, 
  onComplete 
}: StudentFeedbackViewModalProps) {
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);
  const [filterType, setFilterType] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'code_review':
        return 'bg-blue-100 text-blue-800';
      case 'project_guidance':
        return 'bg-green-100 text-green-800';
      case 'general':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredFeedback = feedback.filter(item => {
    const typeMatch = filterType === 'all' || item.type === filterType;
    const priorityMatch = filterPriority === 'all' || item.priority === filterPriority;
    const searchMatch = searchTerm === '' || 
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.mentorName.toLowerCase().includes(searchTerm.toLowerCase());
    
    return typeMatch && priorityMatch && searchMatch;
  });

  const handleFeedbackSelect = (feedbackItem: Feedback) => {
    setSelectedFeedback(feedbackItem);
  };

  const handleClose = () => {
    setSelectedFeedback(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Mentor Feedback</h2>
              <p className="text-sm text-gray-600 mt-1">
                View all feedback and guidance from your mentors
              </p>
            </div>
            <Buttons onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </Buttons>
          </div>
        </div>

        <div className="flex h-full">
          {/* Feedback List */}
          <div className="w-1/2 border-r border-gray-200">
            {/* Filters and Search */}
            <div className="p-4 border-b border-gray-200">
              <div className="space-y-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="text"
                    placeholder="Search feedback..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                {/* Filters */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="all">All Types</option>
                      <option value="code_review">Code Review</option>
                      <option value="project_guidance">Project Guidance</option>
                      <option value="general">General</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                    <select
                      value={filterPriority}
                      onChange={(e) => setFilterPriority(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="all">All Priority</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Feedback List */}
            <div className="p-4 overflow-y-auto max-h-96">
              <div className="space-y-3">
                {filteredFeedback.map((feedbackItem) => (
                  <div
                    key={feedbackItem.id}
                    onClick={() => handleFeedbackSelect(feedbackItem)}
                    className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                      selectedFeedback?.id === feedbackItem.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{feedbackItem.title}</h3>
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">{feedbackItem.content}</p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>By: {feedbackItem.mentorName}</span>
                          <span>•</span>
                          <span>{new Date(feedbackItem.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(feedbackItem.type)}`}>
                          {feedbackItem.type.replace('_', ' ')}
                        </span>
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(feedbackItem.priority)}`}>
                          {feedbackItem.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Feedback Details */}
          <div className="w-1/2">
            {selectedFeedback ? (
              <div className="p-6 h-full overflow-y-auto">
                <div className="space-y-6">
                  {/* Feedback Header */}
                  <div>
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <MessageCircle className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">{selectedFeedback.title}</h2>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(selectedFeedback.type)}`}>
                            {selectedFeedback.type.replace('_', ' ')}
                          </span>
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(selectedFeedback.priority)}`}>
                            {selectedFeedback.priority} Priority
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Feedback Content */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Feedback</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600 whitespace-pre-wrap">{selectedFeedback.content}</p>
                    </div>
                  </div>

                  {/* Feedback Details */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Mentor</h3>
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-900">{selectedFeedback.mentorName}</span>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Date</h3>
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-900">{new Date(selectedFeedback.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Type</h3>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(selectedFeedback.type)}`}>
                        {selectedFeedback.type.replace('_', ' ')}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Priority</h3>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(selectedFeedback.priority)}`}>
                        {selectedFeedback.priority}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-sm font-medium text-gray-700 mb-4">Actions</h3>
                    <div className="flex space-x-3">
                      <Buttons>
                        Reply to Mentor
                      </Buttons>
                      <Buttons variant="outlined">
                        Mark as Read
                      </Buttons>
                      <Buttons variant="outlined">
                        Add to Notes
                      </Buttons>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <MessageCircle className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No feedback selected</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Select feedback from the list to view details
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
