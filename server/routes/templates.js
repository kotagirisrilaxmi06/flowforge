const router = require('express').Router();
const Template = require('../models/Template');

// Get all templates
router.get('/', async (req, res) => {
  try {
    const templates = await Template.find().sort({ createdAt: -1 });
    res.json(templates);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single template
router.get('/:id', async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) return res.status(404).json({ error: 'Template not found' });
    res.json(template);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create template
router.post('/', async (req, res) => {
  try {
    const { name, description, stages } = req.body;
    if (!stages || stages.length === 0)
      return res.status(400).json({ error: 'At least one stage is required' });

    const sorted = stages.map((s, i) => ({ ...s, order: i + 1 }));
    const template = await Template.create({ name, description, stages: sorted });
    res.status(201).json(template);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update template
router.put('/:id', async (req, res) => {
  try {
    const { name, description, stages } = req.body;
    const sorted = stages?.map((s, i) => ({ ...s, order: i + 1 }));
    const template = await Template.findByIdAndUpdate(
      req.params.id,
      { name, description, stages: sorted },
      { new: true, runValidators: true }
    );
    if (!template) return res.status(404).json({ error: 'Template not found' });
    res.json(template);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete template
router.delete('/:id', async (req, res) => {
  try {
    const Request = require('../models/Request');
    const active = await Request.countDocuments({
      template: req.params.id,
      status: { $in: ['Pending', 'Changes Requested'] },
    });
    if (active > 0)
      return res.status(400).json({ error: `Cannot delete — ${active} active request(s) use this template` });
    await Template.findByIdAndDelete(req.params.id);
    res.json({ message: 'Template deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
