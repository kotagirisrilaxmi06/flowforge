require('dotenv').config();
const mongoose = require('mongoose');
const Template = require('./models/Template');
const Request = require('./models/Request');
const AuditLog = require('./models/AuditLog');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected');

  await Template.deleteMany({});
  await Request.deleteMany({});
  await AuditLog.deleteMany({});

  const templates = await Template.insertMany([
    {
      name: 'Purchase Request',
      description: 'For procurement of equipment, software, or services above $500.',
      stages: [
        { order: 1, name: 'Manager Review', role: 'Line Manager' },
        { order: 2, name: 'Finance Approval', role: 'Finance Officer' },
        { order: 3, name: 'CEO Sign-off', role: 'CEO' },
      ],
    },
    {
      name: 'Leave Approval',
      description: 'Employee leave requests routed through HR and department head.',
      stages: [
        { order: 1, name: 'HR Review', role: 'HR Manager' },
        { order: 2, name: 'Department Head', role: 'Department Head' },
      ],
    },
    {
      name: 'Deploy Sign-off',
      description: 'Production deployment approval for engineering releases.',
      stages: [
        { order: 1, name: 'Tech Lead Review', role: 'Tech Lead' },
        { order: 2, name: 'QA Approval', role: 'QA Engineer' },
        { order: 3, name: 'DevOps Release', role: 'DevOps Engineer' },
      ],
    },
  ]);

  const [purchase, leave, deploy] = templates;

  const now = new Date();
  const past = (d) => new Date(now - d * 86400000);
  const future = (d) => new Date(now.getTime() + d * 86400000);

  // 1. Fully approved purchase request
  const r1 = await Request.collection.insertOne({
    title: 'MacBook Pro — Engineering Team',
    description: 'Requesting 3x MacBook Pro M3 for new engineering hires joining next month.',
    submittedBy: 'Alice Chen',
    template: purchase._id,
    priority: 'High',
    dueDate: future(5),
    tags: ['hardware', 'engineering', 'Q4'],
    currentStageIndex: 2,
    status: 'Approved',
    comments: [],
    createdAt: past(5),
    updatedAt: past(2),
  });
  const r1id = r1.insertedId;
  await AuditLog.collection.insertMany([
    { request: r1id, actor: 'Alice Chen', role: 'Submitter', stageName: 'Manager Review', action: 'Submitted', comment: 'Urgent — new hires start next month', fromStatus: 'N/A', toStatus: 'Pending', createdAt: past(5), updatedAt: past(5) },
    { request: r1id, actor: 'Bob Smith', role: 'Line Manager', stageName: 'Manager Review', action: 'Approved', comment: 'Approved, within budget', fromStatus: 'Pending', toStatus: 'Pending', createdAt: past(4), updatedAt: past(4) },
    { request: r1id, actor: 'Carol White', role: 'Finance Officer', stageName: 'Finance Approval', action: 'Approved', comment: 'Budget confirmed', fromStatus: 'Pending', toStatus: 'Pending', createdAt: past(3), updatedAt: past(3) },
    { request: r1id, actor: 'David Lee', role: 'CEO', stageName: 'CEO Sign-off', action: 'Approved', comment: 'Go ahead', fromStatus: 'Pending', toStatus: 'Approved', createdAt: past(2), updatedAt: past(2) },
  ]);

  // 2. Pending at stage 2 — purchase
  const r2 = await Request.collection.insertOne({
    title: 'Adobe Creative Cloud — Design Team',
    description: 'Annual license renewal for 5 designers.',
    submittedBy: 'Emma Davis',
    template: purchase._id,
    priority: 'Medium',
    dueDate: future(3),
    tags: ['software', 'design', 'license'],
    currentStageIndex: 1,
    status: 'Pending',
    comments: [],
    createdAt: past(2),
    updatedAt: past(1),
  });
  const r2id = r2.insertedId;
  await AuditLog.collection.insertMany([
    { request: r2id, actor: 'Emma Davis', role: 'Submitter', stageName: 'Manager Review', action: 'Submitted', comment: 'License expires end of month', fromStatus: 'N/A', toStatus: 'Pending', createdAt: past(2), updatedAt: past(2) },
    { request: r2id, actor: 'Bob Smith', role: 'Line Manager', stageName: 'Manager Review', action: 'Approved', comment: 'Approved', fromStatus: 'Pending', toStatus: 'Pending', createdAt: past(1), updatedAt: past(1) },
  ]);

  // 3. Changes requested
  const r3 = await Request.collection.insertOne({
    title: 'AWS Infrastructure Upgrade',
    description: 'Scale up production cluster from t3.medium to t3.xlarge.',
    submittedBy: 'Frank Miller',
    template: deploy._id,
    priority: 'Critical',
    dueDate: future(1),
    tags: ['infrastructure', 'aws', 'urgent'],
    currentStageIndex: 0,
    status: 'Changes Requested',
    comments: [],
    createdAt: past(3),
    updatedAt: past(1),
  });
  const r3id = r3.insertedId;
  await AuditLog.collection.insertMany([
    { request: r3id, actor: 'Frank Miller', role: 'Submitter', stageName: 'Tech Lead Review', action: 'Submitted', comment: 'Performance degradation in prod', fromStatus: 'N/A', toStatus: 'Pending', createdAt: past(3), updatedAt: past(3) },
    { request: r3id, actor: 'Grace Kim', role: 'Tech Lead', stageName: 'Tech Lead Review', action: 'Changes Requested', comment: 'Please include cost estimate and rollback plan', fromStatus: 'Pending', toStatus: 'Changes Requested', createdAt: past(1), updatedAt: past(1) },
  ]);

  // 4. Rejected
  const r4 = await Request.collection.insertOne({
    title: 'Team Offsite — Bali Resort',
    description: 'Annual team offsite for 20 people, 5 nights.',
    submittedBy: 'Henry Park',
    template: leave._id,
    priority: 'Low',
    dueDate: past(1),
    tags: ['travel', 'offsite'],
    currentStageIndex: 0,
    status: 'Rejected',
    comments: [],
    createdAt: past(7),
    updatedAt: past(6),
  });
  const r4id = r4.insertedId;
  await AuditLog.collection.insertMany([
    { request: r4id, actor: 'Henry Park', role: 'Submitter', stageName: 'HR Review', action: 'Submitted', comment: '', fromStatus: 'N/A', toStatus: 'Pending', createdAt: past(7), updatedAt: past(7) },
    { request: r4id, actor: 'Iris Wong', role: 'HR Manager', stageName: 'HR Review', action: 'Rejected', comment: 'Over budget for current quarter', fromStatus: 'Pending', toStatus: 'Rejected', createdAt: past(6), updatedAt: past(6) },
  ]);

  // 5. Overdue pending
  const r5 = await Request.collection.insertOne({
    title: 'v2.4.0 Production Release',
    description: 'Deploy new payment gateway integration to production.',
    submittedBy: 'Jack Turner',
    template: deploy._id,
    priority: 'Critical',
    dueDate: past(2),
    tags: ['release', 'payments', 'critical'],
    currentStageIndex: 1,
    status: 'Pending',
    comments: [],
    createdAt: past(6),
    updatedAt: past(4),
  });
  const r5id = r5.insertedId;
  await AuditLog.collection.insertMany([
    { request: r5id, actor: 'Jack Turner', role: 'Submitter', stageName: 'Tech Lead Review', action: 'Submitted', comment: 'Payment gateway go-live', fromStatus: 'N/A', toStatus: 'Pending', createdAt: past(6), updatedAt: past(6) },
    { request: r5id, actor: 'Grace Kim', role: 'Tech Lead', stageName: 'Tech Lead Review', action: 'Approved', comment: 'LGTM', fromStatus: 'Pending', toStatus: 'Pending', createdAt: past(4), updatedAt: past(4) },
  ]);

  // 6. Fresh pending
  const r6 = await Request.collection.insertOne({
    title: 'Annual Leave — Dec 23–Jan 2',
    description: 'Holiday leave request for end of year.',
    submittedBy: 'Karen Scott',
    template: leave._id,
    priority: 'Low',
    dueDate: future(10),
    tags: ['leave', 'holiday'],
    currentStageIndex: 0,
    status: 'Pending',
    comments: [],
    createdAt: past(1),
    updatedAt: past(1),
  });
  const r6id = r6.insertedId;
  await AuditLog.collection.insertMany([
    { request: r6id, actor: 'Karen Scott', role: 'Submitter', stageName: 'HR Review', action: 'Submitted', comment: 'Holiday leave', fromStatus: 'N/A', toStatus: 'Pending', createdAt: past(1), updatedAt: past(1) },
  ]);

  console.log('✅ Demo data seeded successfully');
  console.log(`   3 templates, 6 requests (2 pending, 1 approved, 1 rejected, 1 changes requested, 1 overdue)`);
  process.exit(0);
}

seed().catch((err) => { console.error(err); process.exit(1); });
