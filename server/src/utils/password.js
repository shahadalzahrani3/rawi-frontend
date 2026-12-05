export function isStrongPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    Buffer.byteLength(password, "utf8") <= 72 &&
    /[A-Za-z\u0621-\u064A]/.test(password) &&
    /\d/.test(password)
  );
}
