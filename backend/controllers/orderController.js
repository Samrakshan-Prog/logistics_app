const pool = require('../config/db');
module.exports = {
  placeOrder: async (req,res)=>{
    const conn = await pool.getConnection();
    try{
      const user_id = req.user.user_id;
      const {items,total_amount} = req.body;
      if(!items||!items.length) return res.status(400).json({error:'No items'});
      await conn.beginTransaction();
      const [r] = await conn.query('INSERT INTO orders (user_id,total_amount,status,created_at) VALUES (?,?,?,NOW())',[user_id,total_amount,'PLACED']);
      const orderId = r.insertId;
      for(const it of items){
        await conn.query('INSERT INTO order_items (order_id,product_id,qty,price) VALUES (?,?,?,?)',[orderId,it.product_id,it.qty,it.price]);
        await conn.query('UPDATE products SET stock = stock - ? WHERE product_id = ?',[it.qty,it.product_id]);
      }
      await conn.commit();
      res.json({order_id:orderId});
    }catch(e){await conn.rollback();console.error(e);res.status(500).json({error:e.message});}finally{conn.release();}
  },
 list: async (req, res) => {
  try {
    const role = req.user.role;
    const user_id = req.user.user_id;

    let sql;
    let params = [];

    if (role === "Admin") {
      // Admin → show ALL orders
      sql = `
        SELECT 
          o.order_id,
          o.user_id,
          u.name AS customer_name,
          o.total_amount,
          o.status,
          o.created_at,
          GROUP_CONCAT(p.name SEPARATOR ', ') AS products,
          SUM(oi.qty) AS total_qty
        FROM orders o
        JOIN users u ON u.user_id = o.user_id
        JOIN order_items oi ON oi.order_id = o.order_id
        JOIN products p ON p.product_id = oi.product_id
        GROUP BY o.order_id
        ORDER BY o.created_at DESC
      `;
    } else {
      // Customer → show only their orders
      sql = `
        SELECT 
          o.order_id,
          u.name AS customer_name,
          o.total_amount,
          o.status,
          o.created_at,
          GROUP_CONCAT(p.name SEPARATOR ', ') AS products,
          SUM(oi.qty) AS total_qty
        FROM orders o
        JOIN users u ON u.user_id = o.user_id
        JOIN order_items oi ON oi.order_id = o.order_id
        JOIN products p ON p.product_id = oi.product_id
        WHERE o.user_id = ?
        GROUP BY o.order_id
        ORDER BY o.created_at DESC
      `;
      params = [user_id];
    }

    const [rows] = await pool.query(sql, params);
    res.json(rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
},

  get: async (req,res)=>{
    try{ const [[order]] = await pool.query('SELECT * FROM orders WHERE order_id = ?',[req.params.id]); if(!order) return res.status(404).json({error:'Not found'});
      const [items] = await pool.query('SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.product_id WHERE order_id = ?',[req.params.id]);
      res.json({order,items});
    }catch(e){console.error(e);res.status(500).json({error:'Server error'});}
  },
  updateStatus: async (req,res)=>{
    try{ await pool.query('UPDATE orders SET status = ? WHERE order_id = ?',[req.body.status, req.params.id]); res.json({message:'Updated'}); }catch(e){console.error(e);res.status(500).json({error:'Server error'});}
  }
};
