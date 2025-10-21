import jwt from 'jsonwebtoken';

// Assuming the JWT secret is stored in environment variables
const JWT_SECRET = process.env.JWT_SECRET;

interface DecodedToken {
  userId: string;
  // other claims if any
}

export async function verifyJwt(token: string): Promise<string | null> {
  if (!JWT_SECRET) {
    console.error('JWT_SECRET is not defined. Cannot verify token.');
    return null;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as DecodedToken;
    return decoded.userId;
  } catch (error) {
    console.error('JWT verification failed:', error);
    return null;
  }
}