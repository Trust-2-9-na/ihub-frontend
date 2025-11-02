const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9000/api";





/*================================================================================
 *        Generic helper to handle API responses in a consistent way
 =================================================================================*/
async function handleResponse(res: Response) {
  const contentType = res.headers.get("content-type");
  const isJSON = contentType && contentType.includes("application/json");

  let responseData;
  try {
    if (isJSON) {
      // Check if response has content before parsing
      const text = await res.text();
      if (!text || !text.trim()) {
        responseData = {};
      } else {
        const trimmedText = text.trim();
        if (trimmedText.startsWith('{') || trimmedText.startsWith('[')) {
          responseData = JSON.parse(trimmedText);
        } else {
          // Not valid JSON, treat as text
          responseData = trimmedText;
        }
      }
    } else {
      responseData = await res.text();
    }
  } catch (parseError) {
    console.error('Failed to parse response:', parseError);
    responseData = isJSON ? {} : '';
  }

  // console.log("handleResponse - Status:", res.status);
  // console.log("handleResponse - Response data:", responseData);

  if (!res.ok) {
    // Re-throw with backend error message + status code
    throw {
      status: res.status,
      message: responseData?.message || responseData?.status || "Request failed",
      error: responseData?.error || null,
      raw: responseData,
    };
  }

  // Return uniform structure
  const result = {
    status: res.status,
    message: responseData?.message || "Success",
    data: responseData?.data || responseData, // fallback in case backend doesn't wrap
  };

  // If data is a string (double-wrapped JSON), parse it
  if (typeof result.data === 'string') {
    try {
      result.data = JSON.parse(result.data);
    } catch (error) {
      console.error('Failed to parse double-wrapped JSON data:', error);
    }
  }
  return result;
}






/********************************************************************************
 *                                🔑 LOGIN
 *******************************************************************************/
export async function login(email: string, password: string) {
  const res = await fetch(`${BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    // Include credentials so backend can set HttpOnly session_id cookie
    credentials: 'include',
  });
  return handleResponse(res);
}






/********************************************************************************
 *                              🎓 SIGNUP - STUDENT
 *******************************************************************************/
export async function signupStudent(data: any) {
  const res = await fetch(`${BASE_URL}/signup/student`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}






/********************************************************************************
 *                             🧑‍🏫 SIGNUP - MENTOR
 *******************************************************************************/
export async function signupMentor(data: any) {
  const res = await fetch(`${BASE_URL}/signup/mentor`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}






/********************************************************************************
 *                         👨‍💼 SIGNUP - SUPERVISOR
 *******************************************************************************/
export async function signupSupervisor(data: any) {
  const res = await fetch(`${BASE_URL}/signup/supervisor`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}




/********************************************************************************
 *                      🔧 SIGNUP - OPSADMIN
 *******************************************************************************/
export async function signupOpsAdmin(data: any) {
  const res = await fetch(`${BASE_URL}/signup/opsadmin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}



/********************************************************************************
 *                    🔑 FORGOT PASSWORD
 *******************************************************************************/
export async function forgotPassword(email: string) {
  const res = await fetch(`${BASE_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  return handleResponse(res);
}