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
  const existingCities = new Set(await Donor.distinct('address.city'));

  const centers = {
    Ariyalur: { lat: 11.1401, lng: 79.0786, pincode: '621704' },
    Chengalpattu: { lat: 12.6921, lng: 79.9760, pincode: '603001' },
    Chennai: { lat: 13.0827, lng: 80.2707, pincode: '600001' },
    Coimbatore: { lat: 11.0168, lng: 76.9558, pincode: '641001' },
    Cuddalore: { lat: 11.7480, lng: 79.7714, pincode: '607001' },
    Dharmapuri: { lat: 12.1211, lng: 78.1582, pincode: '636701' },
    Dindigul: { lat: 10.3673, lng: 77.9803, pincode: '624001' },
    Erode: { lat: 11.3410, lng: 77.7172, pincode: '638001' },
    Kallakurichi: { lat: 11.7384, lng: 78.9639, pincode: '606202' },
    Kanchipuram: { lat: 12.8342, lng: 79.7036, pincode: '631501' },
    Kanyakumari: { lat: 8.0883, lng: 77.5385, pincode: '629001' },
    Karur: { lat: 10.9601, lng: 78.0766, pincode: '639001' },
    Krishnagiri: { lat: 12.5186, lng: 78.2137, pincode: '635001' },
    Madurai: { lat: 9.9252, lng: 78.1198, pincode: '625001' },
    Mayiladuthurai: { lat: 11.1035, lng: 79.6550, pincode: '609001' },
    Nagapattinam: { lat: 10.7672, lng: 79.8449, pincode: '611001' },
    Namakkal: { lat: 11.2189, lng: 78.1677, pincode: '637001' },
    Nilgiris: { lat: 11.4102, lng: 76.6950, pincode: '643001' },
    Perambalur: { lat: 11.2342, lng: 78.8807, pincode: '621212' },
    Pudukkottai: { lat: 10.3797, lng: 78.8208, pincode: '622001' },
    Ramanathapuram: { lat: 9.3639, lng: 78.8395, pincode: '623501' },
    Ranipet: { lat: 12.9275, lng: 79.3330, pincode: '632401' },
    Salem: { lat: 11.6643, lng: 78.1460, pincode: '636001' },
    Sivaganga: { lat: 9.8433, lng: 78.4809, pincode: '630561' },
    Tenkasi: { lat: 8.9590, lng: 77.3152, pincode: '627811' },
    Thanjavur: { lat: 10.7870, lng: 79.1378, pincode: '613001' },
    Theni: { lat: 10.0104, lng: 77.4768, pincode: '625531' },
    Thoothukudi: { lat: 8.7642, lng: 78.1348, pincode: '628001' },
    Tirunelveli: { lat: 8.7139, lng: 77.7567, pincode: '627001' },
    Tirupathur: { lat: 12.4950, lng: 78.5678, pincode: '635601' },
    Tiruppur: { lat: 11.1085, lng: 77.3411, pincode: '641601' },
    Tiruvallur: { lat: 13.1437, lng: 79.9089, pincode: '602001' },
    Tiruvannamalai: { lat: 12.2253, lng: 79.0747, pincode: '606601' },
    Tiruvarur: { lat: 10.7726, lng: 79.6368, pincode: '610001' },
    Trichy: { lat: 10.7905, lng: 78.7047, pincode: '620001' },
    Vellore: { lat: 12.9165, lng: 79.1325, pincode: '632001' },
    Villupuram: { lat: 11.9401, lng: 79.4861, pincode: '605602' },
    Virudhunagar: { lat: 9.5680, lng: 77.9624, pincode: '626001' }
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
    if (existingCities.has(city)) return;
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
          pincode: base.pincode || '622001'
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

  if (seedDocs.length > 0) {
    await Donor.insertMany(seedDocs);
  }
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