const pool = require('../config/db');

exports.getBookings = async (req, res) => {
  try {
    const { asset_id } = req.query;
    let sql = `SELECT b.*, a.name AS asset_name, a.asset_tag, e.name AS employee_name
               FROM bookings b
               JOIN assets a ON a.id = b.asset_id
               JOIN employees e ON e.id = b.employee_id
               WHERE b.status = 'confirmed'`;
    const params = [];
    if (asset_id) {
      sql += ' AND b.asset_id = ?';
      params.push(asset_id);
    }
    sql += ' ORDER BY b.start_time ASC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch bookings', error: err.message });
  }
};

exports.createBooking = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { asset_id, employee_id, start_time, end_time, purpose } = req.body;
    if (!asset_id || !employee_id || !start_time || !end_time) {
      conn.release();
      return res.status(400).json({ message: 'asset_id, employee_id, start_time and end_time are required' });
    }
    if (new Date(start_time) >= new Date(end_time)) {
      conn.release();
      return res.status(400).json({ message: 'start_time must be before end_time' });
    }

    await conn.beginTransaction();

    // Overlap check: any confirmed booking for this asset whose time range
    // intersects the requested range.
    const [overlaps] = await conn.query(
      `SELECT id FROM bookings
       WHERE asset_id = ? AND status = 'confirmed'
       AND start_time < ? AND end_time > ?
       FOR UPDATE`,
      [asset_id, end_time, start_time]
    );
    if (overlaps.length) {
      await conn.rollback();
      conn.release();
      return res.status(409).json({ message: 'Asset is already booked for an overlapping time slot' });
    }

    const [result] = await conn.query(
      'INSERT INTO bookings (asset_id, employee_id, start_time, end_time, purpose) VALUES (?, ?, ?, ?, ?)',
      [asset_id, employee_id, start_time, end_time, purpose || null]
    );
    await conn.query(
      `INSERT INTO asset_timeline (asset_id, event_type, event_date, description, actor)
       VALUES (?, 'booked', ?, ?, ?)`,
      [asset_id, start_time, `Booked from ${start_time} to ${end_time}`, req.user?.email || 'system']
    );

    await conn.commit();
    conn.release();
    res.status(201).json({ id: result.insertId, asset_id, employee_id, start_time, end_time, purpose });
  } catch (err) {
    await conn.rollback();
    conn.release();
    res.status(500).json({ message: 'Failed to create booking', error: err.message });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const [result] = await pool.query(
      "UPDATE bookings SET status = 'cancelled' WHERE id = ?",
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Booking not found' });
    res.json({ message: 'Booking cancelled' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to cancel booking', error: err.message });
  }
};
