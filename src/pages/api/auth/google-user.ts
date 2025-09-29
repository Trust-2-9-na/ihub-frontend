import { NextApiRequest, NextApiResponse } from "next";

interface GoogleUserData {
  email: string;
  name: string;
  googleId: string;
  image?: string;
}

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  googleId?: string;
  image?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const { email, name, googleId, image }: GoogleUserData = req.body;

    if (!email || !name || !googleId) {
      return res.status(400).json({ 
        message: "Missing required fields: email, name, googleId" 
      });
    }

    // Check if user already exists by email
    const existingUser = await findUserByEmail(email);
    
    if (existingUser) {
      // Update existing user with Google ID
      const updatedUser = await updateUserGoogleId(existingUser.id, googleId, image);
      
      return res.status(200).json({
        success: true,
        user: updatedUser,
        token: generateToken(updatedUser),
        message: "User updated with Google account",
      });
    }

    // Create new user with Google account
    const newUser = await createGoogleUser({
      email,
      username: name,
      googleId,
      image,
      role: "student", // Default role for Google users
    });

    return res.status(201).json({
      success: true,
      user: newUser,
      token: generateToken(newUser),
      message: "Google user created successfully",
    });

  } catch (error) {
    console.error("Google user API error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// Mock functions - replace with actual database calls
async function findUserByEmail(email: string): Promise<User | null> {
  // TODO: Replace with actual database query
  // This is a mock implementation
  const mockUsers: User[] = [
    {
      id: "1",
      username: "john_doe",
      email: "john@example.com",
      role: "student",
      googleId: "google_123",
    },
  ];

  return mockUsers.find(user => user.email === email) || null;
}

async function updateUserGoogleId(
  userId: string, 
  googleId: string, 
  image?: string
): Promise<User> {
  // TODO: Replace with actual database update
  // This is a mock implementation
  return {
    id: userId,
    username: "updated_user",
    email: "user@example.com",
    role: "student",
    googleId,
    image,
  };
}

async function createGoogleUser(userData: {
  email: string;
  username: string;
  googleId: string;
  image?: string;
  role: string;
}): Promise<User> {
  // TODO: Replace with actual database insert
  // This is a mock implementation
  return {
    id: "new_user_id",
    username: userData.username,
    email: userData.email,
    role: userData.role,
    googleId: userData.googleId,
    image: userData.image,
  };
}

function generateToken(user: User): string {
  // TODO: Replace with actual JWT token generation
  // This is a mock implementation
  return `mock_token_${user.id}_${Date.now()}`;
}
