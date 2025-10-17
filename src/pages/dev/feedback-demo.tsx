import React from 'react';
import { useFeedback } from '../../hooks/useFeedback';

const FeedbackDemo: React.FC = () => {
  const {
    showError,
    showWarning,
    showInfo,
    showSuccess,
    showValidationError,
    showNetworkError,
    showSaveSuccess,
    showDeleteSuccess,
    showLoadingInfo,
    showFormError,
    showFormSuccess,
    clearAllFeedback,
  } = useFeedback();

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Feedback Component Demo
          </h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Basic Feedback Types */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Basic Types</h2>
              
              <button
                onClick={() => showError('Error', 'Something went wrong! Please try again.')}
                className="w-full bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                Show Error
              </button>
              
              <button
                onClick={() => showWarning('Warning', 'Please check your input before proceeding.')}
                className="w-full bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors"
              >
                Show Warning
              </button>
              
              <button
                onClick={() => showInfo('Information', 'Here is some helpful information for you.')}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Show Info
              </button>
              
              <button
                onClick={() => showSuccess('Success', 'Operation completed successfully!')}
                className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Show Success
              </button>
            </div>

            {/* Convenience Methods */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Convenience Methods</h2>
              
              <button
                onClick={() => showValidationError('This field is required.')}
                className="w-full bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
              >
                Validation Error
              </button>
              
              <button
                onClick={() => showNetworkError()}
                className="w-full bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
              >
                Network Error
              </button>
              
              <button
                onClick={() => showSaveSuccess()}
                className="w-full bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
              >
                Save Success
              </button>
              
              <button
                onClick={() => showDeleteSuccess('User account deleted.')}
                className="w-full bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
              >
                Delete Success
              </button>
            </div>

            {/* Special Cases */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Special Cases</h2>
              
              <button
                onClick={() => showLoadingInfo('Processing your request...')}
                className="w-full bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Loading Info (No Auto-hide)
              </button>
              
              <button
                onClick={() => showFormError('Please fill in all required fields.')}
                className="w-full bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
              >
                Form Error
              </button>
              
              <button
                onClick={() => showFormSuccess('Your form has been submitted successfully!')}
                className="w-full bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
              >
                Form Success
              </button>
              
              <button
                onClick={() => {
                  // Show multiple feedbacks at once
                  showInfo('Multiple', 'First message');
                  setTimeout(() => showWarning('Multiple', 'Second message'), 500);
                  setTimeout(() => showSuccess('Multiple', 'Third message'), 1000);
                }}
                className="w-full bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors"
              >
                Multiple Messages
              </button>
            </div>
          </div>

          {/* Clear All Button */}
          <div className="mt-8 text-center">
            <button
              onClick={clearAllFeedback}
              className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
            >
              Clear All Feedback
            </button>
          </div>

          {/* Usage Instructions */}
          <div className="mt-12 bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Usage Instructions</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p><strong>Basic Usage:</strong> Import useFeedback hook and call the appropriate method</p>
              <p><strong>Auto-hide:</strong> Messages auto-hide after 5 seconds (3 seconds for success)</p>
              <p><strong>Manual Close:</strong> Click the X button to close any message</p>
              <p><strong>Position:</strong> Messages appear in the top-right corner</p>
              <p><strong>Max Items:</strong> Maximum 5 messages shown at once</p>
            </div>
            
            <div className="mt-4">
              <h4 className="font-semibold text-gray-800 mb-2">Code Example:</h4>
              <pre className="bg-gray-800 text-green-400 p-4 rounded-lg text-xs overflow-x-auto">
{`import { useFeedback } from '../hooks/useFeedback';

const MyComponent = () => {
  const { showError, showSuccess } = useFeedback();
  
  const handleSubmit = () => {
    try {
      // Your logic here
      showSuccess('Success', 'Data saved successfully!');
    } catch (error) {
      showError('Error', 'Failed to save data.');
    }
  };
  
  return <button onClick={handleSubmit}>Submit</button>;
};`}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedbackDemo;
