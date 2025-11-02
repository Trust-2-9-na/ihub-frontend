import React from 'react';
import { CohortCard, CohortCardSkeleton, CohortGrid } from '../cohort';

export default function CohortCardShowcase() {
  // Sample cohort data
  const sampleCohorts = [
    {
      id: '1',
      name: 'Spring 2024 AI Cohort',
      members: 25,
      maxMembers: 30,
      description: 'Advanced Artificial Intelligence and Machine Learning cohort focusing on deep learning, neural networks, and practical AI applications.',
      startDate: '2024-01-15',
      endDate: '2024-06-15',
      status: 'active' as const,
      department: 'Computer Science'
    },
    {
      id: '2',
      name: 'Data Science Masters',
      members: 18,
      maxMembers: 20,
      description: 'Comprehensive data science program covering statistics, machine learning, and big data analytics.',
      startDate: '2024-02-01',
      endDate: '2024-08-01',
      status: 'active' as const,
      department: 'Data Science'
    },
    {
      id: '3',
      name: 'Cybersecurity Bootcamp',
      members: 0,
      maxMembers: 25,
      description: 'Intensive cybersecurity training program covering ethical hacking, network security, and incident response.',
      startDate: '2024-03-01',
      endDate: '2024-09-01',
      status: 'upcoming' as const,
      department: 'Information Security'
    },
    {
      id: '4',
      name: 'Web Development Cohort',
      members: 30,
      maxMembers: 30,
      description: 'Full-stack web development program covering modern frameworks, databases, and deployment strategies.',
      startDate: '2023-09-01',
      endDate: '2024-03-01',
      status: 'completed' as const,
      department: 'Software Engineering'
    },
    {
      id: '5',
      name: 'Mobile App Development',
      members: 12,
      maxMembers: 15,
      description: 'Cross-platform mobile app development using React Native and Flutter.',
      startDate: '2024-01-01',
      endDate: '2024-07-01',
      status: 'active' as const,
      department: 'Mobile Development'
    },
    {
      id: '6',
      name: 'Blockchain Technology',
      members: 8,
      maxMembers: 20,
      description: 'Comprehensive blockchain development program covering smart contracts, DeFi, and Web3 technologies.',
      startDate: '2023-06-01',
      endDate: '2023-12-01',
      status: 'inactive' as const,
      department: 'Blockchain'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="container mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Polished Cohort Cards Showcase
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Experience the enhanced cohort card components with modern styling, 
            interactive elements, and comprehensive information display.
          </p>
        </div>

        {/* Individual Card Examples */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Individual Card Examples</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {/* Active Cohort */}
            <CohortCard
              {...sampleCohorts[0]}
              onViewDetails={() => console.log('View details clicked')}
              onEdit={() => console.log('Edit clicked')}
              onDelete={() => console.log('Delete clicked')}
            />

            {/* Upcoming Cohort */}
            <CohortCard
              {...sampleCohorts[2]}
              onViewDetails={() => console.log('View details clicked')}
              onEdit={() => console.log('Edit clicked')}
              onDelete={() => console.log('Delete clicked')}
            />

            {/* Completed Cohort */}
            <CohortCard
              {...sampleCohorts[3]}
              onViewDetails={() => console.log('View details clicked')}
              onEdit={() => console.log('Edit clicked')}
              onDelete={() => console.log('Delete clicked')}
            />
          </div>

          {/* Loading State */}
          <div className="mb-12">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Loading State</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <CohortCardSkeleton />
              <CohortCardSkeleton />
              <CohortCardSkeleton />
            </div>
          </div>
        </div>

        {/* Grid Layout Examples */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Grid Layout Examples</h2>
          
          {/* 3 Column Grid */}
          <div className="mb-12">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">3 Column Grid (Default)</h3>
            <CohortGrid
              cohorts={sampleCohorts.slice(0, 6)}
              onViewDetails={(cohort) => console.log('View details:', cohort.name)}
              onEdit={(cohort) => console.log('Edit:', cohort.name)}
              onDelete={(cohort) => console.log('Delete:', cohort.name)}
              columns={3}
            />
          </div>

          {/* 2 Column Grid */}
          <div className="mb-12">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">2 Column Grid</h3>
            <CohortGrid
              cohorts={sampleCohorts.slice(0, 4)}
              onViewDetails={(cohort) => console.log('View details:', cohort.name)}
              onEdit={(cohort) => console.log('Edit:', cohort.name)}
              onDelete={(cohort) => console.log('Delete:', cohort.name)}
              columns={2}
            />
          </div>

          {/* 4 Column Grid */}
          <div className="mb-12">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">4 Column Grid</h3>
            <CohortGrid
              cohorts={sampleCohorts.slice(0, 4)}
              onViewDetails={(cohort) => console.log('View details:', cohort.name)}
              onEdit={(cohort) => console.log('Edit:', cohort.name)}
              onDelete={(cohort) => console.log('Delete:', cohort.name)}
              columns={4}
            />
          </div>
        </div>

        {/* Empty State */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Empty State</h2>
          <CohortGrid
            cohorts={[]}
            onViewDetails={() => {}}
            onEdit={() => {}}
            onDelete={() => {}}
          />
        </div>

        {/* Loading State Grid */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Loading State Grid</h2>
          <CohortGrid
            cohorts={[]}
            loading={true}
            onViewDetails={() => {}}
            onEdit={() => {}}
            onDelete={() => {}}
          />
        </div>

        {/* Features Showcase */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Enhanced Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Interactive Elements</h3>
              <p className="text-gray-600 text-sm">
                Hover effects, smooth transitions, and interactive action buttons for enhanced user experience.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Status Indicators</h3>
              <p className="text-gray-600 text-sm">
                Clear status badges with icons and color coding for active, inactive, upcoming, and completed cohorts.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Progress Tracking</h3>
              <p className="text-gray-600 text-sm">
                Visual progress bars, member counts, and days remaining indicators for better cohort management.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Responsive Design</h3>
              <p className="text-gray-600 text-sm">
                Fully responsive layouts that adapt to different screen sizes and device types.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Customizable</h3>
              <p className="text-gray-600 text-sm">
                Flexible props and styling options to customize appearance and behavior for different use cases.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Accessible</h3>
              <p className="text-gray-600 text-sm">
                Built with accessibility in mind, including proper ARIA labels and keyboard navigation support.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
