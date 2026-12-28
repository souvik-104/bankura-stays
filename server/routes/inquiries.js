import express from 'express';
import Inquiry from '../models/Inquiry.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { type, name, email, phone, propertyName, region, message } = req.body;
    if (!name || !email || !phone || !message) {
      return res.status(400).json({ error: 'Name, email, phone, and message are required' });
    }
    const inquiry = await Inquiry.create({
      type: type || 'list-hotel',
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone).trim(),
      propertyName: String(propertyName || '').trim(),
      region: region || 'Bankura Town',
      message: String(message).trim(),
    });
    return res.status(201).json(inquiry);
  } catch (err) {
    console.error('Create inquiry error:', err);
    return res.status(500).json({ error: 'Failed to submit inquiry' });
  }
});

router.get('/', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 }).lean();
    return res.json(inquiries);
  } catch (err) {
    console.error('List inquiries error:', err);
    return res.status(500).json({ error: 'Failed to load inquiries' });
  }
});

router.patch('/:id/reviewed', requireAuth, requireAdmin, async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status: 'reviewed' },
      { new: true }
    );
    if (!inquiry) return res.status(404).json({ error: 'Inquiry not found' });
    return res.json(inquiry);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update inquiry' });
  }
});

export default router;
