const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema(
  {
    request: { type: mongoose.Schema.Types.ObjectId, ref: 'Request', required: true },
    actor: { type: String, required: true },
    role: { type: String, required: true },
    stageName: { type: String, required: true },
    action: { type: String, required: true },
    comment: { type: String, default: '' },
    fromStatus: { type: String, required: true },
    toStatus: { type: String, required: true },
  },
  { timestamps: true }
);

// Immutable — no updates or deletes allowed
AuditLogSchema.pre('save', function (next) {
  if (!this.isNew) return next(new Error('Audit logs are immutable'));
  next();
});

module.exports = mongoose.model('AuditLog', AuditLogSchema);
