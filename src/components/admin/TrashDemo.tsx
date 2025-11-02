import React, { useState } from 'react';
import { Buttons } from '../buttons';
import { Trash2, RotateCcw, AlertTriangle } from 'lucide-react';

interface TrashDemoProps {
  onNavigateToTrash: () => void;
}

export default function TrashDemo({ onNavigateToTrash }: TrashDemoProps) {
  const [showDemo, setShowDemo] = useState(false);

  const demoItems = [
    {
      id: '1',
      type: 'cohort',
      title: 'Spring 2024 Cohort',
      deletedAt: '2024-10-08T10:30:00Z',
      deletedBy: 'Operations Admin'
    },
    {
      id: '2',
      type: 'proposal',
      title: 'AI Learning System Proposal',
      deletedAt: '2024-10-07T14:20:00Z',
      deletedBy: 'Operations Admin'
    },
    {
      id: '3',
      type: 'submission-window',
      title: 'Fall 2024 Submission Window',
      deletedAt: '2024-10-06T09:15:00Z',
      deletedBy: 'Operations Admin'
    }
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'cohort':
        return '👥';
      case 'proposal':
        return '📄';
      case 'submission-window':
        return '📅';
      default:
        return '🗑️';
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

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <Trash2 className="h-5 w-5 mr-2 text-red-600" />
          Trash Management Demo
        </h3>
        <Buttons
          onClick={() => setShowDemo(!showDemo)}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          {showDemo ? 'Hide Demo' : 'Show Demo'}
        </Buttons>
      </div>

      <p className="text-gray-600 mb-4">
        The trash system allows you to manage deleted cohorts, proposals, and submission windows. 
        You can restore accidentally deleted items or permanently remove them.
      </p>

      {showDemo && (
        <div className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
              <div>
                <h4 className="text-sm font-medium text-yellow-800">Demo Data</h4>
                <p className="text-sm text-yellow-700">
                  This shows sample deleted items. In the real system, these would be actual deleted entities.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">Sample Deleted Items:</h4>
            {demoItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{getTypeIcon(item.type)}</span>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900">{item.title}</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getTypeColor(item.type)}`}>
                        {item.type.replace('-', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Deleted by {item.deletedBy} • {new Date(item.deletedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Buttons
                    className="p-1 text-green-600 hover:text-green-800"
                    title="Restore (Demo)"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Buttons>
                  <Buttons
                    className="p-1 text-red-600 hover:text-red-800"
                    title="Delete Forever (Demo)"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Buttons>
                </div>
              </div>
            ))}
          </div>

          <div className="flex space-x-3 pt-4 border-t border-gray-200">
            <Buttons
              onClick={onNavigateToTrash}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Open Trash Manager
            </Buttons>
            <Buttons
              onClick={() => setShowDemo(false)}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Close Demo
            </Buttons>
          </div>
        </div>
      )}
    </div>
  );
}


