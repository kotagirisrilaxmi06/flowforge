const mongoose = require('mongoose');

const StageSchema = new mongoose.Schema({
  order: { type: Number, required: true },
  name: { type: String, required: true },
  role: { type: String, required: true },
});

const TemplateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    stages: { type: [StageSchema], validate: (v) => v.length > 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Template', TemplateSchema);
