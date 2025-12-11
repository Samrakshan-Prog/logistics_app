const productModel = require('../models/productModel');

module.exports = {
  // List all products
  list: async (req, res) => {
    try {
      const rows = await productModel.list();
      res.json(rows);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Server error' });
    }
  },

  // Get one product by ID
  get: async (req, res) => {
    try {
      const p = await productModel.get(req.params.id);
      if (!p) return res.status(404).json({ error: 'Not found' });
      res.json(p);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Server error' });
    }
  },

  // Create a new product
  create: async (req, res) => {
    try {
      const created_at = new Date();
      const insertedId = await productModel.create({ ...req.body, created_at });
      res.json({ success: true, insertedId });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Server error' });
    }
  },

  // Delete product
  remove: async (req, res) => {
    try {
      const deleted = await productModel.remove(req.params.id);
      if (!deleted) return res.status(404).json({ error: 'Not found' });
      res.json({ success: true, message: 'Product removed successfully' });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Server error' });
    }
  }
};
