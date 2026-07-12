const pool = require('../config/db');

exports.getSummary = async (req, res) => {
  try {
    const [[{ totalAssets }]] = await pool.query('SELECT COUNT(*) AS totalAssets FROM assets');
    const [[{ allocated }]] = await pool.query("SELECT COUNT(*) AS allocated FROM assets WHERE status='allocated'");
    const [[{ available }]] = await pool.query("SELECT COUNT(*) AS available FROM assets WHERE status='available'");
    const [[{ maintenance }]] = await pool.query("SELECT COUNT(*) AS maintenance FROM assets WHERE status='maintenance'");
    const [[{ activeBookings }]] = await pool.query(
      "SELECT COUNT(*) AS activeBookings FROM bookings WHERE status='confirmed' AND end_time >= NOW()"
    );
    const [recentActivity] = await pool.query(
      `SELECT t.*, a.name AS asset_name FROM asset_timeline t
       JOIN assets a ON a.id = t.asset_id
       ORDER BY t.event_date DESC LIMIT 8`
    );

    res.json({
      totalAssets,
      allocated,
      available,
      maintenance,
      activeBookings,
      recentActivity,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch dashboard summary', error: err.message });
  }
};
