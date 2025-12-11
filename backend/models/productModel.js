const pool = require('../config/db');

module.exports = {
  // List all products
  list: async () => (await pool.query('SELECT * FROM products ORDER BY created_at DESC'))[0],

  // Get single product
  get: async (id) => (await pool.query('SELECT * FROM products WHERE product_id = ?', [id]))[0][0],

  // Create product
  create: async ({ name, description, price, stock, image_url, category, created_at }) => {
    const sql = `INSERT IGNORE INTO products 
      (name, description, price, stock, image_url, created_at, category)
      VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const [result] = await pool.query(sql, [name, description, price, stock, image_url, created_at, category]);
    return result.insertId;
  },


  remove: async (id) => {
    const sql = 'DELETE FROM products WHERE product_id = ?';
    const [result] = await pool.query(sql, [id]);
    return result.affectedRows > 0; // returns true if deleted
  }
};
