# Database Migrations & Seeding Guide

This directory contains migration and seeding scripts for the ShopVerse database.

## Migrations

### 1. Add Rating Feature (`addRatingFeature.js`)

Updates all existing products with the new rating/review schema.

#### What it does:
- Adds the `ratings` field to all products
- Initializes ratings with: `{ average: 0, count: 0, totalRatings: 0, distribution: {...} }`
- Skips products that already have ratings
- Processes in batches for performance
- Shows detailed progress

#### Usage:

**Run Migration:**
```bash
npm run migrate:ratings
```

**Rollback Migration:**
```bash
npm run migrate:ratings:rollback
```

#### Output Example:
```
📊 Starting Migration: Adding Rating Feature to Products...

📦 Total products to update: 150

📈 Progress: 10/150 products processed
📈 Progress: 20/150 products processed
...

✨ Migration Complete!

📊 Summary:
   ✅ Updated: 150 products
   ⏭️  Skipped: 0 products
   ❌ Errors: 0
```

---

## Seeding

### 2. Seed Dummy Reviews (`seedDummyReviews.js`)

Creates dummy reviews for all products to test the rating system.

#### What it does:
- Creates 20 random reviews per product
- Generates reviews with ratings 1-5 stars
- Includes realistic review titles and comments
- Marks 70% as verified purchases
- Auto-calculates product ratings based on reviews
- Creates dummy users if none exist

#### Usage:

**Seed Reviews:**
```bash
npm run seed:reviews
```

**Clear All Reviews:**
```bash
npm run seed:reviews:clear
```

#### Output Example:
```
👥 Creating dummy users...
✅ Created 5 dummy users

📝 Starting Review Seeding...

📦 Found 150 products

✅ Apple: 20 reviews | Avg Rating: 4.3 ⭐
✅ Banana: 20 reviews | Avg Rating: 4.1 ⭐
✅ Orange: 20 reviews | Avg Rating: 3.8 ⭐
...

✨ Seeding Complete!

📊 Summary:
   ✅ Reviews Created: 3000
   ✅ Products Updated: 150
   ❌ Errors: 0
```

---

## Quick Start

### Step 1: Update Product Schema
```bash
npm run migrate:ratings
```

### Step 2: Seed Test Data (Optional)
```bash
npm run seed:reviews
```

### Step 3: Test in API
Get product with ratings:
```bash
curl http://localhost:8000/api/product/{productId}
```

Response includes:
```json
{
  "product": {
    "_id": "...",
    "name": "Apple",
    "ratings": {
      "average": 4.3,
      "count": 20,
      "totalRatings": 86,
      "distribution": {
        "5": 12,
        "4": 5,
        "3": 2,
        "2": 1,
        "1": 0
      }
    }
  }
}
```

---

## Advanced Options

### Batch Processing

Large databases? The scripts process in batches:
- Migration: 100 products per batch
- Seeding: Optimized for performance

### Error Handling

- Errors are logged with product IDs
- Script continues on error
- Summary shows total errors

### Rollback

If something goes wrong:
```bash
# Clear reviews
npm run seed:reviews:clear

# Revert migration (remove ratings field)
npm run migrate:ratings:rollback

# Re-run migration
npm run migrate:ratings
```

---

## Troubleshooting

### Connection Error
```
❌ MongoDB Connection Error
```
**Solution:** Check `MONGODB_URI` in `.env`

### No Products Found
```
⚠️  No products found in database
```
**Solution:** Add products to MongoDB first

### User Creation Failed
```
❌ Error creating users
```
**Solution:** Users table may already exist (check MongoDB)

---

## Schema Changes

### Product Schema (Before → After)

**Before:**
```javascript
{
  name: String,
  price: Number,
  // ... other fields
}
```

**After:**
```javascript
{
  name: String,
  price: Number,
  ratings: {
    average: Number,      // 0-5
    count: Number,        // total reviews
    totalRatings: Number, // sum of all ratings
    distribution: {
      5: Number,
      4: Number,
      3: Number,
      2: Number,
      1: Number
    }
  },
  // ... other fields
}
```

---

## Best Practices

✅ **DO:**
- Run migration in maintenance window
- Backup database before migration
- Test on dev environment first
- Check logs for errors
- Run seeding AFTER migration

❌ **DON'T:**
- Run during peak traffic
- Interrupt the script midway
- Modify database manually during migration
- Skip the migration step

---

## Performance Notes

| Operation | Time (for 150 products) | Notes |
|-----------|---------------------------|-------|
| Migration | ~5-10 seconds | Batch process, fast |
| Seeding | ~30-60 seconds | Creates 3000 reviews, slower |
| Clear | ~5 seconds | Quick cleanup |

---

## Questions?

Check the migration logs for detailed information:
- Progress updates every 10 products
- Error messages include product IDs
- Summary at the end

For more info, see:
- [Review Model](../models/review.model.js)
- [Product Model](../models/product.model.js)
- [Review Controller](../controllers/review.controller.js)
