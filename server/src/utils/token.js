import jwt from "jsonwebtoken";

function getSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET is missing or shorter than 32 characters. Check your .env file.");
  }

  return secret;
}

// "audience" says what a token is for, so an activation token cannot be used to log in
export function signToken(userId, audience, expiresIn) {
  return jwt.sign({}, getSecret(), {
    algorithm: "HS256",
    subject: String(userId),
    audience,
    expiresIn
  });
}

// Returns the user id, or null if the token is wrong, expired or made for something else
export function verifyToken(token, audience) {
  const secret = getSecret();

  try {
    return jwt.verify(token, secret, { algorithms: ["HS256"], audience }).sub;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return null;
    }
    throw error;
  }
}