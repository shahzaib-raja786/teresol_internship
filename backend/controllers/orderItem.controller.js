import db from '../config/db.js';

// ✅ Get all order items
export const getAllOrderItems = async (req, res) => {
  try {
    const [items] = await db.query('SELECT * FROM order_items');
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch order items' });
  }
};

// ✅ Get items for a specific order
export const getOrderItemsByOrderId = async (req, res) => {
  const { orderId } = req.params;
  try {
    const [items] = await db.query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch items for the order' });
  }
};

// ✅ Add order items (during checkout)
// import db
// controllers/orderItemController.js

export const addOrderItems = async (req, res) => {
  const { order_id, items } = req.body;

  if (!order_id || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Invalid order item payload." });
  }

  try {
    const values = items.map(item => [order_id, item.product_id, item.quantity, item.price]);

    const [result] = await db.query(
      `INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?`,
      [values]
    );

    res.status(201).json({
      message: "Order items added successfully.",
      insertedRows: result.affectedRows,
    });
  } catch (error) {
    console.error("Error inserting order items:", error);
    res.status(500).json({ message: "Failed to add order items." });
  }
};



// ✅ Delete item from an order (optional)
export const deleteOrderItem = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM order_items WHERE id = ?', [id]);
    res.json({ message: 'Order item deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete order item' });
  }
};
