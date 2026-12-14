# 🩸 Emergency Blood Donor Finder (MERN Stack)

A full-stack **Emergency Blood Donor Finder & Hospital Dispatch Console** built with **MongoDB Atlas, Express.js, React.js, Node.js, Socket.IO, and Leaflet.js**. Designed for hospital coordinators to locate eligible blood donors near specific Government and Private hospitals, manage patient assignments, and track donor arrival in real time.

## ✨ Key Features

- **🔐 Credential-Protected Admin Console:** Secure coordinator login with persistent session management (`localStorage`) so dispatch history remains intact across sessions.
- **🏥 Hospital-Anchored Haversine Proximity Search:** Filters voluntary donors within `10 km`, `15 km`, `30 km`, and `50 km` around exact Government and Private hospital coordinates across 7 Tamil Nadu districts (*Pudukkottai, Madurai, Trichy, Coimbatore, Thanjavur, Chennai, and Salem*).
- **🩺 Clinical Eligibility & Blood Group Filtering:** Supports all 8 blood groups (`A+`, `A-`, `B+`, `B-`, `O+`, `O-`, `AB+`, `AB-`), gender filtering, donor age validation (`18–65` years), and `>= 3` months recovery cooldown.
- **📋 Full Dispatch Lifecycle (`Confirmed` / `Completed` / `Cancelled`):**
  - Mandatory **Patient Name & Age** validation before confirming a donor.
  - Persistent MongoDB `bookings` tracking with one-tap `tel:` phone calling, **Complete** donation marking, and **Cancel** audit logging.
- **➕ Verified Donor Registration (`Add Donor`):** Add new voluntary donors directly into the MongoDB `donors` collection.
- **📍 Dual-Mode Live GPS Map (`Leaflet` + `Socket.IO`):**
  - **Real Mobile GPS Mode:** Streams actual device GPS coordinates via HTML5 Geolocation and Socket.IO rooms.
  - **Demo Donor GPS Mode:** Simulates donor transit from their residential address to the target hospital with live remaining distance (`km`) and `ETA`.

## 🛠️ Tech Stack

- **Frontend:** React 18, Leaflet & React-Leaflet, Axios, Socket.IO Client, Lucide React Icons
- **Backend:** Node.js, Express.js, Socket.IO, Mongoose ODM
- **Database:** MongoDB Atlas (`blood_donor_db` with `donors` and `bookings` collections)

## 📁 Project Structure

```text
blood-donor-finder/
├── backend/
│   ├── .env                  # PORT and MONGO_URI configuration
│   ├── package.json          # Backend dependencies
│   └── server.js             # Express REST API, Mongoose Models & Socket.IO Server
├── frontend/
│   ├── public/
│   │   ├── index.html        # App title & metadata
│   │   └── logo.jpeg         # Brand logo
│   ├── package.json          # Frontend dependencies
│   └── src/
│       ├── App.js            # Complete React SPA (Auth, Search, Audit, Add Donor, Map)
│       └── index.js          # React DOM entry point
└── .gitignore