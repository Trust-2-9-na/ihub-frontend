import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  Send, 
  Pin, 
  PinOff, 
  CheckCircle, 
  XCircle, 
  Edit3, 
  Trash2, 
  Reply, 
  Smile, 
  Paperclip, 
  MoreVertical,
  ThumbsUp,
  Heart,
  Laugh,
  Angry,
  Sad,
  Wow,
  Clock,
  User,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { Comment, CommentThread, CommentReaction } from "../../types/comments";
import { Buttons } from '../buttons/index';
import { useAuth } from '../../context/AuthContext';

interface CommentSectionProps {
  progressSubmissionId: string;
  onCommentSubmit: (content: string, parentId?: string) => void;
  onCommentEdit: (commentId: string, content: string) => void;
  onCommentDelete: (commentId: string) => void;
  onCommentPin: (commentId: string, isPinned: boolean) => void;
  onCommentResolve: (commentId: string, isResolved: boolean) => void;
  onReactionToggle: (commentId: string, reactionType: string) => void;
  loading?: boolean;
  comments?: CommentThread[];
}

const REACTION_TYPES = [
  { type: 'like', icon: ThumbsUp, color: 'text-blue-600' },
  { type: 'love', icon: Heart, color: 'text-red-600' },
  { type: 'laugh', icon: Laugh, color: 'text-yellow-600' },
  { type: 'wow', icon: Wow, color: 'text-purple-600' },
  { type: 'sad', icon: Sad, color: 'text-gray-600' },
  { type: 'angry', icon: Angry, color: 'text-red-700' },
];

