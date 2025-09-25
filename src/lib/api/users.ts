const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export async function getUserProfile(userId: string) {
  const res = await fetch(`${BASE_URL}/users/${userId}`);

  if (!res.ok) throw new Error("Failed to fetch user profile");
  return res.json(); // { id, name, email, role, ... }
}