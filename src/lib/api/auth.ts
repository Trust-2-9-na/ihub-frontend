const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';

export async function login(email: string, password: string) {
  const res = await fetch(`${BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) throw new Error("Login failed");
  return res.json(); 
}

export async function signupStudent(data: any) {
  const res = await fetch(`${BASE_URL}/signup/student`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error("Student signup failed");
  return res.json();
}

export async function signupMentor(data: any) {
  const res = await fetch(`${BASE_URL}/signup/mentor`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error("Mentor signup failed");
  return res.json();
}

export async function signupSupervisor(data: any) {
  const res = await fetch(`${BASE_URL}/signup/supervisor`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error("Supervisor signup failed");
  return res.json();
}