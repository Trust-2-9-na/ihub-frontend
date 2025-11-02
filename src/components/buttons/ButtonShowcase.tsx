import React, { useState } from 'react';
import Buttons from './Buttons';

export default function ButtonShowcase() {
  const [loading, setLoading] = useState(false);

  const handleLoadingDemo = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <div className="p-8 space-y-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Button Component Showcase</h1>
        <p className="text-gray-600 mb-8">Comprehensive button system with variants, colors, and animations</p>

        {/* Button Types */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Button Types</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-700">Text Buttons</h3>
              <div className="space-y-3">
                <Buttons variant="text" color="add">Add Item</Buttons>
                <Buttons variant="text" color="success">Approve</Buttons>
                <Buttons variant="text" color="error">Cancel</Buttons>
                <Buttons variant="text" color="default">Default</Buttons>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-700">Contained Buttons</h3>
              <div className="space-y-3">
                <Buttons variant="contained" color="add">Add Item</Buttons>
                <Buttons variant="contained" color="success">Approve</Buttons>
                <Buttons variant="contained" color="error">Delete</Buttons>
                <Buttons variant="contained" color="default">Default</Buttons>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-700">Outlined Buttons</h3>
              <div className="space-y-3">
                <Buttons variant="outlined" color="add">Add Item</Buttons>
                <Buttons variant="outlined" color="success">Approve</Buttons>
                <Buttons variant="outlined" color="error">Cancel</Buttons>
                <Buttons variant="outlined" color="default">Default</Buttons>
              </div>
            </div>
          </div>
        </section>

        {/* Button Sizes */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Button Sizes</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Buttons variant="contained" color="add" size="small">Small</Buttons>
              <Buttons variant="contained" color="add" size="medium">Medium</Buttons>
              <Buttons variant="contained" color="add" size="large">Large</Buttons>
            </div>
          </div>
        </section>

        {/* Button States */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Button States</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Buttons variant="contained" color="add">Normal</Buttons>
              <Buttons variant="contained" color="add" disabled>Disabled</Buttons>
              <Buttons variant="contained" color="add" loading={loading} onClick={handleLoadingDemo}>
                {loading ? 'Loading...' : 'Click for Loading'}
              </Buttons>
            </div>
          </div>
        </section>

        {/* Full Width */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Full Width Button</h2>
          <div className="space-y-4">
            <Buttons variant="contained" color="add" fullWidth>Full Width Button</Buttons>
          </div>
        </section>

        {/* Color Variations */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Color Variations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-700">Success/Approve/Confirm (Green)</h3>
              <div className="space-y-3">
                <Buttons variant="text" color="success">Text Success</Buttons>
                <Buttons variant="contained" color="success">Contained Success</Buttons>
                <Buttons variant="outlined" color="success">Outlined Success</Buttons>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-700">Error/Cancel/Delete (Red)</h3>
              <div className="space-y-3">
                <Buttons variant="text" color="error">Text Error</Buttons>
                <Buttons variant="contained" color="error">Contained Error</Buttons>
                <Buttons variant="outlined" color="error">Outlined Error</Buttons>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-700">Add (Blue)</h3>
              <div className="space-y-3">
                <Buttons variant="text" color="add">Text Add</Buttons>
                <Buttons variant="contained" color="add">Contained Add</Buttons>
                <Buttons variant="outlined" color="add">Outlined Add</Buttons>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-700">Default (Gray)</h3>
              <div className="space-y-3">
                <Buttons variant="text" color="default">Text Default</Buttons>
                <Buttons variant="contained" color="default">Contained Default</Buttons>
                <Buttons variant="outlined" color="default">Outlined Default</Buttons>
              </div>
            </div>
          </div>
        </section>

        {/* Buttons with Icons */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Buttons with Icons</h2>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <p className="text-gray-600 mb-4">Buttons with properly aligned icons and text:</p>
            <div className="flex flex-wrap gap-4">
              <Buttons variant="contained" color="add" onClick={() => alert('Add clicked!')}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add New Item
              </Buttons>
              <Buttons variant="outlined" color="success" onClick={() => alert('Approve clicked!')}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Approve Request
              </Buttons>
              <Buttons variant="text" color="error" onClick={() => alert('Cancel clicked!')}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Cancel Action
              </Buttons>
              <Buttons variant="contained" color="success" size="large" onClick={() => alert('Success clicked!')}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Confirm Changes
              </Buttons>
            </div>
          </div>
        </section>

        {/* Interactive Demo */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Interactive Demo</h2>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <p className="text-gray-600 mb-4">Hover over the buttons to see the animations and effects:</p>
            <div className="flex flex-wrap gap-4">
              <Buttons variant="contained" color="add" onClick={() => alert('Add clicked!')}>
                Add New Item
              </Buttons>
              <Buttons variant="outlined" color="success" onClick={() => alert('Approve clicked!')}>
                Approve Request
              </Buttons>
              <Buttons variant="text" color="error" onClick={() => alert('Cancel clicked!')}>
                Cancel Action
              </Buttons>
              <Buttons variant="contained" color="success" size="large" onClick={() => alert('Success clicked!')}>
                Confirm Changes
              </Buttons>
            </div>
          </div>
        </section>

        {/* Usage Examples */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Usage Examples</h2>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium text-gray-700 mb-4">Form Actions</h3>
            <div className="flex justify-end gap-3">
              <Buttons variant="text" color="default">Cancel</Buttons>
              <Buttons variant="outlined" color="add">Save Draft</Buttons>
              <Buttons variant="contained" color="success">Save Changes</Buttons>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border mt-4">
            <h3 className="text-lg font-medium text-gray-700 mb-4">Card Actions</h3>
            <div className="flex gap-3">
              <Buttons variant="text" color="add" size="small">Edit</Buttons>
              <Buttons variant="text" color="error" size="small">Delete</Buttons>
              <Buttons variant="outlined" color="success" size="small">Approve</Buttons>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
