const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const assetRoutes = require('./routes/asset.routes');
const allocationRoutes = require('./routes/allocation.routes');
const bookingRoutes = require('./routes/booking.routes');
const organizationRoutes = require('./routes/organization.routes');
const timelineRoutes = require('./routes/timeline.routes');
const aiRoutes = require('./routes/ai.routes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'assetflow-backend' }));

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/allocations', allocationRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/organization', organizationRoutes);
app.use('/api/timeline', timelineRoutes);
app.use('/api/ai', aiRoutes);

// Fallback 404
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`AssetFlow backend running on http://localhost:${PORT}`));
