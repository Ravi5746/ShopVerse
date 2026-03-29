import ReviewModel from "../models/review.model.js";
import ProductModel from "../models/product.model.js";

/**
 * POST /api/review/create
 * Create a new review for a product
 */
export const createReviewController = async (req, res) => {
  try {
    const { productId, rating, title, comment, images, orderId } = req.body;
    const userId = req.userId;

    // Validation
    if (!productId || !rating || !title) {
      return res.status(400).json({
        message: "Product ID, rating, and title are required"
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5"
      });
    }

    // Check if product exists
    const product = await ProductModel.findById(productId);
    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    // Check for duplicate review from same user
    const existingReview = await ReviewModel.findOne({
      product: productId,
      user: userId
    });

    if (existingReview) {
      return res.status(409).json({
        message: "You have already reviewed this product",
        error: true,
        success: false
      });
    }

    // Create review
    const review = new ReviewModel({
      product: productId,
      user: userId,
      order: orderId,
      rating,
      title,
      comment: comment || "",
      images: images || [],
      isVerifiedPurchase: !!orderId,
      status: "pending" // Admin approval required
    });

    const savedReview = await review.save();

    // Update product ratings (denormalized)
    const totalRatings = product.ratings.totalRatings + rating;
    const count = product.ratings.count + 1;
    const average = totalRatings / count;

    // Update distribution
    const distribution = { ...product.ratings.distribution };
    distribution[rating] += 1;

    await ProductModel.findByIdAndUpdate(
      productId,
      {
        $set: {
          "ratings.average": average,
          "ratings.count": count,
          "ratings.totalRatings": totalRatings,
          "ratings.distribution": distribution
        }
      },
      { new: true }
    );

    return res.status(201).json({
      message: "Review created successfully (pending approval)",
      data: savedReview,
      success: true,
      error: false
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Error creating review",
      error: true,
      success: false
    });
  }
};

/**
 * GET /api/review/product/:productId
 * Get all approved reviews for a product
 */
export const getProductReviewsController = async (req, res) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 10, sortBy = "helpful" } = req.query;

    const skip = (page - 1) * limit;

    // Build sort object
    let sortObj = { createdAt: -1 };
    if (sortBy === "helpful") {
      sortObj = { helpfulCount: -1, createdAt: -1 };
    } else if (sortBy === "rating-high") {
      sortObj = { rating: -1, createdAt: -1 };
    } else if (sortBy === "rating-low") {
      sortObj = { rating: 1, createdAt: -1 };
    }

    // Fetch approved reviews
    const reviews = await ReviewModel.find({
      product: productId,
      status: "approved"
    })
      .populate("user", "firstName lastName avatar")
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count
    const totalCount = await ReviewModel.countDocuments({
      product: productId,
      status: "approved"
    });

    return res.status(200).json({
      data: reviews,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalCount / limit)
      },
      success: true,
      error: false
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Error fetching reviews",
      error: true,
      success: false
    });
  }
};

/**
 * POST /api/review/helpful/:reviewId
 * Mark review as helpful
 */
export const markHelpfulController = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { isHelpful } = req.body;
    const userId = req.userId;

    const review = await ReviewModel.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        message: "Review not found",
        error: true,
        success: false
      });
    }

    if (isHelpful !== false) { // defaulting to true if undefined
      if (review.helpfulVotes.includes(userId)) {
        return res.status(400).json({
          message: "You have already marked this review as helpful",
          error: true,
          success: false
        });
      }
      review.helpfulVotes.push(userId);
      review.helpfulCount = (review.helpfulCount || 0) + 1;

      // Remove from unhelpful if previously marked
      if (review.unhelpfulVotes.includes(userId)) {
        review.unhelpfulVotes.pull(userId);
        review.unhelpfulCount = Math.max(0, (review.unhelpfulCount || 0) - 1);
      }
    } else {
      if (review.unhelpfulVotes.includes(userId)) {
        return res.status(400).json({
          message: "You have already marked this review as unhelpful",
          error: true,
          success: false
        });
      }
      review.unhelpfulVotes.push(userId);
      review.unhelpfulCount = (review.unhelpfulCount || 0) + 1;

      // Remove from helpful if previously marked
      if (review.helpfulVotes.includes(userId)) {
        review.helpfulVotes.pull(userId);
        review.helpfulCount = Math.max(0, (review.helpfulCount || 0) - 1);
      }
    }

    await review.save();

    return res.status(200).json({
      message: "Thank you for your feedback",
      data: {
        helpfulCount: review.helpfulCount,
        unhelpfulCount: review.unhelpfulCount
      },
      success: true,
      error: false
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Error updating review",
      error: true,
      success: false
    });
  }
};

/**
 * POST /api/review/seller-response/:reviewId
 * Seller responds to a review
 */
export const sellerResponseController = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { comment } = req.body;

    if (!comment) {
      return res.status(400).json({
        message: "Response comment is required"
      });
    }

    const review = await ReviewModel.findByIdAndUpdate(
      reviewId,
      {
        $set: {
          "sellerResponse.comment": comment,
          "sellerResponse.respondedAt": new Date()
        }
      },
      { new: true }
    );

    return res.status(200).json({
      message: "Response added successfully",
      data: review,
      success: true,
      error: false
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Error adding seller response",
      error: true,
      success: false
    });
  }
};

/**
 * GET /api/review/stats/:productId
 * Get rating statistics for a product
 */
export const getRatingStatsController = async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await ProductModel.findById(productId);
    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    const { average, count, distribution } = product.ratings;

    // Calculate percentage for each rating
    const distributionPercentage = {
      5: count > 0 ? ((distribution[5] / count) * 100).toFixed(1) : 0,
      4: count > 0 ? ((distribution[4] / count) * 100).toFixed(1) : 0,
      3: count > 0 ? ((distribution[3] / count) * 100).toFixed(1) : 0,
      2: count > 0 ? ((distribution[2] / count) * 100).toFixed(1) : 0,
      1: count > 0 ? ((distribution[1] / count) * 100).toFixed(1) : 0
    };

    return res.status(200).json({
      data: {
        average: parseFloat(average.toFixed(1)),
        totalReviews: count,
        distribution,
        distributionPercentage,
        recommendation: average >= 4 ? "Highly Recommended" : average >= 3 ? "Good" : "Average"
      },
      success: true,
      error: false
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Error fetching rating stats",
      error: true,
      success: false
    });
  }
};

/**
 * DELETE /api/review/:reviewId
 * Delete a review (admin only)
 */
export const deleteReviewController = async (req, res) => {
  try {
    const { reviewId } = req.params;

    const review = await ReviewModel.findByIdAndDelete(reviewId);
    if (!review) {
      return res.status(404).json({
        message: "Review not found"
      });
    }

    // Recalculate product ratings
    const remainingReviews = await ReviewModel.find({
      product: review.product,
      status: "approved"
    });

    let newAverage = 0;
    let newTotal = 0;
    const newDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

    remainingReviews.forEach(r => {
      newTotal += r.rating;
      newDistribution[r.rating] += 1;
    });

    if (remainingReviews.length > 0) {
      newAverage = newTotal / remainingReviews.length;
    }

    await ProductModel.findByIdAndUpdate(review.product, {
      $set: {
        "ratings.average": newAverage,
        "ratings.count": remainingReviews.length,
        "ratings.totalRatings": newTotal,
        "ratings.distribution": newDistribution
      }
    });

    return res.status(200).json({
      message: "Review deleted successfully",
      success: true,
      error: false
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Error deleting review",
      error: true,
      success: false
    });
  }
};
