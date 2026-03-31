import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export const signup = async (req: Request, res: Response) => {
  try {
    const { fullName, email, password, farmType, acreage, location } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = new User({
      fullName,
      email,
      password: hashedPassword,
      farmType,
      acreage,
      location
    });

    await newUser.save();

    const token = jwt.sign({ id: newUser._id, email: newUser.email }, JWT_SECRET, { expiresIn: '1h' });

    res.status(201).json({ 
      token, 
      user: { 
        id: newUser._id, 
        fullName: newUser.fullName, 
        email: newUser.email, 
        onboardingCompleted: newUser.onboardingCompleted 
      } 
    });
  } catch (error: any) {
    console.error('❌ Signup Error:', error);
    res.status(500).json({ 
      message: 'Something went wrong', 
      error: error.message || error,
      details: error.errors ? Object.keys(error.errors).map(k => `${k}: ${error.errors[k].message}`) : undefined
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password!);
    if (!isPasswordCorrect) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });

    res.status(200).json({ token, user: { id: user._id, fullName: user.fullName, email: user.email, onboardingCompleted: user.onboardingCompleted } });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong', error });
  }
};

export const getProfile = async (req: any, res: Response) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Enrich the response for the frontend
    const profile = {
      ...user.toObject(),
      stats: [
        { label: 'Years Farming', value: user.yearsFarming?.toString() || '0' },
        { label: 'Primary Crops', value: user.primaryCrops?.length > 0 ? user.primaryCrops[0] : 'None' },
        { label: 'Trust Rating', value: user.trustRating?.toString() || '4.5' },
      ],
      farmDetails: {
        type: user.farmType,
        acreage: `${user.acreage} Acres`,
        parcelMap: user.location ? 'Mapped' : 'Not Set'
      }
    };
    
    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
};

export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user' });
  }
};

export const updateProfile = async (req: any, res: Response) => {
  try {
    const { 
      fullName, farmType, acreage, location, onboardingCompleted, 
      farmName, primaryCrops, soilType, irrigationMethod, 
      latitude, longitude, yearsFarming 
    } = req.body;

    const user = await User.findByIdAndUpdate(
      req.userId,
      { 
        fullName, farmType, acreage, location, onboardingCompleted, 
        farmName, primaryCrops, soilType, irrigationMethod,
        latitude, longitude, yearsFarming
      },
      { new: true }
    ).select('-password');
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update profile' });
  }
};
