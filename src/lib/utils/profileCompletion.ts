import { User } from '../../context/AuthContext';

/**
 * Checks if a user's profile is complete based on their role
 * @param user - The user object to check
 * @returns boolean - true if profile is complete, false otherwise
 */
export const isProfileComplete = (user: User | null): boolean => {
  if (!user) return false;

  // Check base profile fields (required for all users)
  const baseFieldsComplete = !!(
    user.first_name &&
    user.last_name &&
    user.phone &&
    user.address &&
    user.bio
  );

  if (!baseFieldsComplete) return false;

  // Check role-specific fields
  switch (user.role) {
    case 'student':
      return !!(
        user.school &&
        user.program &&
        user.year_of_study
      );
    
    case 'mentor':
    case 'supervisor':
      return !!(
        user.department &&
        user.organization &&
        user.expertise &&
        user.years_exp !== undefined &&
        user.years_exp > 0
      );
    
    case 'admin':
      // Admins might not need additional profile fields
      return true;
    
    default:
      return false;
  }
};

/**
 * Gets the missing profile fields for a user
 * @param user - The user object to check
 * @returns string[] - Array of missing field names
 */
export const getMissingProfileFields = (user: User | null): string[] => {
  if (!user) return ['user'];

  const missingFields: string[] = [];

  // Check base profile fields
  if (!user.first_name) missingFields.push('first_name');
  if (!user.last_name) missingFields.push('last_name');
  if (!user.phone) missingFields.push('phone');
  if (!user.address) missingFields.push('address');
  if (!user.bio) missingFields.push('bio');

  // Check role-specific fields
  switch (user.role) {
    case 'student':
      if (!user.school) missingFields.push('school');
      if (!user.program) missingFields.push('program');
      if (!user.year_of_study) missingFields.push('year_of_study');
      break;
    
    case 'mentor':
    case 'supervisor':
      if (!user.department) missingFields.push('department');
      if (!user.organization) missingFields.push('organization');
      if (!user.expertise) missingFields.push('expertise');
      if (!user.years_exp || user.years_exp <= 0) missingFields.push('years_exp');
      break;
  }

  return missingFields;
};

/**
 * Gets a user-friendly description of missing profile fields
 * @param user - The user object to check
 * @returns string - Description of what needs to be completed
 */
export const getProfileCompletionMessage = (user: User | null): string => {
  const missingFields = getMissingProfileFields(user);
  
  if (missingFields.length === 0) {
    return 'Your profile is complete!';
  }

  const fieldLabels: Record<string, string> = {
    first_name: 'First Name',
    last_name: 'Last Name',
    phone: 'Phone Number',
    address: 'Address',
    bio: 'Bio',
    school: 'School/University',
    program: 'Program',
    year_of_study: 'Year of Study',
    department: 'Department',
    organization: 'Organization',
    expertise: 'Expertise',
    years_exp: 'Years of Experience'
  };

  const missingLabels = missingFields.map(field => fieldLabels[field] || field);
  
  if (missingLabels.length === 1) {
    return `Please complete your ${missingLabels[0]} to access the dashboard.`;
  } else if (missingLabels.length <= 3) {
    return `Please complete your ${missingLabels.join(', ')} to access the dashboard.`;
  } else {
    return `Please complete your profile information (${missingLabels.length} fields missing) to access the dashboard.`;
  }
};
