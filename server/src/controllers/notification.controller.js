import { Notification } from "../models/index.js";
import AppError from "../utils/AppError.js";
import { checkId } from "../utils/validate.js";

// Get notifications for the logged-in user
export async function getMyNotifications(req, res) {
  const notifications = await Notification.find({
    user: req.user._id,
  }).sort({ createdAt: -1 });

  res.json({
    status: "success",
    data: { notifications },
  });
}

// Mark one notification as read
export async function markNotificationRead(req, res) {
  checkId(req.params.id);

  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    throw new AppError("Notification not found", 404);
  }

  if (!notification.user.equals(req.user._id)) {
    throw new AppError(
      "You cannot update this notification",
      403
    );
  }

  notification.read = true;
  await notification.save();

  res.json({
    status: "success",
    data: { notification },
  });
}

// Delete one notification
export async function deleteNotification(req, res) {
  checkId(req.params.id);

  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    throw new AppError("Notification not found", 404);
  }

  if (!notification.user.equals(req.user._id)) {
    throw new AppError(
      "You cannot delete this notification",
      403
    );
  }

  await notification.deleteOne();

  res.status(204).end();
}