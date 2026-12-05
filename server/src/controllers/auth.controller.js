import bcrypt from "bcryptjs";
import { User } from "../models/index.js";
import AppError from "../utils/AppError.js";
import { signToken, verifyToken } from "../utils/token.js";

const MAX_FAILED_LOGINS = 5;
const LOCK_TIME_MS = 60 * 1000;

// Only these fields are sent to the front-end
const publicUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  role: user.role
});

export async function register(req, res) {
  const { fullName, email, phone, password, role } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  if (await User.exists({ email: normalizedEmail })) {
    throw new AppError("This email is already registered", 409);
  }

  // Fields are picked one by one, so a client cannot set "status". It starts as "inactive".
  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    role,
    passwordHash: await bcrypt.hash(password, 12)
  });

  const data = { user: publicUser(user) };

  // There is no email service yet, so in development only the token is returned
  if (process.env.NODE_ENV === "development") {
    data.activationToken = signToken(user._id, "activation", "24h");
  }

  res.status(201).json({ status: "success", data });
}

export async function activate(req, res) {
  const userId = verifyToken(req.body.token.trim(), "activation");

  // Only an "inactive" account can be activated, so a suspended one stays suspended
  const user = userId
    ? await User.findOneAndUpdate({ _id: userId, status: "inactive" }, { $set: { status: "active" } })
    : null;

  if (!user) {
    throw new AppError("The activation token is invalid, expired or already used");
  }

  res.json({ status: "success", data: { message: "Account activated" } });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
  const wrongCredentials = new AppError("Wrong email or password", 401);

  if (!user) {
    throw wrongCredentials;
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new AppError("Too many attempts. Try again in a minute", 429);
  }

  if (!(await bcrypt.compare(password, user.passwordHash))) {
    const updated = await User.findByIdAndUpdate(
      user._id,
      { $inc: { failedLogins: 1 } },
      { returnDocument: "after" }
    );

    if (updated.failedLogins >= MAX_FAILED_LOGINS) {
      await User.findByIdAndUpdate(user._id, {
        $set: { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_TIME_MS) }
      });
    }

    throw wrongCredentials;
  }

  // Account state is checked after the password, so strangers cannot probe it
  if (user.status !== "active") {
    throw new AppError(`This account is ${user.status}`, 403, { accountStatus: user.status });
  }

  await User.findByIdAndUpdate(user._id, { $set: { failedLogins: 0 }, $unset: { lockedUntil: 1 } });

  const token = signToken(user._id, "login", process.env.JWT_EXPIRES_IN || "1d");

  res.json({ status: "success", data: { token, user: publicUser(user) } });
}

export function getMe(req, res) {
  res.json({ status: "success", data: { user: publicUser(req.user) } });
}
