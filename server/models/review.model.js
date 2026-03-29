import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    // Product being reviewed
    product: {
      type: mongoose.Schema.ObjectId,
      ref: "Product",
      required: [true, "Product ID is required"],
      index: true
    },

    // User who wrote the review
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
      index: true
    },

    // Order reference (ensures verified purchase)
    order: {
      type: mongoose.Schema.ObjectId,
      ref: "order"
    },

    // Rating (1-5 stars)
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      enum: [1, 2, 3, 4, 5],
      index: true
    },

    // Review Title
    title: {
      type: String,
      required: [true, "Review title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
      minlength: [5, "Title must be at least 5 characters"]
    },

    // Review Comment
    comment: {
      type: String,
      trim: true,
      maxlength: [2000, "Comment cannot exceed 2000 characters"],
      minlength: [10, "Comment must be at least 10 characters"]
    },

    // Review Images (optional, for photo reviews)
    images: [
      {
        url: String,
        caption: String
      }
    ],

    // Verified Purchase Badge
    isVerifiedPurchase: {
      type: Boolean,
      default: false,
      index: true
    },

    // Helpful votes
    helpfulCount: {
      type: Number,
      default: 0,
      min: 0
    },
    unhelpfulCount: {
      type: Number,
      default: 0,
      min: 0
    },
    helpfulVotes: [{
      type: mongoose.Schema.ObjectId,
      ref: "User"
    }],
    unhelpfulVotes: [{
      type: mongoose.Schema.ObjectId,
      ref: "User"
    }],

    // Admin approval
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true
    },
    rejectionReason: String,

    // Seller response (for multi-vendor)
    sellerResponse: {
      comment: String,
      respondedAt: Date
    },

    // Flagging (for spam/abuse)
    flags: {
      isSpam: { type: Boolean, default: false },
      isInappropriate: { type: Boolean, default: false },
      reportCount: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
);

// Compound index for fetching approved reviews for a product
ReviewSchema.index({ product: 1, status: 1, createdAt: -1 });

// Prevent duplicate reviews (one per user per product)
ReviewSchema.index({ product: 1, user: 1 }, { unique: true });

// Index for helpful reviews
ReviewSchema.index({ product: 1, rating: -1, helpfulCount: -1 });

// Virtual for rating with decimal (e.g., 4.5 stars)
ReviewSchema.virtual("ratingDisplay").get(function () {
  return this.rating.toFixed(1);
});

// Pre-save middleware to set verified purchase badge
ReviewSchema.pre("save", async function (next) {
  if (this.order) {
    this.isVerifiedPurchase = true;
  }
  next();
});

const ReviewModel = mongoose.model("Review", ReviewSchema);
export default ReviewModel;
