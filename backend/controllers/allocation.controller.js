const pool = require('../config/db');

exports.getAllocations = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT al.*, a.name AS asset_name, a.asset_tag, e.name AS employee_name
       FROM allocations al
       JOIN assets a ON a.id = al.asset_id
       JOIN employees e ON e.id = al.employee_id
       ORDER BY al.allocated_date DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch allocations', error: err.message });
  }
};

exports.createAllocation = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { asset_id, employee_id, allocated_date } = req.body;
    if (!asset_id || !employee_id) {
      conn.release();
      return res.status(400).json({ message: 'asset_id and employee_id are required' });
    }

    await conn.beginTransaction();

    // Lock the asset row to prevent race conditions (double allocation)
    const [assetRows] = await conn.query('SELECT * FROM assets WHERE id = ? FOR UPDATE', [asset_id]);
    if (!assetRows.length) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ message: 'Asset not found' });
    }

    const [activeAlloc] = await conn.query(
      "SELECT id FROM allocations WHERE asset_id = ? AND status = 'active'",
      [asset_id]
    );
    if (activeAlloc.length) {
      await conn.rollback();
      conn.release();
      return res.status(409).json({ message: 'Asset is already allocated to another employee' });
    }

    const date = allocated_date || new Date().toISOString().slice(0, 10);
    const [result] = await conn.query(
      'INSERT INTO allocations (asset_id, employee_id, allocated_date, status) VALUES (?, ?, ?, "active")',
      [asset_id, employee_id, date]
    );
    await conn.query("UPDATE assets SET status = 'allocated' WHERE id = ?", [asset_id]);
    await conn.query(
      `INSERT INTO asset_timeline (asset_id, event_type, event_date, description, actor)
       VALUES (?, 'allocated', NOW(), ?, ?)`,
      [asset_id, `Allocated to employee #${employee_id}`, req.user?.email || 'system']
    );

    await conn.commit();
    conn.release();
    res.status(201).json({ id: result.insertId, asset_id, employee_id, allocated_date: date, status: 'active' });
  } catch (err) {
    await conn.rollback();
    conn.release();
    res.status(500).json({ message: 'Failed to allocate asset', error: err.message });
  }
};

exports.returnAllocation = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT * FROM allocations WHERE id = ? FOR UPDATE', [req.params.id]);
    if (!rows.length) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ message: 'Allocation not found' });
    }
    const allocation = rows[0];
    await conn.query(
      'UPDATE allocations SET status = "returned", return_date = ? WHERE id = ?',
      [new Date().toISOString().slice(0, 10), req.params.id]
    );
    await conn.query('UPDATE assets SET status = "available" WHERE id = ?', [allocation.asset_id]);
    await conn.query(
      `INSERT INTO asset_timeline (asset_id, event_type, event_date, description, actor)
       VALUES (?, 'returned', NOW(), 'Asset returned and marked available', ?)`,
      [allocation.asset_id, req.user?.email || 'system']
    );
    await conn.commit();
    conn.release();
    res.json({ message: 'Asset returned successfully' });
  } catch (err) {
    await conn.rollback();
    conn.release();
    res.status(500).json({ message: 'Failed to process return', error: err.message });
  }
};
