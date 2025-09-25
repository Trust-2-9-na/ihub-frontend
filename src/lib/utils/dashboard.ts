// Utility function to get the appropriate dashboard path based on user role
export function getDashboardPath(role: string): string {
  // Normalize role to lowercase for consistent comparison
  const normalizedRole = role.toLowerCase();
  
  switch (normalizedRole) {
    case "admin":
      return "/dashboard/admin";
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
