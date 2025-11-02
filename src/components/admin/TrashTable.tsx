import React, { useState } from 'react';
import { TrashItem } from '../../types/trash';
import { Buttons } from '../buttons';
import { 
  Trash2, 
  RotateCcw, 
  Eye, 
  Users, 
  FileText, 
  Calendar,
  MoreVertical,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface TrashTableProps {
  items: TrashItem[];
  loading?: boolean;
  selectedItems: string[];
  onSelectionChange: (selectedItems: string[]) => void;
  onRestore: (itemIds: string[]) => void;
  onPermanentDelete: (itemIds: string[]) => void;
  onViewDetails: (item: TrashItem) => void;
}

export default function TrashTable({
  items,
  loading = false,
  selectedItems,
  onSelectionChange,
  onRestore,
  onPermanentDelete,
  onViewDetails
}: TrashTableProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleExpanded = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === items.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(items.map(item => item.id));
    }
  };

  const handleSelectItem = (itemId: string) => {
    if (selectedItems.includes(itemId)) {
      onSelectionChange(selectedItems.filter(id => id !== itemId));
    } else {
      onSelectionChange([...selectedItems, itemId]);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'cohort':
        return <Users className="h-4 w-4 text-blue-600" />;
      case 'proposal':
        return <FileText className="h-4 w-4 text-green-600" />;
      case 'submission-window':
        return <Calendar className="h-4 w-4 text-purple-600" />;
      default:
        return <Trash2 className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'cohort':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'proposal':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'submission-window':
        return 'bg-purple-50 border-purple-200 text-purple-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="h-6 bg-gray-300 rounded w-48 animate-pulse"></div>
        </div>
        <div className="divide-y divide-gray-200">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="px-6 py-4 animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="h-4 w-4 bg-gray-300 rounded"></div>
                <div className="h-4 w-4 bg-gray-300 rounded"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-1/3"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/4"></div>
                </div>
                <div className="h-8 w-8 bg-gray-300 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-12 text-center">
        <Trash2 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No deleted items found</h3>
        <p className="text-gray-500">
          {selectedItems.length > 0 
            ? 'No items match your current filters.' 
            : 'The trash is empty. Deleted items will appear here.'}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <input
              type="checkbox"
              checked={selectedItems.length === items.length && items.length > 0}
              onChange={handleSelectAll}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm font-medium text-gray-700">
              {selectedItems.length > 0 
                ? `${selectedItems.length} of ${items.length} selected`
                : `${items.length} deleted items`}
            </span>
          </div>
          {selectedItems.length > 0 && (
            <div className="flex space-x-2">
              <Buttons
                onClick={() => onRestore(selectedItems)}
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <RotateCcw className="h-3 w-3 mr-1" />
                Restore Selected
              </Buttons>
              <Buttons
                onClick={() => onPermanentDelete(selectedItems)}
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <Trash2 className="h-3 w-3 mr-1" />
                Delete Forever
              </Buttons>
            </div>
          )}
        </div>
      </div>

      {/* Items List */}
      <div className="divide-y divide-gray-200">
        {items.map((item) => (
          <div key={item.id} className="px-6 py-4 hover:bg-gray-50">
            <div className="flex items-center space-x-4">
              {/* Checkbox */}
              <input
                type="checkbox"
                checked={selectedItems.includes(item.id)}
                onChange={() => handleSelectItem(item.id)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />

              {/* Type Icon */}
              <div className="flex-shrink-0">
                {getTypeIcon(item.type)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-medium text-gray-900 truncate">
                    {item.title}
                  </h4>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getTypeColor(item.type)}`}>
                    {item.type.replace('-', ' ')}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Deleted by {item.deletedBy} • {formatDate(item.deletedAt)}
                </p>
                {item.description && (
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                    {item.description}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-2">
                <Buttons
                  onClick={() => onViewDetails(item)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                  title="View Details"
                >
                  <Eye className="h-4 w-4" />
                </Buttons>
                <Buttons
                  onClick={() => onRestore([item.id])}
                  className="p-1 text-green-400 hover:text-green-600"
                  title="Restore"
                >
                  <RotateCcw className="h-4 w-4" />
                </Buttons>
                <Buttons
                  onClick={() => onPermanentDelete([item.id])}
                  className="p-1 text-red-400 hover:text-red-600"
                  title="Delete Forever"
                >
                  <Trash2 className="h-4 w-4" />
                </Buttons>
              </div>
            </div>

            {/* Expanded Details */}
            {expandedItems.has(item.id) && (
              <div className="mt-4 pl-8 border-l-2 border-gray-200">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h5 className="text-sm font-medium text-gray-900 mb-2">Original Data</h5>
                  <pre className="text-xs text-gray-600 overflow-auto max-h-32">
                    {JSON.stringify(item.originalData, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}


