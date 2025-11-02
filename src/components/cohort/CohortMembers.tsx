import React, { useState, useEffect } from 'react';
import { User } from '../../types/cohort';
import { Users, Mail, Calendar, User as UserIcon, GraduationCap, UserCheck, MessageCircle } from 'lucide-react';
import { Buttons } from '../buttons/index';
interface CohortMembersProps {
  cohortId: string;
}

export default function CohortMembers({ cohortId }: CohortMembersProps) {
  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Categories for filtering
  const categories = ['all', 'supervisor', 'mentor', 'members'];

  useEffect(() => {
    fetchMembers();
  }, [cohortId]);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock data - replace with actual API call
      const mockMembers: User[] = [
        {
          id: '1',
          name: 'Dr. Sarah Johnson',
          email: 'sarah.johnson@university.edu',
          role: 'supervisor',
          avatar: null,
          status: 'active',
          joinedAt: '2024-01-15T00:00:00Z',
        },
        {
          id: '2',
          name: 'Prof. Michael Chen',
          email: 'michael.chen@university.edu',
          role: 'mentor',
          avatar: null,
          status: 'active',
          joinedAt: '2024-01-15T00:00:00Z',
        },
        {
          id: '3',
          name: 'Alice Johnson',
          email: 'alice.johnson@university.edu',
          role: 'student',
          avatar: null,
          status: 'active',
          joinedAt: '2024-01-15T00:00:00Z',
        },
        {
          id: '4',
          name: 'Bob Smith',
          email: 'bob.smith@university.edu',
          role: 'student',
          avatar: null,
          status: 'active',
          joinedAt: '2024-01-15T00:00:00Z',
        },
        {
          id: '5',
          name: 'Carol Davis',
          email: 'carol.davis@university.edu',
          role: 'student',
          avatar: null,
          status: 'active',
          joinedAt: '2024-01-15T00:00:00Z',
        },
        {
          id: '6',
          name: 'David Wilson',
          email: 'david.wilson@university.edu',
          role: 'student',
          avatar: null,
          status: 'active',
          joinedAt: '2024-01-15T00:00:00Z',
        },
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setMembers(mockMembers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch members');
      console.error('Error fetching members:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter members based on selected category
  const filteredMembers = members.filter(member => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'supervisor') return member.role === 'supervisor';
    if (selectedCategory === 'mentor') return member.role === 'mentor';
    if (selectedCategory === 'members') return member.role === 'student';
    return true;
  });

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'supervisor':
        return 'bg-purple-100 text-purple-800 border border-purple-200';
      case 'mentor':
        return 'bg-blue-100 text-blue-800 border border-blue-200';
      case 'student':
        return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'supervisor':
        return <UserCheck size={16} className="text-purple-600" />;
      case 'mentor':
        return <GraduationCap size={16} className="text-blue-600" />;
      case 'student':
        return <UserIcon size={16} className="text-emerald-600" />;
      default:
        return <UserIcon size={16} className="text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
              <Users className="w-5 h-5 text-white" size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Cohort Members</h2>
          </div>
        </div>
        <div className="p-8">
          <div className="text-center py-16">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-100 border-t-blue-600 mx-auto mb-6"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Users className="text-blue-600" size={24} />
              </div>
            </div>
            <p className="text-gray-600 font-medium">Loading members...</p>
            <p className="text-sm text-gray-500 mt-1">Please wait while we fetch the latest data</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
              <Users className="w-5 h-5 text-white" size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Cohort Members</h2>
            <div className="flex items-center px-3 py-1 bg-gradient-to-r from-teal-100 to-cyan-100 text-teal-800 rounded-full text-sm font-semibold border border-teal-200">
              {filteredMembers.length} Members
            </div>
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-1">Manage and view all cohort members and their roles</p>
      </div>

      <div className="p-8">
        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((category) => (
            <Buttons key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                selectedCategory === category
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:shadow-sm'
              }`}
            >
              {category === 'all' ? 'All Members' : category === 'supervisor' ? 'Supervisor' : category === 'mentor' ? 'Mentor' : category === 'members' ? 'Students' : category}
            </Buttons>
          ))}
        </div>

        {error ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Members</h4>
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users className="text-gray-400" size={32} />
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">No members found</h4>
            <p className="text-gray-500 max-w-md mx-auto">
              {selectedCategory === 'all' 
                ? 'No members are currently in this cohort.' 
                : `No ${selectedCategory} found matching your criteria.`
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-slate-50 via-blue-50 to-slate-50 border-b-2 border-blue-100">
                <tr>
                  <th className="px-6 py-5 text-left">
                    <div className="flex items-center space-x-2">
                      <UserIcon className="text-blue-600" size={16} />
                      <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Member</span>
                    </div>
                  </th>
                  <th className="px-6 py-5 text-left">
                    <div className="flex items-center space-x-2">
                      <Mail className="text-blue-600" size={16} />
                      <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Contact</span>
                    </div>
                  </th>
                  <th className="px-6 py-5 text-left">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Role</span>
                    </div>
                  </th>
                  <th className="px-6 py-5 text-left">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-sm"></div>
                      <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Status</span>
                    </div>
                  </th>
                  <th className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Actions</span>
                      <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filteredMembers.map((member, index) => (
                  <tr 
                    key={member.id} 
                    className={`hover:bg-gray-50 transition-colors duration-200 ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                    }`}
                  >
                    {/* Member */}
                    <td className="px-6 py-5">
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0 w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm border border-gray-200">
                          {getRoleIcon(member.role)}
                        </div>
                        <div className="flex flex-col">
                          <div className="text-sm font-semibold text-gray-900">{member.name}</div>
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{member.email}</div>
                    </td>

                    {/* Role */}
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${getRoleColor(member.role)}`}>
                        {getRoleIcon(member.role)}
                        <span className="ml-1.5 capitalize font-medium">{member.role}</span>
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full mr-1.5"></div>
                        <span className="capitalize font-medium">{member.status}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-5 whitespace-nowrap text-right">
                      <div className="flex justify-end space-x-1">
                        <Buttons
                          className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all duration-200 group"
                          title="Send Message"
                        >
                          <MessageCircle size={18} className="group-hover:scale-110 transition-transform duration-200" />
                        </Buttons>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
