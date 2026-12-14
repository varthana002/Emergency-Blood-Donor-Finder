const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  gender: { type: String, required: true, enum: ['Male', 'Female'], default: 'Male' },
  age: { type: Number, required: true, min: 18, max: 65 },
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  phone: { type: String, required: true },
  address: {
    street: { type: String, required: true },
    area: { type: String, required: true },
    city: { type: String, required: true },
    pincode: { type: String, required: true }
  },
  lastDonatedMonthsAgo: { type: Number, required: true, default: 6 },
  isAvailable: { type: Boolean, default: true },
  location: {
    lat: { type: Number, default: 10.3833 },
    lng: { type: Number, default: 78.8001 }
  }
}, { timestamps: true });

module.exports = mongoose.model('Donor', donorSchema);