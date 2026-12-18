const mongoose = require('mongoose');

const STATUSES = ['Pending', 'Changes Requested', 'Approved', 'Rejected'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

const CommentSchema = new mongoose.Schema({
  author: { type: String, required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const RequestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    submittedBy: { type: String, required: true },
    template: { type: mongoose.Schema.Types.ObjectId, ref: 'Template', required: true },
    currentStageIndex: { type: Number, default: 0 },
    status: { type: String, enum: STATUSES, default: 'Pending' },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    dueDate: { type: Date, default: null },
    tags: { type: [String], default: [] },
    comments: { type: [CommentSchema], default: [] },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Request', RequestSchema);
