// Run with: npm run seed
require("dotenv").config();
const bcrypt = require("bcryptjs");
const pool = require("../config/db");

const users = [
  {
    name: "Admin User",
    email: "admin@assetflow.com",
    password: "Admin@123",
    role: "admin",
    department_id: 1,
  },
  {
    name: "Riya Sharma",
    email: "riya@assetflow.com",
    password: "Riya@123",
    role: "employee",
    department_id: 5,
  },
  {
    name: "Karan Mehta",
    email: "karan@assetflow.com",
    password: "Karan@123",
    role: "employee",
    department_id: 6,
  },
  {
    name: "Sana Iyer",
    email: "sana@assetflow.com",
    password: "Sana@123",
    role: "manager",
    department_id: 3,
  },
];

async function seed() {
  for (const user of users) {
    const hash = await bcrypt.hash(user.password, 10);

    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [user.email]
    );

    let userId;

    if (existing.length) {
      await pool.query(
        `UPDATE users
         SET name=?, password_hash=?, role=?, department_id=?
         WHERE email=?`,
        [
          user.name,
          hash,
          user.role,
          user.department_id,
          user.email,
        ]
      );

      userId = existing[0].id;
      console.log(`Updated ${user.email}`);
    } else {
      const [result] = await pool.query(
        `INSERT INTO users
        (name,email,password_hash,role,department_id)
        VALUES (?,?,?,?,?)`,
        [
          user.name,
          user.email,
          hash,
          user.role,
          user.department_id,
        ]
      );

      userId = result.insertId;
      console.log(`Created ${user.email}`);
    }

    // Link employee record if it exists
    await pool.query(
      "UPDATE employees SET user_id=? WHERE name=?",
      [userId, user.name]
    );
  }

  console.log("\n==============================");
  console.log("AssetFlow Users");
  console.log("==============================");

  users.forEach((u) => {
    console.log(`${u.role.toUpperCase()}`);
    console.log(`Email    : ${u.email}`);
    console.log(`Password : ${u.password}\n`);
  });

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});