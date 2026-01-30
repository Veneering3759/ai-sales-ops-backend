import express from 'express';
import Lead from '../models/Lead.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { status, minScore, industry, search, limit = 50 } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (minScore) query.score = { $gte: parseInt(minScore) };
    if (industry) query.industry = industry;
    if (search) {
      query.$or = [
        { email: new RegExp(search, 'i') },
        { firstName: new RegExp(search, 'i') },
        { lastName: new RegExp(search, 'i') },
        { company: new RegExp(search, 'i') }
      ];
    }
    
    const leads = await Lead.find(query)
      .sort({ score: -1 })
      .limit(parseInt(limit));
    
    res.json(leads);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    res.json(lead);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.json(lead);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/export/csv', async (req, res) => {
  try {
    const leads = await Lead.find().sort({ score: -1 });
    
    const csv = [
      'Email,First Name,Last Name,Company,Title,Phone,Score,Next Action',
      ...leads.map(l => 
        `${l.email},${l.firstName},${l.lastName},${l.company},${l.title},${l.phone},${l.score},${l.nextBestAction}`
      )
    ].join('\n');
    
    res.header('Content-Type', 'text/csv');
    res.attachment('leads-export.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
