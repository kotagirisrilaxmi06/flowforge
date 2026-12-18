// Valid transitions from each status
const TRANSITIONS = {
  Pending: ['Approved', 'Rejected', 'Changes Requested'],
  'Changes Requested': ['Pending', 'Rejected'],
  Approved: [],
  Rejected: [],
};

function validateTransition(req, res, next) {
  const { action } = req.body;
  const currentStatus = req.workflowRequest.status;
  const allowed = TRANSITIONS[currentStatus];

  if (!allowed) {
    return res.status(400).json({ error: `Unknown current status: ${currentStatus}` });
  }
  if (!allowed.includes(action)) {
    return res.status(400).json({
      error: `Cannot transition from "${currentStatus}" to "${action}". Allowed: ${allowed.join(', ') || 'none'}`,
    });
  }
  next();
}

module.exports = validateTransition;
