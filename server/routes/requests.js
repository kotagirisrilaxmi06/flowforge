const router = require('express').Router();
const Request = require('../models/Request');
const Template = require('../models/Template');
const AuditLog = require('../models/AuditLog');
const validateTransition = require('../middleware/validateTransition');

// Dashboard stats — must be before /:id to avoid Express matching 'stats' as an id
router.get('/stats/summary', async (req, res) => {
  try {
    const [total, pending, approved, rejected, changesRequested, overdue] = await Promise.all([
      Request.countDocuments(),
      Request.countDocuments({ status: 'Pending' }),
      Request.countDocuments({ status: 'Approved' }),
      Request.countDocuments({ status: 'Rejected' }),
      Request.countDocuments({ status: 'Changes Requested' }),
      Request.countDocuments({ dueDate: { $lt: new Date() }, status: { $in: ['Pending', 'Changes Requested'] } }),
    ]);
    const byPriority = await Request.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);
    const recentActivity = await AuditLog.find().sort({ createdAt: -1 }).limit(5).populate('request', 'title');
    res.json({ total, pending, approved, rejected, changesRequested, overdue, byPriority, recentActivity });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all requests with optional search/filter
router.get('/', async (req, res) => {
  try {
    const { status, priority, search, tag, overdue } = req.query;
    const query = {};
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (tag) query.tags = tag;
    if (search) query.title = { $regex: search, $options: 'i' };
    if (overdue === 'true') {
      query.dueDate = { $lt: new Date() };
      query.status = { $in: ['Pending', 'Changes Requested'] };
    }
    const requests = await Request.find(query).populate('template').sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single request
router.get('/:id', async (req, res) => {
  try {
    const request = await Request.findById(req.params.id).populate('template');
    if (!request) return res.status(404).json({ error: 'Request not found' });
    res.json(request);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Submit a new request
router.post('/', async (req, res) => {
  try {
    const { title, description, submittedBy, templateId, priority, dueDate, tags } = req.body;
    const template = await Template.findById(templateId);
    if (!template) return res.status(404).json({ error: 'Template not found' });

    const request = await Request.create({
      title, description, submittedBy,
      template: templateId,
      priority: priority || 'Medium',
      dueDate: dueDate || null,
      tags: tags || [],
      currentStageIndex: 0,
      status: 'Pending',
    });

    await AuditLog.create({
      request: request._id,
      actor: submittedBy,
      role: 'Submitter',
      stageName: template.stages[0]?.name || 'Start',
      action: 'Submitted',
      comment: 'Request submitted',
      fromStatus: 'N/A',
      toStatus: 'Pending',
    });

    res.status(201).json(request);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Add a comment
router.post('/:id/comments', async (req, res) => {
  try {
    const { author, text } = req.body;
    if (!author || !text) return res.status(400).json({ error: 'Author and text required' });
    const request = await Request.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { author, text } } },
      { new: true }
    );
    if (!request) return res.status(404).json({ error: 'Request not found' });
    res.json(request.comments);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Middleware to load request for transition
router.use('/:id/transition', async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id).populate('template');
    if (!request) return res.status(404).json({ error: 'Request not found' });
    req.workflowRequest = request;
    next();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Drive a state transition
router.post('/:id/transition', validateTransition, async (req, res) => {
  try {
    const { actor, role, comment, action } = req.body;
    const request = req.workflowRequest;
    const template = request.template;
    const currentStage = template.stages[request.currentStageIndex];
    const fromStatus = request.status;
    let nextStageIndex = request.currentStageIndex;

    if (action === 'Approved') {
      if (request.currentStageIndex < template.stages.length - 1) {
        nextStageIndex = request.currentStageIndex + 1;
        request.status = 'Pending';
      } else {
        request.status = 'Approved';
      }
    } else {
      request.status = action;
    }

    request.currentStageIndex = nextStageIndex;
    await request.save();

    await AuditLog.create({
      request: request._id,
      actor, role,
      stageName: currentStage?.name || 'Unknown',
      action,
      comment: comment || '',
      fromStatus,
      toStatus: request.status,
    });

    res.json(request);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
