const pool = require('../config/db');

exports.getAssets = async (req, res) => {
  try {
    const { status, category, search } = req.query;
    let sql = 'SELECT * FROM assets WHERE 1=1';
    const params = [];
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (search) {
      sql += ' AND (name LIKE ? OR asset_tag LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch assets', error: err.message });
  }
};

exports.getAssetById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM assets WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Asset not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch asset', error: err.message });
  }
};

exports.createAsset = async (req, res) => {
  try {
    const { asset_tag, name, category, purchase_date, value, location, description } = req.body;
    if (!asset_tag || !name) {
      return res.status(400).json({ message: 'asset_tag and name are required' });
    }
    const [result] = await pool.query(
      `INSERT INTO assets (asset_tag, name, category, purchase_date, value, location, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [asset_tag, name, category || null, purchase_date || null, value || 0, location || null, description || null]
    );
    await pool.query(
      `INSERT INTO asset_timeline (asset_id, event_type, event_date, description, actor)
       VALUES (?, 'purchased', NOW(), 'Asset registered in inventory', ?)`,
      [result.insertId, req.user?.email || 'system']
    );
    const [rows] = await pool.query('SELECT * FROM assets WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Asset tag already exists' });
    }
    res.status(500).json({ message: 'Failed to create asset', error: err.message });
  }
};

exports.updateAsset = async (req, res) => {
  try {
    const { name, category, status, purchase_date, value, location, description } = req.body;
    await pool.query(
      `UPDATE assets SET name = COALESCE(?, name), category = COALESCE(?, category),
       status = COALESCE(?, status), purchase_date = COALESCE(?, purchase_date),
       value = COALESCE(?, value), location = COALESCE(?, location),
       description = COALESCE(?, description) WHERE id = ?`,
      [name, category, status, purchase_date, value, location, description, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM assets WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Asset not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update asset', error: err.message });
  }
};

exports.deleteAsset = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM assets WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Asset not found' });
    res.json({ message: 'Asset deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete asset', error: err.message });
  }
};
