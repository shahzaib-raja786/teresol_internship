import db from '../config/db.js';

// Get all categories
export const getAllCategories = async (req, res) => {
  console.log("Request received for /categories");
  try {
    const [categories] = await db.query("SELECT * FROM categories ORDER BY created_at DESC");
    res.status(200).json(categories);
  } catch (err) {
    res.status(500).json({ message: "Database error", error: err });
  }
};

// Add new category
export const createCategory = async (req, res) => {
  console.log("Request received for /categories/create");
  const { name, image } = req.body;
  try {
    const [result] = await db.query("INSERT INTO categories (name, image) VALUES (?, ?)", [name, image]);
    res.status(201).json({ message: "Category created", id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: "Database error", error: err });
  }
};

export const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name, image } = req.body;
  try {
    await db.query("UPDATE categories SET name = ?, image = ? WHERE id = ?", [name, image, id]);
    res.status(200).json({ message: "Category updated" });
  } catch (err) {
    res.status(500).json({ message: "Database error", error: err });
  }
};

// Delete category

export const deleteCategory = async (req, res) => {
  console.log("Request received for /categories/delete", req.params.id);
  const { id } = req.params;

  try {
    await db.query('START TRANSACTION');
    console.log(`Attempting to delete products for category_id: ${id}`);
    await db.query("DELETE FROM products WHERE category_id = ?", [id]);
    console.log(`Products associated with category_id ${id} deleted.`);

    console.log(`Attempting to delete category with id: ${id}`);
    const [result] = await db.query("DELETE FROM categories WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      await db.query('ROLLBACK'); 
      return res.status(404).json({ message: "Category not found or already deleted." });
    }

    await db.query('COMMIT');
    console.log(`Category with id ${id} and its associated products successfully deleted.`);
    res.status(200).json({ message: "Category and its associated products deleted successfully" });

  } catch (err) {
    await db.query('ROLLBACK');
    console.error("Error deleting category:", err);

    if (err.code === 'ER_ROW_IS_REFERENCED_2') { 
        res.status(409).json({ 
            message: "Cannot delete category due to existing references. Please ensure all associated products are deleted.",
            error: err.message
        });
    } else {
        res.status(500).json({ message: "Database error during category deletion", error: err.message });
    }
  }
};
