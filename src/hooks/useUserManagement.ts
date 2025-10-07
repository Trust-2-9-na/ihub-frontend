import { useState, useEffect } from "react";
import { User, UserStats, UserFilters } from "../../types/user";

// Mock data - replace with actual API calls
const mockUsers: User[] = [
  {
    id: "1",
    username: "john_doe",
    email: "john.doe@university.edu",
    role: "student",
    firstName: "John",
    lastName: "Doe",
    phone: "+1-555-0123",
    school: "University of Technology",
    program: "Computer Science",
    yearOfStudy: "3rd Year",
    status: "active",
    createdAt: "2023-09-15",
    lastLogin: "2024-01-20"
  },
  {
    id: "2",
    username: "sarah_smith",
    email: "sarah.smith@university.edu",
    role: "mentor",
    firstName: "Sarah",
    lastName: "Smith",
    phone: "+1-555-0124",
    department: "Computer Science",
    organization: "Tech Corp",
    expertise: "Machine Learning",
    yearsExp: 8,
    status: "active",
    createdAt: "2023-08-20",
    lastLogin: "2024-01-19"
  },
  {
    id: "3",
    username: "mike_johnson",
    email: "mike.johnson@university.edu",
    role: "supervisor",
    firstName: "Mike",
    lastName: "Johnson",
    phone: "+1-555-0125",
    department: "Engineering",
    organization: "University of Technology",
    expertise: "Software Engineering",
    yearsExp: 15,
    status: "active",
    createdAt: "2023-07-10",
    lastLogin: "2024-01-18"
  },
  {
    id: "4",
    username: "alex_wilson",
    email: "alex.wilson@university.edu",
    role: "student",
    firstName: "Alex",
    lastName: "Wilson",
    phone: "+1-555-0126",
    school: "University of Technology",
    program: "Data Science",
    yearOfStudy: "2nd Year",
    status: "pending",
    createdAt: "2024-01-15",
    lastLogin: "2024-01-15"
  },
  {
    id: "5",
    username: "emma_brown",
    email: "emma.brown@university.edu",
    role: "mentor",
    firstName: "Emma",
    lastName: "Brown",
    phone: "+1-555-0127",
    department: "Data Science",
    organization: "DataCorp",
    expertise: "Data Analytics",
    yearsExp: 6,
    status: "disabled",
    createdAt: "2023-06-05",
    lastLogin: "2023-12-10"
  }
];

export function useUserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<UserFilters>({
    searchTerm: "",
    roleFilter: "all",
    statusFilter: "all"
  });

  // Load users
  useEffect(() => {
    setTimeout(() => {
      setUsers(mockUsers);
      setFilteredUsers(mockUsers);
      setLoading(false);
    }, 1000);
  }, []);

  // Filter users based on search term and filters
  useEffect(() => {
    let filtered = users;

    // Search filter
    if (filters.searchTerm) {
      filtered = filtered.filter(user =>
        user.username.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        user.firstName.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        user.lastName.toLowerCase().includes(filters.searchTerm.toLowerCase())
      );
    }

    // Role filter
    if (filters.roleFilter !== "all") {
      filtered = filtered.filter(user => user.role === filters.roleFilter);
    }

    // Status filter
    if (filters.statusFilter !== "all") {
      filtered = filtered.filter(user => user.status === filters.statusFilter);
    }

    setFilteredUsers(filtered);
  }, [users, filters]);

  // Calculate user statistics
  const userStats: UserStats = {
    total: users.length,
    students: users.filter(u => u.role === "student").length,
    mentors: users.filter(u => u.role === "mentor").length,
    supervisors: users.filter(u => u.role === "supervisor").length,
    active: users.filter(u => u.status === "active").length,
    pending: users.filter(u => u.status === "pending").length,
    disabled: users.filter(u => u.status === "disabled").length,
  };

  // Toggle user status
  const toggleUserStatus = (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "disabled" : "active";
    
    setUsers(prevUsers => 
      prevUsers.map(user => 
        user.id === userId 
          ? { ...user, status: newStatus as "active" | "disabled" | "pending" }
          : user
      )
    );
    
    // Here you would typically make an API call to update the user status
    console.log(`User ${userId} status changed to ${newStatus}`);
  };

  // Bulk enable all filtered users
  const enableAllFiltered = () => {
    setUsers(prevUsers => 
      prevUsers.map(user => 
        filteredUsers.some(fu => fu.id === user.id) 
          ? { ...user, status: "active" as "active" | "disabled" | "pending" }
          : user
      )
    );
  };

  // Bulk disable all filtered users
  const disableAllFiltered = () => {
    setUsers(prevUsers => 
      prevUsers.map(user => 
        filteredUsers.some(fu => fu.id === user.id) 
          ? { ...user, status: "disabled" as "active" | "disabled" | "pending" }
          : user
      )
    );
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      searchTerm: "",
      roleFilter: "all",
      statusFilter: "all"
    });
  };

  return {
    users,
    filteredUsers,
    loading,
    filters,
    userStats,
    setFilters,
    clearFilters,
    toggleUserStatus,
    enableAllFiltered,
    disableAllFiltered
  };
}
