import mongoose from "mongoose";


// Import the Product model
import ProductModel from "../models/product.model.js";

/**
 * Migration Script: Add Rating/Review Fields to All Products
 * 
 * This script updates all existing products with the new ratings schema.
 * Run: node migrations/addRatingFeature.js
 */

const connectDB = async () => {
  try {
    console.log("🔄 Connecting to MongoDB...");
await mongoose.connect("mongodb://ravi:123@ac-pro10wd-shard-00-00.im9b4vk.mongodb.net:27017,ac-pro10wd-shard-00-01.im9b4vk.mongodb.net:27017,ac-pro10wd-shard-00-02.im9b4vk.mongodb.net:27017/ShopVerse?ssl=true&replicaSet=atlas-pvyfj4-shard-0&authSource=admin&retryWrites=true&w=majority");
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error.message);
    process.exit(1);
  }
};

const migrateProducts = async () => {
  try {
    console.log("\n📊 Starting Migration: Adding Rating Feature to Products...\n");

    // Get total count of products
    const totalProducts = await ProductModel.countDocuments();
    console.log(`📦 Total products to update: ${totalProducts}\n`);

    if (totalProducts === 0) {
      console.log("⚠️  No products found in database");
      return;
    }

    // Batch size for processing
    const batchSize = 100;
    let processed = 0;
    let updated = 0;
    let errors = 0;

    // Process products in batches
    for (let i = 0; i < totalProducts; i += batchSize) {
      const products = await ProductModel.find()
        .skip(i)
        .limit(batchSize);

      for (const product of products) {
        try {
          // Check if ratings field already exists and has data
          if (product.ratings && product.ratings.count > 0) {
            console.log(`⏭️  Skipping ${product.name} (ratings already exist)`);
            processed++;
            continue;
          }

          // Update product with new ratings schema
          await ProductModel.findByIdAndUpdate(
            product._id,
            {
              $set: {
                ratings: {
                  average: 0,
                  count: 0,
                  totalRatings: 0,
                  distribution: {
                    5: 0,
                    4: 0,
                    3: 0,
                    2: 0,
                    1: 0
                  }
                }
              }
            },
            { new: true }
          );

          updated++;
          processed++;

          // Progress indicator
          if (processed % 10 === 0) {
            console.log(`📈 Progress: ${processed}/${totalProducts} products processed`);
          }
        } catch (error) {
          console.error(`❌ Error updating product ${product._id}: ${error.message}`);
          errors++;
          processed++;
        }
      }
    }

    console.log("\n✨ Migration Complete!\n");
    console.log(`📊 Summary:`);
    console.log(`   ✅ Updated: ${updated} products`);
    console.log(`   ⏭️  Skipped: ${totalProducts - updated - errors} products`);
    console.log(`   ❌ Errors: ${errors}\n`);
  } catch (error) {
    console.error("❌ Migration Error:", error.message);
    process.exit(1);
  }
};

const rollbackMigration = async () => {
  try {
    console.log("\n🔄 Rolling back migration...\n");

    const result = await ProductModel.updateMany(
      {},
      {
        $unset: { ratings: 1 }
      }
    );

    console.log(`✅ Rollback complete! Updated ${result.modifiedCount} products\n`);
  } catch (error) {
    console.error("❌ Rollback Error:", error.message);
    process.exit(1);
  }
};

const main = async () => {
  const command = process.argv[2];

  await connectDB();

  if (command === "rollback") {
    await rollbackMigration();
  } else if (command === "run" || !command) {
    await migrateProducts();
  } else {
    console.log("Usage:");
    console.log("  npm run migrate:ratings              (Run migration)");
    console.log("  npm run migrate:ratings rollback     (Rollback migration)");
  }

  await mongoose.connection.close();
  console.log("🔌 Database connection closed\n");
};

main().catch(error => {
  console.error("Fatal Error:", error);
  process.exit(1);
});
