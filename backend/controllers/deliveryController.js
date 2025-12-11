const pool = require('../config/db');

module.exports = {

  // Admin assigns delivery
  assign: async (req, res) => {
    try {
      if (req.user.role !== 'Admin')
        return res.status(403).json({ error: 'Admin only' });

      const { order_id, agent_id } = req.body;

      await pool.query(
        `INSERT INTO delivery (order_id, agent_id, status, assigned_at)
         VALUES (?, ?, 'ASSIGNED', NOW())`,
        [order_id, agent_id]
      );

      await pool.query(
        `UPDATE orders SET status = 'CONFIRMED' WHERE order_id = ?`,
        [order_id]
      );

      res.json({ message: 'Delivery Assigned Successfully' });

    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Server error' });
    }
  },


  // Delivery Agent sees ONLY his deliveries (pending & history)
  list: async (req, res) => {
    try {
      let rows;

      if (req.user.role === 'DeliveryAgent') {

        const sql = `
  SELECT 
    d.delivery_id,
    d.status,
    d.assigned_at,
    d.delivered_at,
    o.order_id,
    o.total_amount,
    u.name AS customer_name,
    u.phone AS customer_phone,
    GROUP_CONCAT(p.name SEPARATOR ', ') AS products,
    SUM(oi.qty) AS total_qty
  FROM delivery d
  JOIN orders o ON o.order_id = d.order_id
  JOIN users u ON u.user_id = o.user_id
  JOIN order_items oi ON oi.order_id = o.order_id
  JOIN products p ON p.product_id = oi.product_id
  WHERE d.agent_id = ?
  GROUP BY d.delivery_id
  ORDER BY FIELD(d.status,'ASSIGNED','PICKED','OUT_FOR_DELIVERY') DESC, d.delivery_id DESC
`;


        [rows] = await pool.query(sql, [req.user.user_id]);

      } else {
        // Admin — see all deliveries
        [rows] = await pool.query(`
          SELECT 
            d.delivery_id, 
            d.status, 
            d.assigned_at, 
            d.delivered_at,
            o.order_id,
            o.total_amount,
            u.name AS customer_name
          FROM delivery d
          JOIN orders o ON o.order_id = d.order_id
          JOIN users u ON u.user_id = o.user_id
          ORDER BY d.assigned_at DESC
        `);
      }

      res.json(rows);

    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Server error' });
    }
  },


  // Update delivery status (pickup, out for delivery, delivered)
  update: async (req, res) => {
    try {
      const delivery_id = req.params.id;
      const { status } = req.body;

      const validStatuses = ['ASSIGNED', 'PICKED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      if (status === 'DELIVERED') {
        await pool.query(
          `UPDATE delivery
           SET status = ?, delivered_at = NOW()
           WHERE delivery_id = ?`,
          [status, delivery_id]
        );

        await pool.query(
          `UPDATE orders 
           SET status = 'DELIVERED'
           WHERE order_id = (SELECT order_id FROM delivery WHERE delivery_id = ?)`,
          [delivery_id]
        );

      } else {
        await pool.query(
          `UPDATE delivery SET status = ? WHERE delivery_id = ?`,
          [status, delivery_id]
        );
      }

      res.json({ message: "Status Updated" });

    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Server error' });
    }
  }

};
