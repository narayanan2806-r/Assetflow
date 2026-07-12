const pool = require('../config/db');

exports.getAssetTimeline = async (req, res) => {
  try {
    const { assetId } = req.params;
    const [rows] = await pool.query(
      'SELECT * FROM asset_timeline WHERE asset_id = ? ORDER BY event_date ASC',
      [assetId]
    );
    const now = new Date();
    const past = rows.filter((r) => new Date(r.event_date) <= now);
    const future = rows.filter((r) => new Date(r.event_date) > now);
    res.json({
      past,
      present: past.length ? past[past.length - 1] : null,
      future,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch asset timeline', error: err.message });
  }
};

exports.addTimelineEvent = async (req, res) => {
  try {
    const { assetId } = req.params;
    const { event_type, event_date, description } = req.body;
    if (!event_type || !event_date) {
      return res.status(400).json({ message: 'event_type and event_date are required' });
    }
    const [result] = await pool.query(
      `INSERT INTO asset_timeline (asset_id, event_type, event_date, description, actor)
       VALUES (?, ?, ?, ?, ?)`,
      [assetId, event_type, event_date, description || null, req.user?.email || 'system']
    );
    res.status(201).json({ id: result.insertId, asset_id: assetId, event_type, event_date, description });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add timeline event', error: err.message });
  }
};
