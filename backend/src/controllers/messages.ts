import { Request, Response } from 'express';
import Message from '../models/Message.js';
import Trade from '../models/Trade.js';

// GET /api/messages/:tradeId — Get conversation for a trade
export const getMessages = async (req: Request, res: Response) => {
  try {
    const { tradeId } = req.params;
    const user = (req as any).user;

    // Verify user is part of the trade
    const trade = await Trade.findById(tradeId);
    if (!trade) return res.status(404).json({ message: 'Trade not found' });

    const isParticipant =
      trade.sellerId.toString() === user._id.toString() ||
      trade.buyerId?.toString() === user._id.toString();
    if (!isParticipant) return res.status(403).json({ message: 'Not authorized' });

    // Mark incoming messages as read
    await Message.updateMany({ tradeId, receiverId: user._id, read: false }, { read: true });

    const messages = await Message.find({ tradeId })
      .sort({ createdAt: 1 })
      .populate('senderId', 'fullName role companyName');

    res.json({ messages });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/messages/:tradeId — Send a message in a trade conversation
export const sendMessage = async (req: Request, res: Response) => {
  try {
    const { tradeId } = req.params;
    const { content, type = 'text' } = req.body;
    const user = (req as any).user;

    const trade = await Trade.findById(tradeId as string);
    if (!trade) return res.status(404).json({ message: 'Trade not found' });

    // Determine receiver
    const receiverId = trade.sellerId.toString() === user._id.toString()
      ? trade.buyerId
      : trade.sellerId;

    if (!receiverId) return res.status(400).json({ message: 'No counterpart in this trade yet' });

    const message = await Message.create({
      tradeId: tradeId as any,
      senderId: user._id,
      receiverId: receiverId as any,
      content,
      type,
    });

    res.status(201).json(message);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/messages/unread — Count unread messages for the logged-in user
export const getUnreadCount = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const count = await Message.countDocuments({ receiverId: user._id, read: false });
    res.json({ unread: count });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/messages/conversations — List all conversations (trades with latest message)
export const getConversations = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;

    // Find trades the user is involved in
    const trades = await Trade.find({
      $or: [{ sellerId: user._id }, { buyerId: user._id }],
    }).populate('sellerId buyerId', 'fullName role companyName');

    const conversations = await Promise.all(
      trades.map(async (trade) => {
        const latestMsg = await Message.findOne({ tradeId: trade._id })
          .sort({ createdAt: -1 });
        const unreadCount = await Message.countDocuments({
          tradeId: trade._id,
          receiverId: user._id,
          read: false,
        });
        const counterpart =
          trade.sellerId.toString() === user._id.toString()
            ? trade.buyerId
            : trade.sellerId;

        return {
          tradeId: trade._id,
          item: trade.item,
          status: trade.status,
          counterpart,
          lastMessage: latestMsg?.content || null,
          lastMessageAt: latestMsg?.createdAt || trade.createdAt,
          unread: unreadCount,
        };
      })
    );

    // Sort by most recent activity
    conversations.sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());

    res.json({ conversations });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
