import { Request, Response } from 'express';
import CommunityGroup from '../models/CommunityGroup.js';

export const getCommunityHub = async (req: Request, res: Response) => {
  const { lat, lon } = req.query;
  
  try {
    // Check if we need to seed the databse
    const count = await CommunityGroup.countDocuments();
    if (count === 0) {
      await CommunityGroup.insertMany([
        { name: 'Coffee Planters', type: 'GROUP', membersCount: 124, icon: 'groups', color: '#136dec' },
        { name: 'Equity SACCO', type: 'SACCO', description: 'Active Wallet', icon: 'account-balance', color: '#10b981' },
        { name: 'SoilHealth AI', type: 'PARTNER', description: 'Precision Analysis Partner', icon: 'science', color: '#f59e0b' },
        { name: 'AgriLease Co.', type: 'PARTNER', description: 'Equipment Financing', icon: 'agriculture', color: '#3b82f6' },
        { name: 'Central Highlands SACCO', type: 'SACCO', description: 'Member-owned financial cooperative providing low-interest farm inputs.', rating: 4.8 },
        { name: 'Eldoret Farmers Co-op', type: 'COOP', description: 'Local cooperative for grain storage and market access.', rating: 4.5 },
      ]);
    }

    const allGroups = await CommunityGroup.find();
    
    // Categorize for frontend
    const groups = allGroups.filter(g => g.type === 'GROUP' || (g.type === 'SACCO' && !g.rating)).map(g => ({
       id: g._id, name: g.name, members: g.membersCount || g.description, icon: g.icon, color: g.color
    }));
    
    const recommendations = allGroups.filter(g => g.type === 'PARTNER').map(g => ({
       id: g._id, name: g.name, desc: g.description
    }));

    const baseDistance = lat && lon ? Math.random() * 5 : 10;
    
    const saccos = allGroups.filter(g => (g.type === 'SACCO' || g.type === 'COOP') && g.rating > 0).map((g, idx) => ({
       id: g._id,
       name: g.name,
       desc: g.description,
       rating: g.rating,
       distance: `${(baseDistance + idx * 1.5).toFixed(1)} km`
    }));

    res.json({ groups, recommendations, saccos });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching community data' });
  }
};
