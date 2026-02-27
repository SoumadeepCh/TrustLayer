import argon2 from "argon2";

/**
 * Hash a password using Argon2id — the recommended variant for
 * password hashing because it provides resistance against both
 * side-channel (timing) attacks and GPU-based attacks.
 */
export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536, // 64 MB
    timeCost: 3,
    parallelism: 4,
  });
}

/**
 * Verify a password against an Argon2id hash.
 * argon2.verify is inherently timing-safe.
 */
export async function verifyPassword(
  hash: string,
  password: string
): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}