export default function CommentSection({
  progressSubmissionId,
  onCommentSubmit,
  onCommentEdit,
  onCommentDelete,
  onCommentPin,
  onCommentResolve,
  onReactionToggle,
  loading = false,
  comments = []
}: CommentSectionProps) {
  const { user } = useAuth();
  const [newComment, setNewComment] = useState('');
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [showReactions, setShowReactions] = useState<string | null>(null);
  const [filterRole, setFilterRole] = useState<'all' | 'student' | 'mentor' | 'supervisor'>('all');
  const [showResolved, setShowResolved] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const replyTextareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmitComment = () => {
    if (newComment.trim()) {
      onCommentSubmit(newComment.trim());
      setNewComment('');
    }
  };

  const handleSubmitReply = (parentId: string) => {
    if (replyContent.trim()) {
      onCommentSubmit(replyContent.trim(), parentId);
      setReplyContent('');
      setReplyingTo(null);
    }
  };

  const handleEditComment = (comment: Comment) => {
    setEditingComment(comment.id);
    setEditContent(comment.content);
  };

  const handleSaveEdit = () => {
    if (editingComment && editContent.trim()) {
      onCommentEdit(editingComment, editContent.trim());
      setEditingComment(null);
      setEditContent('');
    }
  };

  const handleCancelEdit = () => {
    setEditingComment(null);
    setEditContent('');
  };

  const handleDeleteComment = (commentId: string) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      onCommentDelete(commentId);
    }
  };

  const toggleCommentExpansion = (commentId: string) => {
    setExpandedComments(prev => {
      const newSet = new Set(prev);
      if (newSet.has(commentId)) {
        newSet.delete(commentId);
      } else {
        newSet.add(commentId);
      }
      return newSet;
    });
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'supervisor': return 'bg-blue-100 text-blue-800';
      case 'mentor': return 'bg-green-100 text-green-800';
      case 'student': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'supervisor': return '👨‍🏫';
      case 'mentor': return '👨‍💼';
      case 'student': return '👨‍🎓';
      default: return '👤';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const filteredComments = comments.filter(thread => {
    if (filterRole !== 'all' && thread.comment.authorRole !== filterRole) return false;
    if (!showResolved && thread.comment.isResolved) return false;
    return true;
  });

  const canEditComment = (comment: Comment) => {
    return user?.user_uuid === comment.authorId || user?.role === 'supervisor';
  };

  const canDeleteComment = (comment: Comment) => {
    return user?.user_uuid === comment.authorId || user?.role === 'supervisor';
  };

  const canPinComment = () => {
    return user?.role === 'supervisor';
  };

  const canResolveComment = () => {
    return user?.role === 'supervisor';
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageSquare size={24} className="text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Comments & Discussion</h3>
            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
              {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value as any)}
              className="px-3 py-1 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Roles</option>
              <option value="supervisor">Supervisors</option>
              <option value="mentor">Mentors</option>
              <option value="student">Students</option>
            </select>
            
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={showResolved}
                onChange={(e) => setShowResolved(e.target.checked)}
                className="rounded border-gray-300"
              />
              Show resolved
            </label>
          </div>
        </div>
      </div>

      {/* New Comment Form */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex gap-3">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <User size={16} className="text-blue-600" />
            </div>
          </div>
          <div className="flex-1">
            <textarea
              ref={textareaRef}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={3}
            />
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-2">
                <Buttons variant="outlined" color="default" type="button"
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Attach file"
                >
                  <Paperclip size={16} />
                </Buttons>
                <Buttons variant="outlined" color="default" type="button"
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Add emoji"
                >
                  <Smile size={16} />
                </Buttons>
              </div>
              <Buttons
                type="button"
                variant="contained"
                color="primary"
                onClick={handleSubmitComment}
                disabled={!newComment.trim() || loading}
                size="sm"
              >
                <Send size={16} />
                Comment
              </Buttons>
            </div>
          </div>
        </div>
      </div>

      {/* Comments List */}
      <div className="divide-y divide-gray-200">
        {filteredComments.map((thread) => (
          <div key={thread.comment.id} className="p-6">
            <div className="flex gap-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <span className="text-sm">{getRoleIcon(thread.comment.authorRole)}</span>
                </div>
              </div>
              
              <div className="flex-1">
                {/* Comment Header */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium text-gray-900">{thread.comment.authorName}</span>
                  <span className={`px-2 py-1 text-xs rounded-full ${getRoleColor(thread.comment.authorRole)}`}>
                    {thread.comment.authorRole}
                  </span>
                  {thread.comment.isPinned && (
                    <Pin size={14} className="text-yellow-600" />
                  )}
                  {thread.comment.isResolved && (
                    <CheckCircle size={14} className="text-green-600" />
                  )}
                  <span className="text-sm text-gray-500">
                    {formatTimeAgo(thread.comment.createdAt)}
                  </span>
                  {thread.comment.isEdited && (
                    <span className="text-xs text-gray-400">(edited)</span>
                  )}
                </div>

                {/* Comment Content */}
                {editingComment === thread.comment.id ? (
                  <div className="mb-3">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      rows={3}
                    />
                    <div className="flex items-center gap-2 mt-2">
                      <Buttons
                        type="button"
                        variant="contained"
                        color="primary"
                        size="sm"
                        onClick={handleSaveEdit}
                      >
                        Save
                      </Buttons>
                      <Buttons
                        type="button"
                        variant="outlined"
                        color="default"
                        size="sm"
                        onClick={handleCancelEdit}
                      >
                        Cancel
                      </Buttons>
                    </div>
                  </div>
                ) : (
                  <div className="mb-3">
                    <p className="text-gray-900 whitespace-pre-wrap">{thread.comment.content}</p>
                  </div>
                )}

                {/* Comment Actions */}
                <div className="flex items-center gap-4 mb-3">
                  <Buttons variant="outlined" color="default" onClick={() => onReactionToggle(thread.comment.id, 'like')}
                    className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 transition-colors"
                  >
                    <ThumbsUp size={14} />
                    {thread.comment.reactions.filter(r => r.reactionType === 'like').length}
                  </Buttons>
                  
                  <Buttons variant="outlined" color="default" onClick={() => setShowReactions(showReactions === thread.comment.id ? null : thread.comment.id)}
                    className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    <Smile size={14} />
                    {thread.comment.reactions.length}
                  </Buttons>
                  
                  <Buttons variant="outlined" color="default" onClick={() => setReplyingTo(replyingTo === thread.comment.id ? null : thread.comment.id)}
                    className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    <Reply size={14} />
                    Reply
                  </Buttons>

                  {canEditComment(thread.comment) && (
                    <button
                      onClick={() => handleEditComment(thread.comment)}
                      className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                    >
                      <Edit3 size={14} />
                      Edit
                    </button>
                  )}

                  {canDeleteComment(thread.comment) && (
                    <button
                      onClick={() => handleDeleteComment(thread.comment.id)}
                      className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 transition-colors"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  )}

                  {canPinComment() && (
                    <button
                      onClick={() => onCommentPin(thread.comment.id, !thread.comment.isPinned)}
                      className="flex items-center gap-1 text-sm text-gray-500 hover:text-yellow-600 transition-colors"
                    >
                      {thread.comment.isPinned ? <PinOff size={14} /> : <Pin size={14} />}
                      {thread.comment.isPinned ? 'Unpin' : 'Pin'}
                    </button>
                  )}

                  {canResolveComment() && (
                    <button
                      onClick={() => onCommentResolve(thread.comment.id, !thread.comment.isResolved)}
                      className="flex items-center gap-1 text-sm text-gray-500 hover:text-green-600 transition-colors"
                    >
                      {thread.comment.isResolved ? <XCircle size={14} /> : <CheckCircle size={14} />}
                      {thread.comment.isResolved ? 'Unresolve' : 'Resolve'}
                    </button>
                  )}
                </div>

                {/* Reactions Popup */}
                {showReactions === thread.comment.id && (
                  <div className="flex gap-2 p-2 bg-gray-50 rounded-lg mb-3">
                    {REACTION_TYPES.map(({ type, icon: Icon, color }) => (
                      <button
                        key={type}
                        onClick={() => onReactionToggle(thread.comment.id, type)}
                        className={`p-2 rounded-full hover:bg-gray-200 transition-colors ${color}`}
                        title={type}
                      >
                        <Icon size={16} />
                      </button>
                    ))}
                  </div>
                )}

                {/* Reply Form */}
                {replyingTo === thread.comment.id && (
                  <div className="mb-4">
                    <div className="flex gap-2">
                      <textarea
                        ref={replyTextareaRef}
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder={`Reply to ${thread.comment.authorName}...`}
                        className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        rows={2}
                      />
                      <div className="flex flex-col gap-1">
                        <Buttons
                          type="button"
                          variant="contained"
                          color="primary"
                          size="sm"
                          onClick={() => handleSubmitReply(thread.comment.id)}
                        >
                          <Send size={14} />
                        </Buttons>
                        <Buttons
                          type="button"
                          variant="outlined"
                          color="default"
                          size="sm"
                          onClick={() => setReplyingTo(null)}
                        >
                          Cancel
                        </Buttons>
                      </div>
                    </div>
                  </div>
                )}

                {/* Replies */}
                {thread.replies.length > 0 && (
                  <div className="ml-4 border-l-2 border-gray-100 pl-4">
                    <Buttons variant="outlined" color="default" onClick={() => toggleCommentExpansion(thread.comment.id)}
                      className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-2"
                    >
                      {expandedComments.has(thread.comment.id) ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      {thread.totalReplies} {thread.totalReplies === 1 ? 'reply' : 'replies'}
                    </Buttons>
                    
                    {expandedComments.has(thread.comment.id) && (
                      <div className="space-y-4">
                        {thread.replies.map((reply) => (
                          <div key={reply.id} className="flex gap-3">
                            <div className="flex-shrink-0">
                              <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center">
                                <span className="text-xs">{getRoleIcon(reply.authorRole)}</span>
                              </div>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-gray-900 text-sm">{reply.authorName}</span>
                                <span className={`px-2 py-1 text-xs rounded-full ${getRoleColor(reply.authorRole)}`}>
                                  {reply.authorRole}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {formatTimeAgo(reply.createdAt)}
                                </span>
                              </div>
                              <p className="text-sm text-gray-900 whitespace-pre-wrap">{reply.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {filteredComments.length === 0 && (
          <div className="p-12 text-center">
            <MessageSquare size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No comments yet</h3>
            <p className="text-gray-500">Start the discussion by adding a comment above.</p>
          </div>
        )}
      </div>
    </div>
  );
}
