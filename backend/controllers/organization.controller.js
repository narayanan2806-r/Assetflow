const pool = require('../config/db');

exports.getOverview = async (req, res) => {
  try {
    const [[company]] = await pool.query('SELECT * FROM company LIMIT 1');
    const [[{ departmentCount }]] = await pool.query('SELECT COUNT(*) AS departmentCount FROM departments');
    const [[{ employeeCount }]] = await pool.query('SELECT COUNT(*) AS employeeCount FROM employees');
    const [[{ assetCount }]] = await pool.query('SELECT COUNT(*) AS assetCount FROM assets');
    const [[{ allocatedCount }]] = await pool.query(
      "SELECT COUNT(*) AS allocatedCount FROM assets WHERE status = 'allocated'"
    );
    const [[{ availableCount }]] = await pool.query(
      "SELECT COUNT(*) AS availableCount FROM assets WHERE status = 'available'"
    );

    res.json({
      company,
      summary: {
        departments: departmentCount,
        employees: employeeCount,
        totalAssets: assetCount,
        allocatedAssets: allocatedCount,
        availableAssets: availableCount,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch organization overview', error: err.message });
  }
};

exports.getDepartmentTree = async (req, res) => {
  try {
    const [departments] = await pool.query('SELECT * FROM departments');
    const [employees] = await pool.query('SELECT id, name, designation, department_id FROM employees');

    const byId = {};
    departments.forEach((d) => {
      byId[d.id] = { ...d, children: [], employees: [] };
    });
    employees.forEach((e) => {
      if (byId[e.department_id]) byId[e.department_id].employees.push(e);
    });

    const roots = [];
    departments.forEach((d) => {
      if (d.parent_department_id && byId[d.parent_department_id]) {
        byId[d.parent_department_id].children.push(byId[d.id]);
      } else {
        roots.push(byId[d.id]);
      }
    });

    res.json(roots);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch department tree', error: err.message });
  }
};

exports.getEmployees = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.*, d.name AS department_name FROM employees e
       LEFT JOIN departments d ON d.id = e.department_id
       ORDER BY e.name ASC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch employees', error: err.message });
  }
};
