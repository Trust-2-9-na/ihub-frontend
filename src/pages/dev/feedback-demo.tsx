import React from 'react';
import { useFeedback } from '../../hooks/useFeedback';

import { Buttons } from '../../components/buttons';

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
              
              <Buttons 
                variant="contained" 
                color="error" 
                onClick={() => showError('Error', 'Something went wrong! Please try again.')}
                fullWidth
              >
                Show Error
              </Buttons>
              
              <Buttons 
                variant="contained" 
                color="warning" 
                onClick={() => showWarning('Warning', 'Please check your input before proceeding.')}
                fullWidth
              >
                Show Warning
              </Buttons>
              
              <Buttons
                variant="contained"
                color="info"
                onClick={() => showInfo('Information', 'Here is some helpful information for you.')}
                fullWidth
              >
                Show Info
              </Buttons>
              
              <Buttons
                variant="contained"
                color="success"
                onClick={() => showSuccess('Success', 'Operation completed successfully!')}
                fullWidth
              >
                Show Success
              </Buttons>
            </div>

            {/* Convenience Methods */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Convenience Methods</h2>
              
              <Buttons
                variant="contained"
                color="error"
                onClick={() => showValidationError('This field is required.')}
                fullWidth
              >
                Validation Error
              </Buttons>
              
              <Buttons
                variant="contained"
                color="error"
                onClick={() => showNetworkError()}
                fullWidth
              >
                Network Error
              </Buttons>
              
              <Buttons
                variant="contained"
                color="success"
                onClick={() => showSaveSuccess()}
                fullWidth
              >
                Save Success
              </Buttons>
              
              <Buttons
                variant="contained"
                color="success"
                onClick={() => showDeleteSuccess('User account deleted.')}
                fullWidth
              >
                Delete Success
              </Buttons>
            </div>

            {/* Special Cases */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Special Cases</h2>
              
              <Buttons
                variant="contained"
                color="info"
                onClick={() => showLoadingInfo('Processing your request...')}
                fullWidth
              >
                Loading Info (No Auto-hide)
              </Buttons>
              
              <Buttons
                variant="contained"
                color="error"
                onClick={() => showFormError('Please fill in all required fields.')}
                fullWidth
              >
                Form Error
              </Buttons>
              
              <Buttons
                variant="contained"
                color="success"
                onClick={() => showFormSuccess('Your form has been submitted successfully!')}
                fullWidth
              >
                Form Success
              </Buttons>
              
              <Buttons
                variant="contained"
                color="secondary"
                onClick={() => {
                  // Show multiple feedbacks at once
                  showInfo('Multiple', 'First message');
                  setTimeout(() => showWarning('Multiple', 'Second message'), 500);
                  setTimeout(() => showSuccess('Multiple', 'Third message'), 1000);
                }}
                fullWidth
              >
                Multiple Messages
              </Buttons>
            </div>
          </div>

          {/* Clear All Button */}
          <div className="mt-8 text-center">
            <Buttons 
              variant="contained" 
              color="default" 
              onClick={clearAllFeedback}
            >
              Clear All Feedback
            </Buttons>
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
  
  return <Buttons variant="outlined" color="default" onClick={handleSubmit}>Submit</Buttons>;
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
