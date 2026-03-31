import { Request, Response } from 'express';
import User from '../models/User.js';
import mongoose from 'mongoose';

export const getDashboardInsights = async (req: Request, res: Response) => {
  try {
    // In a real app, you would fetch this from the database
    // For now, we'll return structured mock data that matches the frontend needs
    const insights = [
      {
        id: '1',
        title: 'Optimal Crop Health',
        desc: 'Soil moisture at 72%. Ideal for maize.',
        icon: 'wb-sunny',
        primary: true
      },
      {
        id: '2',
        title: 'Market Trend',
        desc: 'Wheat prices up 15% this week in your region.',
        icon: 'trending-up',
        primary: false
      },
      {
        id: '3',
        title: 'Yield Forecast',
        desc: 'Projected +12.5% vs last season.',
        icon: 'agriculture',
        primary: false
      }
    ];

    res.status(200).json(insights);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard insights', error });
  }
};

import PriceTrend from '../models/PriceTrend.js';

import { syncMarketPrices } from '../services/ujuziKilimo.js';

export const getPriceTrends = async (req: Request, res: Response) => {
  try {
    const { crop = 'Wheat' } = req.query;
    
    // Fetch last 7 days of data
    console.log(`Fetching trends for crop: ${crop}...`);
    let trends: any[] = [];
    try {
      trends = await PriceTrend.find({ crop: crop as string })
        .sort({ date: 1 })
        .limit(7);
      
      // If no data, try to sync from Ujuzi Kilimo live
      if (trends.length === 0) {
        console.log(`No data found for ${crop}, attempting live sync...`);
        await syncMarketPrices(crop as string);
        trends = await PriceTrend.find({ crop: crop as string })
          .sort({ date: 1 })
          .limit(7);
      }
    } catch (dbError: any) {
      console.error('❌ Error in getPriceTrends:', dbError.message);
      trends = [];
    }

    // If no data, seed some realistic random data for demo
    if (trends.length === 0) {
      const seedData = Array.from({ length: 7 }).map((_, i) => {
        const date = new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000);
        return {
          crop: crop as string,
          price: 40 + Math.random() * 40,
          date,
          day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()]
        };
      });
      
      const formatted = seedData.map((d, i) => ({
        id: i.toString(),
        day: d.day,
        price: Math.round(d.price),
        active: i === 6
      }));
      return res.status(200).json(formatted);
    }

    const formatted = trends.map((t, i) => ({
      id: t._id,
      day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(t.date).getDay()],
      price: t.price,
      active: i === trends.length - 1
    }));

    res.status(200).json(formatted);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching price trends', error });
  }
};

export const getMarketData = async (req: Request, res: Response) => {
  try {
    const prices = [
      { id: '1', name: 'Maize', price: '2,400', unit: 'per bag', trend: '+2.4%' },
      { id: '2', name: 'Wheat', price: '3,800', unit: 'per bag', trend: '-1.5%' },
      { id: '3', name: 'Soybeans', price: '5,200', unit: 'per bag', trend: '+0.5%' },
    ];
    const trades = [
      { id: 1, item: 'Maize (White)', amount: '150 Tons', total: '$3,750', status: 'Completed', date: 'Just now', farmer: 'John Miller' },
      { id: 2, item: 'Soybeans', amount: '45 Tons', total: '$18,900', status: 'In Transit', date: '12 mins ago', farmer: 'Sarah Chen' },
      { id: 3, item: 'Cocoa Beans', amount: '12 Tons', total: '$42,000', status: 'Pending', date: '1 hour ago', farmer: 'Musa Okoro' },
      { id: 4, item: 'Arabica Coffee', amount: '8 Tons', total: '$24,000', status: 'Completed', date: '4 hours ago', farmer: 'Carlos Ruiz' },
      { id: 5, item: 'Wheat', amount: '200 Tons', total: '$5,200', status: 'Completed', date: 'Yesterday', farmer: 'Anita Desai' },
    ];
    const buyers = [
      { id: 'glg', name: 'Global Grains Ltd.',  tag: 'VERIFIED', crops: 'Maize, Wheat, Soybeans', dist: '2.4km away', rating: '4.9', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCi9eNEeWta0m7DynqtScCzp31Xwf8vLdBuR21Z0gPOL3XM4QFgar3SX8XH9bEkUx8kG77I0GI18Ps1O1T2NyTiul_RqEpfdaj1D-ARatONQt1C5WRJ-sppbKJD4Z3ySuwPPsYNa8xpRGXj1fwEpzBmURROivCyO4SNIHrK-MMn7vP2ijT62Lj7xqR2PmcjTm_k6EdtIVl7b7cUtavG8wXralIE-iuV9DFHZo8pv-n-CkwEpDTHE_EOACIzaUCDqKDUypXcosAfULBo' },
      { id: 'prc', name: 'Premium Roast Co.',   tag: 'TOP PAYER', crops: 'Coffee, Cocoa', dist: '8.1km away', rating: '4.7', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDK6HHhqiBXT9SnECvyJXYLB1-Cmx8TELvNgT8kYnjVgX9LcOSa8qjT7QqdaM20VAuFlcjKcPkUuB45I8_gF6twmnJcwYCEWXc8p0OGiV1yw0zyZ-XRzkK-LNrjVbkMXg922K8QcsH7cdaRaBMonG2K4YUnASWSac8KxNr9nM9Pu-_HEIS-111-HFgR8vG0ClheK4xr7h39Le4pIKxrq_G3eKFcSh_1rtBARuS_THpJGszosEflKWvoeVqheRxphSdHPht4t817kx-H' },
      { id: 'ehh', name: 'Eco Harvest Hub',     tag: 'VERIFIED', crops: 'Organic Produce, Legumes', dist: '12km away', rating: '4.8', image: null },
    ];
    res.json({ prices, trades, buyers });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching market data', error });
  }
};

export const getFarmers = async (req: Request, res: Response) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).limit(20);
    const farmers = users.map(u => ({
      id: u._id.toString(),
      name: u.fullName,
      email: u.email,
      crops: u.farmType || 'Mixed',
      location: u.location || 'Unknown',
      status: 'Active',
      joinedAt: new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      phone: '+254 700 000 000' // Placeholder as phone isn't in model yet
    }));
    res.json(farmers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching farmers', error });
  }
};

