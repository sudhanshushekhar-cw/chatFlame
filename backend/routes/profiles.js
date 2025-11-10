import express from 'express';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { authenticate, requirePayment } from '../middleware/auth.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Get profiles (filtered by opposite gender)
router.get('/', authenticate, requirePayment, (req, res) => {
  try {
    const profilesData = readFileSync(join(__dirname, '../data/profiles.json'), 'utf8');
    const allProfiles = JSON.parse(profilesData);
    
    // Filter profiles by opposite gender
    const oppositeGender = req.user.gender === 'Male' ? 'Female' : 'Male';
    const filteredProfiles = allProfiles.filter(profile => profile.gender === oppositeGender);
    
    res.json({ profiles: filteredProfiles });
  } catch (error) {
    console.error('Error loading profiles:', error);
    res.status(500).json({ message: 'Failed to load profiles', error: error.message });
  }
});

export default router;

