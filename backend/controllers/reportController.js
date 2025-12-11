const pool = require('../config/db');
module.exports = {
  sales: async (req,res)=>{
    try{ const [rows]=await pool.query('SELECT DATE(created_at) as date, COUNT(*) as orders, SUM(total_amount) as total_sales FROM orders GROUP BY DATE(created_at) ORDER BY DATE(created_at) DESC LIMIT 30'); res.json(rows);}catch(e){console.error(e);res.status(500).json({error:'Server error'});}
  }
};