import Alert from '../models/Alert.js';

export const getAdvisoryData = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    if (!userId) return res.status(401).json({ message: 'User ID missing' });

    let alerts = await Alert.find({ userId }).sort({ createdAt: -1 });

    if (alerts.length === 0) {
      await Alert.insertMany([
        { 
          userId, crop: 'Maize', region: 'Salinas', issue: 'Maize Leaf Blight', 
          advice: 'Delayed rainfall detected. Switch to drought-resistant seeds.', urgency: 'High', 
          confidence: 98.4, affectedArea: '15%',
          insights: 'The analysis identifies necrotic lesions typical of Exserohilum turcicum. Current high humidity (85%) and moderate temperatures (22°C) in your region are providing optimal conditions for spore germination.',
          treatment: [
            { step: 1, title: 'Isolate Infected Rows', desc: 'Remove severely infected leaves and dispose of them away from the field to reduce inoculum load.' },
            { step: 2, title: 'Fungicide Application', desc: 'Apply a recommended triazole or strobilurin-based fungicide. Evening application is best for absorption.' },
            { step: 3, title: 'Monitoring', desc: 'Re-scan the field in 48 hours to track treatment efficacy and ensure no further spread.' }
          ]
        },
        { 
          userId, crop: 'Soybeans', region: 'Central Plains', issue: 'Nitrogen Deficiency',
          advice: 'Nitrogen levels dropping. Apply supplement within 48h.', urgency: 'Medium', 
          confidence: 92.1, affectedArea: '8%',
          insights: 'Soil sensors indicate a sharp decline in nitrogen availability. This is likely due to recent heavy runoff. Leaves are showing chlorosis at the base.',
          treatment: [
            { step: 1, title: 'Soil Testing', desc: 'Perform a quick NPK test to confirm the exact deficiency levels before application.' },
            { step: 2, title: 'Top-Dressing', desc: 'Apply 50kg/ha of Urea or equivalent nitrogen-rich fertilizer.' },
            { step: 3, title: 'Irrigation', desc: 'Lightly irrigate after application to move nutrients into the root zone.' }
          ]
        }
      ]);
      alerts = await Alert.find({ userId }).sort({ createdAt: -1 });
    }

    const insights = alerts.map((a: any) => ({
      id: a._id.toString(),
      crop: a.crop,
      region: a.region,
      advice: a.advice,
      urgency: a.urgency,
      date: new Date(a.createdAt).toLocaleDateString(),
      createdAt: a.createdAt
    }));

    const user = await User.findById(userId);
    const mainCrop = user?.primaryCrops[0] || 'your crops';
    const farmName = user?.farmName || 'your farm';

    const suggestions = [
      { 
        id: '1', 
        icon: 'science', 
        title: 'Optimize Fertilizer', 
        desc: `Based on the ${user?.soilType || 'Loamy'} soil at ${farmName}, a Nitrogen boost is recommended for ${mainCrop}.`, 
        cta: 'See Instructions' 
      },
      { 
        id: '2', 
        icon: 'calendar-month', 
        title: 'Harvest Window', 
        desc: `Optimal harvest dates for your ${mainCrop} are approaching based on regional weather mapping.`, 
        cta: 'Add to Calendar' 
      },
    ];

    const stats = {
      modelHealth: 85 + Math.floor(Math.random() * 6), // 85-90
      soilHealth: 90 + Math.floor(Math.random() * 5)
    };
    
    const weather = {
      current: {
        temp: 22 + Math.floor(Math.random() * 4),
        condition: 'Partly Cloudy',
        humidity: 60 + Math.floor(Math.random() * 10),
        wind: '12 km/h'
      }
    };

    const metrics = stats;
    const sentiment = 'Positive';

    res.json({ insights, metrics, sentiment, suggestions, weather });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching advisory data', error });
  }
};

