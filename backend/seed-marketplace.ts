import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './src/models/User.js';
import Trade from './src/models/Trade.js';
import Message from './src/models/Message.js';

const CROPS = ['Coffee', 'Maize', 'Wheat', 'Beans', 'Tea'];

const buyers = [
  { fullName: 'GreenHarvest Exports Ltd', email: 'buyer1@greenharvestke.com', companyName: 'GreenHarvest Exports Ltd', location: 'Nairobi', bio: 'Leading Kenyan agro-exporter specializing in premium coffee and tea.' },
  { fullName: 'Nguvu Grain Traders', email: 'buyer2@nguvu.co.ke', companyName: 'Nguvu Grain Traders', location: 'Nakuru', bio: 'Bulk grain buyers for maize, wheat, and barley across the Rift Valley.' },
  { fullName: 'Savanna Foods Co.', email: 'buyer3@savannafoodske.com', companyName: 'Savanna Foods Co.', location: 'Mombasa', bio: 'Consumer food manufacturer sourcing ingredients directly from farmers.' },
  { fullName: 'AfriAgro Markets', email: 'buyer4@afriagro.co.ke', companyName: 'AfriAgro Markets', location: 'Kisumu', bio: 'Pan-African marketplace connecting farmers to retail distributors.' },
  { fullName: 'FreshLink Kenya', email: 'buyer5@freshlink.ke', companyName: 'FreshLink Kenya', location: 'Eldoret', bio: 'Premium organic produce sourcing for domestic supermarket chains.' },
];

const farmers = [
  { fullName: 'James Mwangi', email: 'farmer1@agrilink.ke', location: 'Mount Kenya', farmType: 'Small-Scale', farmName: 'Mwangi Coffee Estate', primaryCrops: ['Coffee', 'Tea'], acreage: 12 },
  { fullName: 'Amina Hassan', email: 'farmer2@agrilink.ke', location: 'Nakuru', farmType: 'Medium-Scale', farmName: 'Hassan Grain Farm', primaryCrops: ['Wheat', 'Maize'], acreage: 45 },
  { fullName: 'Peter Kiprotich', email: 'farmer3@agrilink.ke', location: 'Eldoret', farmType: 'Commercial', farmName: 'Kiprotich Agro Ltd', primaryCrops: ['Maize', 'Beans'], acreage: 120 },
  { fullName: 'Grace Wanjiru', email: 'farmer4@agrilink.ke', location: 'Kirinyaga', farmType: 'Small-Scale', farmName: 'Wanjiru Tea Gardens', primaryCrops: ['Tea', 'Coffee'], acreage: 8 },
];

const openingMessages: Record<string, string[]> = {
  Coffee: ['Hi, I\'m interested in your coffee listing. Can we discuss the grade and packaging?', 'What is the moisture content of your coffee beans?'],
  Maize: ['Hello! Can you confirm the grade and delivery timeline for the maize?', 'Is this maize certified for export quality?'],
  Wheat: ['We\'re interested in your wheat supply. What variety is it?', 'We need regular supply. Do you have more stock coming in the next harvest?'],
  Beans: ['Can you provide a sample before we commit to the full order?', 'Are the beans sun-dried or mechanically processed?'],
  Tea: ['We need purple and green tea — do you have both available?', 'What is the current price for bulk quantities above 1000kg?'],
};

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/agrilink');
  console.log('✅ Connected to MongoDB');

  const hash = await bcrypt.hash('Pass1234!', 10);

  // Create buyers
  const buyerDocs = [];
  for (const b of buyers) {
    const existing = await User.findOne({ email: b.email });
    if (!existing) {
      const u = await User.create({ ...b, password: hash, role: 'buyer', isVerified: true, onboardingCompleted: true });
      buyerDocs.push(u);
      console.log(`👤 Created buyer: ${u.fullName}`);
    } else {
      buyerDocs.push(existing);
    }
  }

  // Create farmers
  const farmerDocs = [];
  for (const f of farmers) {
    const existing = await User.findOne({ email: f.email });
    if (!existing) {
      const u = await User.create({ ...f, password: hash, role: 'farmer', isVerified: true, onboardingCompleted: true });
      farmerDocs.push(u);
      console.log(`🌾 Created farmer: ${u.fullName}`);
    } else {
      farmerDocs.push(existing);
    }
  }

  // Create trade listings
  const crops = [
    { item: 'Coffee', farmer: farmerDocs[0], qty: 800, price: 825 },
    { item: 'Tea', farmer: farmerDocs[3], qty: 1200, price: 345 },
    { item: 'Wheat', farmer: farmerDocs[1], qty: 5000, price: 155 },
    { item: 'Maize', farmer: farmerDocs[2], qty: 10000, price: 52 },
    { item: 'Beans', farmer: farmerDocs[2], qty: 2500, price: 185 },
    { item: 'Coffee', farmer: farmerDocs[3], qty: 400, price: 810 },
  ];

  for (let i = 0; i < crops.length; i++) {
    const c = crops[i];
    // Pair with a buyer
    const buyer = buyerDocs[i % buyerDocs.length];
    const total = c.qty * c.price;
    const statuses = ['Completed', 'Accepted', 'Pending', 'Completed', 'Accepted', 'Pending'];

    const trade = await Trade.create({
      item: c.item,
      farmer: c.farmer.fullName,
      sellerId: c.farmer._id,
      buyerId: statuses[i] !== 'Pending' ? buyer._id : undefined,
      quantity: c.qty,
      pricePerKg: c.price,
      total,
      status: statuses[i],
      location: c.farmer.location,
    });

    console.log(`📦 Created trade: ${c.item} (${c.qty}kg) — ${statuses[i]}`);

    // Seed a conversation for accepted/completed trades
    if (statuses[i] !== 'Pending') {
      const msgs = openingMessages[c.item] || ['Hello, I am interested in your listing.'];
      await Message.create({
        tradeId: trade._id,
        senderId: buyer._id,
        receiverId: c.farmer._id,
        content: `🤝 ${buyer.fullName} is interested in your listing for ${c.qty}kg of ${c.item} at KES ${c.price}/kg.`,
        type: 'system',
      });
      await Message.create({
        tradeId: trade._id,
        senderId: buyer._id,
        receiverId: c.farmer._id,
        content: msgs[0],
        type: 'text',
      });
      if (statuses[i] === 'Completed') {
        await Message.create({
          tradeId: trade._id,
          senderId: c.farmer._id,
          receiverId: buyer._id,
          content: 'Thank you! The consignment has been arranged. Please share your delivery details.',
          type: 'text',
        });
        await Message.create({
          tradeId: trade._id,
          senderId: buyer._id,
          receiverId: c.farmer._id,
          content: 'Details sent. Payment confirmed via M-Pesa. Thank you!',
          type: 'text',
        });
      }
    }
  }

  console.log('\n✅ Seeding complete!');
  console.log('👤 Buyers: 5 enterprise buyers');
  console.log('🌾 Farmers: 4 verified farmers');
  console.log('📦 Trades: 6 listings with live conversations');
  console.log('\n🔑 Login credentials for all seeded users: Pass1234!');
  process.exit(0);
}

seed().catch(err => { console.error('❌ Seed failed:', err.message); process.exit(1); });
