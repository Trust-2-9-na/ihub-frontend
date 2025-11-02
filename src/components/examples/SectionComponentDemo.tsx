import React from 'react';
import { SectionComponent } from '../components';

// Mock CardsComponent for demonstration
const CardsComponent = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {[1, 2, 3].map((item) => (
      <div key={item} className="card card-hover">
        <div className="card-body">
          <h3 className="card-title">Feature {item}</h3>
          <p className="card-description">
            This is a sample feature card demonstrating the unified styling system.
          </p>
          <div className="card-actions">
            <button className="btn btn-primary btn-sm">Learn More</button>
          </div>
        </div>
      </div>
    ))}
  </div>
);

export default function SectionComponentDemo() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Example 1: Basic usage as shown in your request */}
      <SectionComponent id="features" className="bg-gray-100">
        <div className="container mx-auto px-4 py-8">
          <h2 className="text-2xl font-bold mb-4">Our Features</h2>
          <CardsComponent />
        </div>
      </SectionComponent>

      {/* Example 2: With built-in container and padding */}
      <SectionComponent 
        id="services" 
        className="bg-white" 
        container={true}
        padding="lg"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">Our Services</h2>
        <CardsComponent />
      </SectionComponent>

      {/* Example 3: Centered content with max width */}
      <SectionComponent 
        id="about" 
        className="bg-gradient-to-r from-blue-50 to-indigo-50" 
        container={true}
        padding="xl"
        centered={true}
        maxWidth="2xl"
      >
        <h2 className="text-3xl font-bold mb-4 text-center">About Us</h2>
        <p className="text-lg text-gray-700 text-center mb-8">
          We provide innovative solutions using our unified design system.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="card">
            <div className="card-body">
              <h3 className="card-title">Mission</h3>
              <p className="card-description">
                To deliver exceptional user experiences through consistent design.
              </p>
            </div>
          </div>
          <div className="card">
            <div className="card-body">
              <h3 className="card-title">Vision</h3>
              <p className="card-description">
                To be the leading provider of innovative web solutions.
              </p>
            </div>
          </div>
        </div>
      </SectionComponent>

      {/* Example 4: Using theme colors */}
      <SectionComponent 
        id="contact" 
        className="bg-primary-50" 
        container={true}
        padding="lg"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4 text-primary-900">Contact Us</h2>
          <p className="text-primary-700 mb-6">
            Get in touch with our team for more information.
          </p>
          <button className="btn btn-primary btn-lg">
            Contact Now
          </button>
        </div>
      </SectionComponent>

      {/* Example 5: Minimal padding */}
      <SectionComponent 
        id="footer" 
        className="bg-gray-900 text-white" 
        padding="sm"
      >
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2024 iHub Management System. All rights reserved.</p>
        </div>
      </SectionComponent>
    </div>
  );
}