export const getAdvisoryById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).userId;

    // Handle mock IDs for the demo
    if (id === '1') {
      return res.json({
        id: '1',
        crop: 'Nitrogen Advisory',
        region: 'Section A',
        issue: 'Low Nitrogen Levels',
        advice: 'Based on your last soil test, a Nitrogen boost is recommended for Section A.',
        urgency: 'Medium',
        date: new Date().toLocaleDateString(),
        confidence: 94.5,
        affectedArea: '12%',
        insights: 'The most recent soil analysis indicates a sharp decline in nutrients following the heavy rains.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
        treatment: [
          { step: 1, title: 'Soil NPK Test', desc: 'Perform a secondary test to confirm nitrogen depletion.' },
          { step: 2, title: 'Apply Urea', desc: 'Top-dress with 50kg/ha of Urea if soil moisture is adequate.' }
        ]
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Invalid Alert ID' });
    }

    const alert = await Alert.findOne({ _id: id, userId });
    
    if (!alert) return res.status(404).json({ message: 'Alert not found' });
    
    res.json({
      id: alert._id,
      crop: alert.crop,
      region: alert.region,
      issue: alert.issue,
      advice: alert.advice,
      urgency: alert.urgency,
      date: new Date(alert.createdAt).toLocaleString(),
      createdAt: alert.createdAt,
      confidence: alert.confidence,
      affectedArea: alert.affectedArea,
      insights: alert.insights,
      treatment: alert.treatment
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching advisory detail', error });
  }
};

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    res.json({
      farmers: { value: '12.4 Ha', trend: '+0.5%', type: 'up' }, // Matches CROPS label
      trades: { value: '2,840', trend: '+8.2%', type: 'up' },
      yield: { value: '+12.5%', trend: 'up', type: 'up' },       // Matches YIELD FORECAST label
      alerts: { value: '148', trend: '+12', type: 'neutral' },
      weather: {
        temp: '28°C',
        condition: 'Sunny skies',
        moisture: '72%'
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats', error });
  }
};

export const getOfflineSettings = async (req: Request, res: Response) => {
  try {
    const settings = {
      syncOptions: [
        { id: 'daily', title: 'Daily', sub: 'Update data every morning at 5:00 AM', checked: true },
        { id: 'weekly', title: 'Weekly', sub: 'Update data every Monday at 5:00 AM', checked: false },
      ],
      dataStats: [
        { id: '1', title: 'Crop Advisory', size: '85 MB', percent: 0.6, icon: 'psychology', color: '#136dec' },
        { id: '2', title: 'Market Prices', size: '32 MB', percent: 0.25, icon: 'trending-up', color: '#10b981' },
        { id: '3', title: 'Weather Alerts', size: '25 MB', percent: 0.15, icon: 'thunderstorm', color: '#f59e0b' },
      ],
      totalSize: '142 MB',
      lastSync: 'Today, 5:02 AM'
    };
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching offline settings' });
  }
};

export const getLabResults = async (req: Request, res: Response) => {
  try {
    const results = {
      updatedAt: 'Today, 10:30 AM',
      metrics: [
        {
          id: '1',
          title: 'Nitrogen (N)',
          sub: 'Primary vegetative growth nutrient',
          value: '22',
          unit: 'mg/kg',
          status: 'at-risk',
          statusText: 'Low',
          color: '#f59e0b',
          barPct: 30,
          desc: 'Nitrogen is essential for leaf growth and green color. Low levels lead to yellowing of older leaves and stunted growth.'
        },
        {
          id: '2',
          title: 'Phosphorus (P)',
          sub: 'Root and flower development',
          value: '45',
          unit: 'mg/kg',
          status: 'normal',
          statusText: 'Optimal',
          color: '#22c55e',
          barPct: 75,
          desc: 'Phosphorus helps in energy transfer and root development. Your current levels are ideal for the upcoming planting season.'
        },
        {
          id: '3',
          title: 'Potassium (K)',
          sub: 'Overall plant health and stress resistance',
          value: '185',
          unit: 'mg/kg',
          status: 'normal',
          statusText: 'Optimal',
          color: '#22c55e',
          barPct: 65,
          desc: 'Potassium regulates water movement and enzyme activation. It strengthens stalks and helps plants resist disease and drought.'
        },
        {
          id: '4',
          title: 'Soil pH',
          sub: 'Acidity/Alkalinity measure',
          value: '6.2',
          unit: 'pH',
          status: 'normal',
          statusText: 'Slightly Acidic',
          color: '#22c55e',
          barPct: 62,
          desc: 'Most crops thrive in pH 6.0-7.0. Your soil is in the perfect window for most cereal crops.'
        }
      ],
      recommendation: 'Based on your Nitrogen levels, consider applying 50kg/ha of Urea or organic compost before the next rain cycle to boost early-stage growth.'
    };
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching lab results' });
  }
};
