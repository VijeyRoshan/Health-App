const mongoose = require('mongoose');

const VitalSchema = new mongoose.Schema(
  {
    heartRate: {
      type: Number,
      required: true,
      min: [0, 'Heart rate cannot be negative']
    },
    bp: {
      type: String,
      required: true,
      trim: true
    },
    spo2: {
      type: Number,
      required: true,
      min: [0, 'SpO2 cannot be negative'],
      max: [100, 'SpO2 cannot exceed 100']
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: false }
);

module.exports = mongoose.model('Vital', VitalSchema);
