import mongoose from "mongoose";


// Import models
import ProductModel from "../models/product.model.js";
import ReviewModel from "../models/review.model.js";
import UserModel from "../models/user.model.js";

/**
 * Seeding Script: Create Dummy Reviews for Testing
 * 
 * This script creates dummy reviews for all products to test the rating system.
 * Run: node migrations/seedDummyReviews.js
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

// Sample review comments
const reviewComments = [
  { title: "Excellent product!", comment: "Really satisfied with this purchase. Great quality and fast delivery!" },
  { title: "Good value for money", comment: "Worth the price. Gets the job done as expected." },
  { title: "Amazing quality", comment: "Better than expected. Highly recommended!" },
  { title: "Decent product", comment: "It's okay, not great but does what it says." },
  { title: "Not as expected", comment: "Product quality could be better. Disappointed." },
  { title: "Perfect!", comment: "Exactly what I was looking for. 5 stars!" },
  { title: "Average", comment: "It's average. Nothing special." },
  { title: "Poor quality", comment: "Broke after few days of use. Not recommended." },
  { title: "Great purchase", comment: "Would buy again. Highly satisfied!" },
  { title: "Could be better", comment: "Product works but has some issues." }
];

const generateDummyReviews = () => {
  const reviews = [];
  const ratings = [1, 2, 3, 4, 5];

  for (let i = 0; i < 20; i++) {
    const rating = ratings[Math.floor(Math.random() * ratings.length)];
    const review = reviewComments[Math.floor(Math.random() * reviewComments.length)];

    reviews.push({
      rating,
      title: review.title,
      comment: review.comment,
      isVerifiedPurchase: Math.random() > 0.3, // 70% verified
      status: "approved"
    });
  }

  return reviews;
};

const createDummyUsers = async () => {
  try {
    console.log("\n👥 Creating dummy users...");
    
    const existingUsers = await UserModel.countDocuments();
    if (existingUsers > 0) {
      console.log(`⏭️  ${existingUsers} users already exist, skipping user creation`);
      return;
    }

    const dummyUsers = [
      { email: "user1@test.com", firstName: "John", lastName: "Doe" },
      { email: "user2@test.com", firstName: "Jane", lastName: "Smith" },
      { email: "user3@test.com", firstName: "Mike", lastName: "Johnson" },
      { email: "user4@test.com", firstName: "Sarah", lastName: "Williams" },
      { email: "user5@test.com", firstName: "Tom", lastName: "Brown" }
    ];

    await UserModel.insertMany(dummyUsers);
    console.log(`✅ Created ${dummyUsers.length} dummy users`);
  } catch (error) {
    console.error("❌ Error creating users:", error.message);
  }
};

const seedReviews = async () => {
  try {
    console.log("\n📝 Starting Review Seeding...\n");

    // Get all users
    const users = await UserModel.find().limit(5);
    if (users.length === 0) {
      console.log("⚠️  No users found. Creating dummy users first...");
      await createDummyUsers();
    }

    // Get all products
    const products = await ProductModel.find();
    console.log(`📦 Found ${products.length} products\n`);

    if (products.length === 0) {
      console.log("❌ No products found in database");
      return;
    }

    let totalReviewsCreated = 0;
    let totalProductsUpdated = 0;
    let errors = 0;

    // Create reviews for each product
    for (const product of products) {
      try {
        const dummyReviews = generateDummyReviews();
        const reviewDocs = [];

        // Get random users for reviews
        const usersList = await UserModel.find();

        for (const reviewData of dummyReviews) {
          const randomUser = usersList[Math.floor(Math.random() * usersList.length)];

          const review = new ReviewModel({
            product: product._id,
            user: randomUser._id,
            rating: reviewData.rating,
            title: reviewData.title,
            comment: reviewData.comment,
            isVerifiedPurchase: reviewData.isVerifiedPurchase,
            status: "approved"
          });

          reviewDocs.push(review);
        }

        // Bulk insert reviews
        if (reviewDocs.length > 0) {
          await ReviewModel.insertMany(reviewDocs);
          totalReviewsCreated += reviewDocs.length;

          // Calculate new ratings
          const allReviews = await ReviewModel.find({ product: product._id, status: "approved" });
          
          let totalRating = 0;
          const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

          allReviews.forEach(review => {
            totalRating += review.rating;
            distribution[review.rating] += 1;
          });

          const average = allReviews.length > 0 ? totalRating / allReviews.length : 0;

          // Update product with new ratings
          await ProductModel.findByIdAndUpdate(product._id, {
            $set: {
              "ratings.average": average,
              "ratings.count": allReviews.length,
              "ratings.totalRatings": totalRating,
              "ratings.distribution": distribution
            }
          });

          totalProductsUpdated++;
          console.log(
            `✅ ${product.name}: ${allReviews.length} reviews | Avg Rating: ${average.toFixed(1)} ⭐`
          );
        }
      } catch (error) {
        console.error(`❌ Error seeding reviews for ${product.name}: ${error.message}`);
        errors++;
      }
    }

    console.log("\n✨ Seeding Complete!\n");
    console.log(`📊 Summary:`);
    console.log(`   ✅ Reviews Created: ${totalReviewsCreated}`);
    console.log(`   ✅ Products Updated: ${totalProductsUpdated}`);
    console.log(`   ❌ Errors: ${errors}\n`);
  } catch (error) {
    console.error("❌ Seeding Error:", error.message);
    process.exit(1);
  }
};

const clearReviews = async () => {
  try {
    console.log("\n🗑️  Clearing all reviews...\n");

    // Delete all reviews
    const reviewResult = await ReviewModel.deleteMany({});

    // Reset product ratings
    const productResult = await ProductModel.updateMany(
      {},
      {
        $set: {
          "ratings.average": 0,
          "ratings.count": 0,
          "ratings.totalRatings": 0,
          "ratings.distribution": {
            5: 0,
            4: 0,
            3: 0,
            2: 0,
            1: 0
          }
        }
      }
    );

    console.log(`✅ Deleted ${reviewResult.deletedCount} reviews`);
    console.log(`✅ Reset ratings for ${productResult.modifiedCount} products\n`);
  } catch (error) {
    console.error("❌ Clear Error:", error.message);
    process.exit(1);
  }
};

const main = async () => {
  const command = process.argv[2];

  await connectDB();

  if (command === "clear") {
    await clearReviews();
  } else if (command === "run" || !command) {
    await seedReviews();
  } else {
    console.log("Usage:");
    console.log("  npm run seed:reviews              (Seed dummy reviews)");
    console.log("  npm run seed:reviews clear        (Clear all reviews)");
  }

  await mongoose.connection.close();
  console.log("🔌 Database connection closed\n");
};

main().catch(error => {
  console.error("Fatal Error:", error);
  process.exit(1);
});
