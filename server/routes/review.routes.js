import express from "express";
import {
  createReviewController,
  getProductReviewsController,
  markHelpfulController,
  sellerResponseController,
  getRatingStatsController,
  deleteReviewController
} from "../controllers/review.controller.js";
import auth from "../middleware/auth.js";

const router = express.Router();

/**
 * POST /api/review/create
 * Create a new review (auth required)
 */
router.post("/create", auth, createReviewController);

/**
 * GET /api/review/product/:productId
 * Get all approved reviews for a product
 */
router.get("/product/:productId", getProductReviewsController);

/**
 * POST /api/review/helpful/:reviewId
 * Mark review as helpful/unhelpful (auth required to prevent dupes)
 */
router.post("/helpful/:reviewId", auth, markHelpfulController);

/**
 * POST /api/review/seller-response/:reviewId
 * Seller responds to a review (auth required)
 */
router.post("/seller-response/:reviewId", auth, sellerResponseController);

/**
 * GET /api/review/stats/:productId
 * Get rating statistics for a product
 */
router.get("/stats/:productId", getRatingStatsController);

/**
 * DELETE /api/review/:reviewId
 * Delete a review (admin only)
 */
router.delete("/:reviewId", auth, deleteReviewController);

export default router;
