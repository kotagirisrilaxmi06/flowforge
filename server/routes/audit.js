const router = require('express').Router();
const AuditLog = require('../models/AuditLog');

// Get all audit logs for a specific request
router.get('/:requestId', async (req, res) => {
  try {
    const logs = await AuditLog.find({ request: req.params.requestId }).sort({ createdAt: 1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
