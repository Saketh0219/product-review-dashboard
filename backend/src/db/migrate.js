const pool = require('./pool');

const migrate = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        product_id TEXT UNIQUE NOT NULL,
        product_name TEXT,
        category TEXT,
        discounted_price NUMERIC,
        actual_price NUMERIC,
        discount_percentage NUMERIC,
        rating NUMERIC,
        rating_count INTEGER,
        about_product TEXT,
        review_id TEXT,
        review_title TEXT,
        review_content TEXT,
        img_link TEXT,
        product_link TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
      CREATE INDEX IF NOT EXISTS idx_products_rating ON products(rating);
      CREATE INDEX IF NOT EXISTS idx_products_product_name ON products(product_name);
    `);
    console.log("Database migrated successfully.");
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  } finally {
    client.release();
  }
};

module.exports = migrate;
