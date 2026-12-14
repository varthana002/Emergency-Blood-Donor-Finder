const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PATCH', 'DELETE'] }
});

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/blood_donor_db';
mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log('MongoDB Connected Successfully');
    await seedInitialDonors();
  })
  .catch((err) => console.error('MongoDB Connection Error:', err));

const donorSchema = new mongoose.Schema(
  {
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
      pincode: { type: String, default: '622001' }
    },
    lastDonatedMonthsAgo: { type: Number, default: 6 },
    isAvailable: { type: Boolean, default: true },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    }
  },
  { timestamps: true }
);

const Donor = mongoose.model('Donor', donorSchema);

const bookingSchema = new mongoose.Schema(
  {
    donorId: { type: String, required: true },
    donorName: { type: String, required: true },
    donorBloodGroup: { type: String, required: true },
    donorPhone: { type: String, required: true },
    donorAddress: { type: String, required: true },
    patientName: { type: String, required: true, trim: true },
    patientAge: { type: Number, required: true },
    hospitalName: { type: String, required: true },
    district: { type: String, required: true },
    status: { type: String, enum: ['Confirmed', 'Completed', 'Cancelled'], default: 'Confirmed' }
  },
  { timestamps: true }
);

const Booking = mongoose.model('Booking', bookingSchema);

async function seedInitialDonors() {
  const count = await Donor.countDocuments();
  if (count > 0) return;

  const centers = {
    Pudukkottai: { lat: 10.3797, lng: 78.8208 },
    Madurai: { lat: 9.9252, lng: 78.1198 },
    Trichy: { lat: 10.7905, lng: 78.7047 },
    Coimbatore: { lat: 11.0168, lng: 76.9558 },
    Thanjavur: { lat: 10.7870, lng: 79.1378 },
    Chennai: { lat: 13.0827, lng: 80.2707 },
    Salem: { lat: 11.6643, lng: 78.1460 }
  };
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  const maleNames = ['Karthik', 'Hariharan', 'Vignesh', 'Suresh', 'Aravind', 'Prakash', 'Manikandan', 'Dinesh'];
  const femaleNames = ['Priya', 'Divya', 'Kavitha', 'Anitha', 'Sneha', 'Meena', 'Lakshmi', 'Nithya'];
  const zones = [
    { area: 'Central Zone', dLat: 0.011, dLng: 0.009 },
    { area: 'East Colony', dLat: 0.016, dLng: 0.020 },
    { area: 'North Extension', dLat: -0.019, dLng: 0.014 },
    { area: 'South Nagar', dLat: -0.024, dLng: -0.017 }
  ];

  const seedDocs = [];
  Object.entries(centers).forEach(([city, base]) => {
    for (let i = 0; i < 16; i++) {
      const isMale = i % 2 === 0;
      const zone = zones[i % zones.length];
      seedDocs.push({
        name: isMale ? maleNames[(i / 2) % maleNames.length] : femaleNames[Math.floor(i / 2) % femaleNames.length],
        gender: isMale ? 'Male' : 'Female',
        age: 22 + (i % 20),
        bloodGroup: bloodGroups[i % bloodGroups.length],
        phone: `98${String(41000000 + seedDocs.length * 1379).slice(0, 8)}`,
        address: {
          street: `No. ${12 + i}, Main Road`,
          area: zone.area,
          city,
          pincode: '622001'
        },
        lastDonatedMonthsAgo: 6,
        isAvailable: true,
        location: {
          lat: Number((base.lat + zone.dLat).toFixed(5)),
          lng: Number((base.lng + zone.dLng).toFixed(5))
        }
      });
    }
  });

  await Donor.insertMany(seedDocs);
}

app.get('/api/donors/search', async (req, res) => {
  try {
    const { bloodGroup, gender, minAge, city } = req.query;
    const query = { isAvailable: true, lastDonatedMonthsAgo: { $gte: 3 } };
    if (bloodGroup && bloodGroup !== 'All') query.bloodGroup = bloodGroup;
    if (gender && gender !== 'All') query.gender = gender;
    if (minAge) query.age = { $gte: Number(minAge), $lte: 65 };
    if (city) query['address.city'] = city;

    const donors = await Donor.find(query).sort({ createdAt: -1 });
    res.json(donors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/donors/register', async (req, res) => {
  try {
    const donor = new Donor(req.body);
    const saved = await donor.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/bookings', async (req, res) => {
  try {
    const booking = new Booking(req.body);
    const saved = await booking.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/bookings/:id/complete', async (req, res) => {
  try {
    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: 'Completed' },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/bookings/:id/cancel', async (req, res) => {
  try {
    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: 'Cancelled' },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

io.on('connection', (socket) => {
  socket.on('join_tracking_room', (roomId) => {
    socket.join(roomId);
  });

  socket.on('send_live_location', (data) => {
    io.to(data.roomId).emit('receive_live_location', data);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));