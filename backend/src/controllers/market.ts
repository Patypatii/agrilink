import { Request, Response } from 'express';
import Trade from '../models/Trade.js';
import PriceTrend from '../models/PriceTrend.js';
import User from '../models/User.js';
import Message from '../models/Message.js';
import { syncMarketPrices } from '../services/ujuziKilimo.js';

// GET /api/market/:id
export const getTradeById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const trade = await Trade.findById(id).populate('sellerId buyerId', 'fullName role companyName location');
    if (!trade) return res.status(404).json({ message: 'Trade not found' });

    // Verify user is part of the trade
    const isParticipant =
      trade.sellerId._id.toString() === user._id.toString() ||
      (trade.buyerId && trade.buyerId._id.toString() === user._id.toString());
    
    if (!isParticipant) return res.status(403).json({ message: 'Not authorized to view this trade' });

    res.json(trade);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching trade', error });
  }
};

// GET /api/market — All trades (for dashboards)
export const getAllTrades = async (req: Request, res: Response) => {
  try {
    const { status, crop, limit = 20, page = 1 } = req.query;
    const filter: any = {};
    if (status) filter.status = status;
    if (crop) filter.item = new RegExp(crop as string, 'i');

    const trades = await Trade.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Trade.countDocuments(filter);

    // Format for both admin & mobile UI
    const formatted = trades.map(t => ({
      id: t._id,
      item: t.item,
      farmer: t.farmer,
      amount: `${t.quantity} kg`,
      total: `KES ${t.total.toLocaleString()}`,
      status: t.status,
      date: t.createdAt.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }),
      location: t.location,
    }));

    res.json({ trades: formatted, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/market/stats — Platform-wide stats
export const getMarketStats = async (req: Request, res: Response) => {
  try {
    const [totalTrades, activeTrades, completedTrades] = await Promise.all([
      Trade.countDocuments(),
      Trade.countDocuments({ status: { $in: ['Pending', 'Accepted'] } }),
      Trade.countDocuments({ status: 'Completed' }),
    ]);

    // Total volume & revenue
    const agg = await Trade.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$total' }, totalKg: { $sum: '$quantity' } } }
    ]);

    const stats = agg[0] || { totalRevenue: 0, totalKg: 0 };

    // Latest 5 price trends
    const prices = await PriceTrend.find()
      .sort({ date: -1 })
      .limit(10);

    res.json({
      totalTrades,
      activeTrades,
      completedTrades,
      totalRevenue: `KES ${stats.totalRevenue.toLocaleString()}`,
      totalVolume: `${(stats.totalKg / 1000).toFixed(1)} Tons`,
      latestPrices: prices
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/market — Create a new trade listing
export const createTrade = async (req: Request, res: Response) => {
  try {
    const { item, quantity, pricePerKg, location, notes, buyerId } = req.body;
    const user = (req as any).user;

    if (!item || !quantity || !pricePerKg) {
      return res.status(400).json({ message: 'item, quantity, and pricePerKg are required' });
    }

    const total = Number(quantity) * Number(pricePerKg);
    const trade = await Trade.create({
      item,
      farmer: user.fullName || 'AgriLink Farmer',
      sellerId: user._id,
      buyerId: buyerId || undefined,
      quantity: Number(quantity),
      pricePerKg: Number(pricePerKg),
      total,
      status: buyerId ? 'Accepted' : 'Pending',
      location: location || user.location || 'Kenya',
      notes,
    });

    // If direct offer to a buyer, create initial message
    if (buyerId) {
      const Message = (await import('../models/Message.js')).default;
      await Message.create({
        tradeId: trade._id,
        senderId: user._id,
        receiverId: buyerId,
        content: `🤝 ${user.fullName} initiated a trade proposal with you for ${trade.quantity}kg of ${trade.item} at KES ${trade.pricePerKg}/kg.`,
        type: 'system',
      });
    }

    res.status(201).json({
      id: trade._id,
      item: trade.item,
      farmer: trade.farmer,
      amount: `${trade.quantity} kg`,
      total: `KES ${trade.total.toLocaleString()}`,
      status: trade.status,
      date: trade.createdAt.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }),
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/market/my — Authenticated user's own trades
export const getMyTrades = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    if (!userId) return res.status(401).json({ message: 'User ID missing' });

    const trades = await Trade.find({
      $or: [{ sellerId: userId }, { buyerId: userId }]
    }).sort({ createdAt: -1 });

    let totalRevenue = 0;
    let totalKg = 0;

    const formatted = trades.map(t => {
      if (t.status !== 'Cancelled') {
        totalRevenue += t.total;
        totalKg += t.quantity;
      }
      return {
        _id: t._id,
        id: t._id.toString().slice(-4),
        item: t.item,
        farmer: t.farmer,
        amount: `${t.quantity} kg`,
        total: `KES ${t.total.toLocaleString()}`,
        status: t.status,
        date: t.createdAt.toLocaleDateString('en-KE', { day: 'numeric', month: 'short' }),
      };
    });

    res.json({ 
      trades: formatted,
      totalRevenue: `KES ${totalRevenue.toLocaleString()}`,
      totalVolume: `${(totalKg / 1000).toFixed(1)} Tons`
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/market/:id/status — Update trade status (accept, complete, cancel)
export const updateTradeStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const user = (req as any).user;

    const trade = await Trade.findById(id);
    if (!trade) return res.status(404).json({ message: 'Trade not found' });

    trade.status = status;
    if (status === 'Accepted') trade.buyerId = user._id;
    await trade.save();

    res.json({ message: 'Trade status updated', status: trade.status });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/market/:id/initiate — Buyer expresses interest and kicks off negotiation
export const initiateTrade = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { message: buyerMessage } = req.body;
    const user = (req as any).user;

    const trade = await Trade.findById(id);
    if (!trade) return res.status(404).json({ message: 'Trade not found' });
    if (trade.buyerId) return res.status(409).json({ message: 'This trade already has a buyer' });
    if (trade.sellerId.toString() === user._id.toString()) {
      return res.status(400).json({ message: 'You cannot initiate your own trade' });
    }

    // Assign buyer
    trade.buyerId = user._id;
    trade.status = 'Accepted';
    await trade.save();

    // Auto-send system message + buyer's opening message
    const Message = (await import('../models/Message.js')).default;

    await Message.create({
      tradeId: trade._id,
      senderId: user._id,
      receiverId: trade.sellerId,
      content: `🤝 ${user.fullName || 'A buyer'} is interested in your listing for ${trade.quantity}kg of ${trade.item} at KES ${trade.pricePerKg}/kg.`,
      type: 'system',
    });

    if (buyerMessage) {
      await Message.create({
        tradeId: trade._id,
        senderId: user._id,
        receiverId: trade.sellerId,
        content: buyerMessage,
        type: 'text',
      });
    }

    res.status(200).json({
      message: 'Trade initiated! A conversation has been started with the seller.',
      tradeId: trade._id,
      status: trade.status,
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
export const manualSync = async (req: Request, res: Response) => {
  try {
    const crops = ['Coffee', 'Wheat', 'Maize', 'Beans', 'Tea'];
    const results = [];

    for (const crop of crops) {
      try {
        await syncMarketPrices(crop);
        results.push({ crop, status: 'Success' });
      } catch (err: any) {
        results.push({ crop, status: 'Failed', error: err.message });
      }
    }

    res.json({ message: 'Manual sync completed', results });
  } catch (error: any) {
    res.status(500).json({ message: 'Error during manual sync', error: error.message });
  }
};
// DELETE /api/market/:id — Delete a trade (seller only)
export const deleteTrade = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const trade = await Trade.findOneAndDelete({ _id: id, sellerId: user._id });
    if (!trade) return res.status(404).json({ message: 'Trade not found or not authorized' });

    res.json({ message: 'Trade deleted successfully' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
