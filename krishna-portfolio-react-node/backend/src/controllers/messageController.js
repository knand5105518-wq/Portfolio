import { Message } from "../models/Message.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";

const REGEX_META = new Set([".", "*", "+", "?", "^", "$", "{", "}", "(", ")", "|", "[", "]", "\\"]);

function escapeRegex(value) {
  return [...value].map((char) => (REGEX_META.has(char) ? `\\${char}` : char)).join("");
}

/** Public endpoint — called by the portfolio contact form. */
export const createMessage = asyncHandler(async (req, res) => {
  const { name, email, message } = req.body;

  await Message.create({ name, email, message, ip: req.ip });
  res.status(201).json({ success: true, message: "Message received successfully." });
});

export const listMessages = asyncHandler(async (req, res) => {
  const { filter = "all", search = "", page = 1, limit = 20 } = req.query;

  const query = {};
  if (filter === "unread") query.isRead = false;
  if (filter === "read") query.isRead = true;
  if (search.trim()) {
    // Escape regex metacharacters so a search term is matched literally.
    const term = new RegExp(escapeRegex(search.trim()), "i");
    query.$or = [{ name: term }, { email: term }, { message: term }];
  }

  const perPage = Math.min(Number(limit) || 20, 100);
  const currentPage = Math.max(Number(page) || 1, 1);

  const [messages, total, unread] = await Promise.all([
    Message.find(query)
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage),
    Message.countDocuments(query),
    Message.countDocuments({ isRead: false }),
  ]);

  res.json({
    success: true,
    data: messages,
    meta: { total, unread, page: currentPage, pages: Math.ceil(total / perPage) || 1 },
  });
});

export const setRead = asyncHandler(async (req, res) => {
  const message = await Message.findByIdAndUpdate(
    req.params.id,
    { isRead: req.body.isRead !== false },
    { new: true }
  );
  if (!message) throw ApiError.notFound("Message not found");

  res.json({ success: true, message: "Message updated", data: message });
});

export const markAllRead = asyncHandler(async (req, res) => {
  const result = await Message.updateMany({ isRead: false }, { isRead: true });
  res.json({ success: true, message: "All messages marked as read", data: { updated: result.modifiedCount } });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findByIdAndDelete(req.params.id);
  if (!message) throw ApiError.notFound("Message not found");

  res.json({ success: true, message: "Message deleted", data: { id: message._id } });
});
