const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9000";

/**
 * Generic helper to handle API responses in a consistent way
 */
async function handleResponse(res: Response) {
  const contentType = res.headers.get("content-type");
  const isJSON = contentType && contentType.includes("application/json");

  const responseData = isJSON ? await res.json() : await res.text();

  if (!res.ok) {
    // Re-throw with backend error message + status code
    throw {
      status: res.status,
      message: responseData?.message || "Request failed",
      error: responseData?.error || null,
      raw: responseData,
    };
  }

  // Return uniform structure
  return {
    status: res.status,
    message: responseData?.message || "Success",
    data: responseData?.data || responseData, // fallback in case backend doesn't wrap
  };
}

/**
 * 🔑 LOGIN
 */
export async function login(email: string, password: string) {
  const res = await fetch(`${BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(res);
}

/**
 * 🎓 SIGNUP - STUDENT
 */
export async function signupStudent(data: any) {
  const res = await fetch(`${BASE_URL}/signup/student`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

/**
 * 🧑‍🏫 SIGNUP - MENTOR
 */
export async function signupMentor(data: any) {
  const res = await fetch(`${BASE_URL}/signup/mentor`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

/**
 * 👨‍💼 SIGNUP - SUPERVISOR
 */
export async function signupSupervisor(data: any) {
  const res = await fetch(`${BASE_URL}/signup/supervisor`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}
