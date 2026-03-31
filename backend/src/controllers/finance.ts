import { Request, Response } from 'express';
import Finance from '../models/Finance.js';

export const getFinanceScore = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    let finance = await Finance.findOne({ userId: user._id });
    
    // Seed default if not exists
    if (!finance) {
      finance = await Finance.create({
        userId: user._id,
        score: 750 + Math.floor(Math.random() * 100),
        limit: 15000,
        yield: '12.4 Tons',
        status: 'NONE',
        performance: [
          { h: 40, o: '4D' }, { h: 60, o: '80' }, { h: 85, o: 'B3' },
          { h: 75, o: 'FF' }, { h: 95, o: 'E6' }, { h: 50, o: '66' },
        ]
      });
    }

    const financeData = {
      score: finance.score,
      maxScore: 1000,
      percentile: 92,
      tier: "Tier 1",
      level: "EXCELLENT",
      factors: [
        { title: "Harvest Consistency", desc: "High yields over 3 seasons", pct: 40 },
        { title: "Repayment History", desc: "All installments paid on time", pct: 30 },
        { title: "Market Participation", desc: "Active seller on AgriLink", pct: 20 },
        { title: "Data Completeness", desc: "Soil & weather data connected", pct: 10 }
      ],
      tips: [
        {
          id: '1',
          title: "Connect more sensors",
          desc: "Real-time moisture data increases score reliability.",
          icon: "sensors",
          impact: "+15 points"
        },
        {
          id: '2',
          title: "Sell via AgriLink",
          desc: "Transacting through our marketplace improves your score by 15 points.",
          icon: "shopping-cart",
          impact: "+10 points"
        }
      ]
    };

    res.json(financeData);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching finance data' });
  }
};

export const getFinanceDashboard = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    let finance = await Finance.findOne({ userId: user._id });
    
    if (!finance) {
      finance = await Finance.create({
        userId: user._id,
        score: 750 + Math.floor(Math.random() * 100),
        limit: 15000,
        yield: '12.4 Tons',
        status: 'NONE',
        performance: [
          { h: 40, o: '4D' }, { h: 60, o: '80' }, { h: 85, o: 'B3' },
          { h: 75, o: 'FF' }, { h: 95, o: 'E6' }, { h: 50, o: '66' },
        ]
      });
    }

    const dashboardData = {
      score: finance.score,
      limit: finance.limit.toLocaleString(),
      yield: finance.yield,
      status: finance.status,
      repaymentProgress: finance.repaymentProgress,
      nextPayment: finance.nextPayment?.date ? finance.nextPayment : null,
      performance: finance.performance
    };
    res.json(dashboardData);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching finance dashboard' });
  }
};

export const getFinanceTips = async (req: Request, res: Response) => {
  try {
    const data = {
      hero: {
        title: 'Micro-Savings for Seed Purchasing',
        desc: 'Learn how to save small amounts daily to afford high-quality hybrid seeds for next season.',
        badge: 'TOP STRATEGY'
      },
      creditTips: [
        { id: '1', title: 'Improve your Credit Score', desc: 'Maintain a healthy repayment record to access larger loans for machinery upgrades.', icon: 'credit-score', color: '#2563eb', bg: '#eff6ff' },
        { id: '2', title: 'Applying for Agri-Credit', desc: 'Checklist of documents required for government-subsidized interest rates.', icon: 'account-balance-wallet', color: '#059669', bg: '#f0fdf4' },
      ],
      savings: [
        { id: '1', title: 'Season Savings', desc: 'Preparing for the next planting season\'s costs.', icon: 'event-repeat', color: '#f97316', bg: '#fff7ed' },
        { id: '2', title: 'Emergency Fund', desc: 'Safeguarding against crop failure or pests.', icon: 'emergency-share', color: '#8b5cf6', bg: '#f5f3ff' },
      ],
      advice: {
        title: 'Diversify Your Crop Income',
        desc: 'Consider planting high-value perennials alongside staples to ensure a steady year-round cash flow and reduce market dependency.'
      }
    };
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching financial tips' });
  }
};

export const applyLoan = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { amount, purpose, duration } = req.body;
    
    let finance = await Finance.findOne({ userId: user._id });
    if (!finance) return res.status(404).json({ message: 'Finance profile not found' });

    if (finance.status === 'IN PROGRESS') {
      return res.status(400).json({ message: 'You already have an active loan' });
    }

    finance.status = 'IN PROGRESS';
    finance.repaymentProgress = {
      paid: 0,
      total: amount * 1.05, // 5% interest
      pct: 0
    };
    finance.nextPayment = {
      date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString(), // 30 days
      amount: Math.round((amount * 1.05) / duration)
    };

    await finance.save();

    res.json({ message: 'Loan application approved!', finance });
  } catch (error) {
    res.status(500).json({ message: 'Error applying for loan' });
  }
};
