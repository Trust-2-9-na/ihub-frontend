// Utility function to get the appropriate dashboard path based on user role and admin type
export function getDashboardPath(role: string, adminType?: string): string {
  // Normalize role to lowercase for consistent comparison
  const normalizedRole = role.toLowerCase();
  
  switch (normalizedRole) {
    case "admin":
      // Redirect to specific admin dashboard based on admin type
      if (adminType === 'SystemAdmin') {
        return "/dashboard/admin/system";
      } else if (adminType === 'OpsAdmin') {
        return "/dashboard/admin/operations";
      } else {
        // Default to operations admin if adminType is not specified
        return "/dashboard/admin/operations";
      }
    case "mentor":
      return "/dashboard/mentor";
    case "student":
      return "/dashboard/student";
    case "supervisor":
      return "/dashboard/supervisor";
    default:
      console.warn(`Unknown role: ${role}, redirecting to general dashboard`);
      return "/dashboard"; // fallback to general dashboard
  }
}
