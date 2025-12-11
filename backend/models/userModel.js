const pool = require('../config/db');
module.exports = {
  findByEmail: async (email) => {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  },
  create: async (user) => {
    const [res] = await pool.query('INSERT INTO users (name,email,password,role,phone,created_at) VALUES (?,?,?,?,?,NOW())',
      [user.name,user.email,user.password,user.role,user.phone || null]);
    return res.insertId;
  }
};
