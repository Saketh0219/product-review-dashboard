const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const xlsx = require('xlsx');
const csv = require('csv-parser');
const pool = require('../db/pool');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const fileExt = path.extname(req.file.originalname).toLowerCase();
    if (fileExt !== '.csv' && fileExt !== '.xlsx') {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Only .csv and .xlsx files are supported' });
    }

    const rows = [];
    
    if (fileExt === '.xlsx') {
      const workbook = xlsx.readFile(req.file.path);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const data = xlsx.utils.sheet_to_json(sheet);
      rows.push(...data);
    } else {
      await new Promise((resolve, reject) => {
        fs.createReadStream(req.file.path)
          .pipe(csv())
          .on('data', (data) => rows.push(data))
          .on('end', resolve)
          .on('error', reject);
      });
    }

    fs.unlinkSync(req.file.path);

    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    for (const row of rows) {
      const product_id = typeof row.product_id === 'string' ? row.product_id.trim() : (row.product_id ? String(row.product_id).trim() : null);
      if (!product_id) {
        skipped++;
        continue;
      }

      const cleanNum = (val) => {
        if (val === undefined || val === null || val === '') return null;
        if (typeof val === 'number') return val;
        const str = String(val).replace(/[^0-9.-]+/g,"");
        const num = parseFloat(str);
        return isNaN(num) ? null : num;
      };

      const product_name = row.product_name ? String(row.product_name).trim() : null;
      const category = row.category ? String(row.category).trim() : null;
      const discounted_price = cleanNum(row.discounted_price);
      const actual_price = cleanNum(row.actual_price);
      const discount_percentage = cleanNum(row.discount_percentage);
      const rating = cleanNum(row.rating);
      const rating_count = cleanNum(row.rating_count);
      const about_product = row.about_product ? String(row.about_product).trim() : null;
      const review_id = row.review_id ? String(row.review_id).trim() : null;
      const review_title = row.review_title ? String(row.review_title).trim() : null;
      const review_content = row.review_content ? String(row.review_content).trim() : null;
      const img_link = row.img_link ? String(row.img_link).trim() : null;
      const product_link = row.product_link ? String(row.product_link).trim() : null;

      try {
        const result = await pool.query(`
          INSERT INTO products (
            product_id, product_name, category, discounted_price, actual_price, 
            discount_percentage, rating, rating_count, about_product, 
            review_id, review_title, review_content, img_link, product_link
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
          ON CONFLICT (product_id) DO UPDATE SET
            product_name = EXCLUDED.product_name,
            category = EXCLUDED.category,
            discounted_price = EXCLUDED.discounted_price,
            actual_price = EXCLUDED.actual_price,
            discount_percentage = EXCLUDED.discount_percentage,
            rating = EXCLUDED.rating,
            rating_count = EXCLUDED.rating_count,
            about_product = EXCLUDED.about_product,
            review_id = EXCLUDED.review_id,
            review_title = EXCLUDED.review_title,
            review_content = EXCLUDED.review_content,
            img_link = EXCLUDED.img_link,
            product_link = EXCLUDED.product_link
          RETURNING xmax;
        `, [
          product_id, product_name, category, discounted_price, actual_price,
          discount_percentage, rating, rating_count, about_product,
          review_id, review_title, review_content, img_link, product_link
        ]);

        if (result.rows[0].xmax == 0) {
          inserted++;
        } else {
          updated++;
        }
      } catch (err) {
        console.error('Error upserting row', product_id, err);
        skipped++;
      }
    }

    res.json({
      success: true,
      inserted,
      updated,
      skipped,
      total: rows.length
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
