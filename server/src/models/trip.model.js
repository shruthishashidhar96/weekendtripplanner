import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema({

  title: {
    type: String,
    required: true,
    trim: true
  },

  destination: {
    type: String,
    required: true,
    trim: true
  },

  startDate: {
    type: Date,
    required: true
  },

  endDate: {
    type: Date,
    required: true
  },

  budget: {
    type: Number,
    required: true,
    min: 0
  },

  spent: {
    type: Number,
    default: 0,
    min: 0
  },

  description: {
    type: String,
    default: ''
  },

  emoji: {
    type: String,
    default: '✈️'
  }

}, {
  timestamps: true
});

const Trip = mongoose.model('Trip', tripSchema);

export default Trip;