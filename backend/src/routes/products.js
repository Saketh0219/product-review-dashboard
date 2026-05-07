const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const { search, category, minRating } = req.query;

    let whereClauses = [];
    let values = [];
    let counter = 1;

    if (search) {
      whereClauses.push(`product_name ILIKE $${counter}`);
      values.push(`%${search}%`);
      counter++;
    }

    if (category) {
      whereClauses.push(`split_part(category, '|', 1) = $${counter}`);
      values.push(category);
      counter++;
    }

    if (minRating) {
      whereClauses.push(`rating >= $${counter}`);
      values.push(parseFloat(minRating));
      counter++;
    }

    const whereString = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const countQuery = `SELECT COUNT(*) FROM products ${whereString}`;
    const countResult = await pool.query(countQuery, values);
    const total = parseInt(countResult.rows[0].count);

    const dataQuery = `
      SELECT * FROM products
      ${whereString}
      ORDER BY id ASC
      LIMIT $${counter} OFFSET $${counter + 1}
    `;
    const dataValues = [...values, limit, offset];

    const dataResult = await pool.query(dataQuery, dataValues);

    res.json({
      data: dataResult.rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    });
  } catch (err) {
    next(err);
  }
});

router.get('/categories', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT DISTINCT split_part(category, '|', 1) as category 
      FROM products 
      WHERE category IS NOT NULL 
      ORDER BY category ASC
    `);
    res.json(result.rows.map(r => r.category));
  } catch (err) {
    next(err);
  }
});

router.get('/charts/per-category', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT split_part(category, '|', 1) as category, COUNT(*) as count
      FROM products
      WHERE category IS NOT NULL
      GROUP BY split_part(category, '|', 1)
      ORDER BY count DESC
    `);
    res.json(result.rows.map(r => ({ category: r.category, count: parseInt(r.count) })));
  } catch (err) {
    next(err);
  }
});

router.get('/charts/top-reviewed', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT product_id, product_name, rating_count, rating
      FROM products
      WHERE rating_count IS NOT NULL
      ORDER BY rating_count DESC
      LIMIT 10
    `);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get('/charts/avg-rating-by-category', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT split_part(category, '|', 1) as category, ROUND(AVG(rating), 2) as avg_rating
      FROM products
      WHERE category IS NOT NULL AND rating IS NOT NULL
      GROUP BY split_part(category, '|', 1)
      ORDER BY avg_rating DESC
    `);
    res.json(result.rows.map(r => ({ category: r.category, avg_rating: parseFloat(r.avg_rating) })));
  } catch (err) {
    next(err);
  }
});

router.get('/charts/discount-distribution', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT 
        CASE 
          WHEN discount_percentage >= 0 AND discount_percentage <= 20 THEN '0-20%'
          WHEN discount_percentage > 20 AND discount_percentage <= 40 THEN '21-40%'
          WHEN discount_percentage > 40 AND discount_percentage <= 60 THEN '41-60%'
          WHEN discount_percentage > 60 AND discount_percentage <= 80 THEN '61-80%'
          WHEN discount_percentage > 80 AND discount_percentage <= 100 THEN '81-100%'
          ELSE 'Other'
        END as range,
        COUNT(*) as count
      FROM products
      WHERE discount_percentage IS NOT NULL
      GROUP BY CASE 
          WHEN discount_percentage >= 0 AND discount_percentage <= 20 THEN '0-20%'
          WHEN discount_percentage > 20 AND discount_percentage <= 40 THEN '21-40%'
          WHEN discount_percentage > 40 AND discount_percentage <= 60 THEN '41-60%'
          WHEN discount_percentage > 60 AND discount_percentage <= 80 THEN '61-80%'
          WHEN discount_percentage > 80 AND discount_percentage <= 100 THEN '81-100%'
          ELSE 'Other'
        END
    `);
    
    // Ensure all ranges are present
    const ranges = ['0-20%', '21-40%', '41-60%', '61-80%', '81-100%'];
    const map = {};
    ranges.forEach(r => map[r] = 0);
    
    result.rows.forEach(r => {
      if (map[r.range] !== undefined) {
        map[r.range] = parseInt(r.count);
      }
    });

    res.json(ranges.map(range => ({ range, count: map[range] })));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
