import mongoose from "mongoose";

const ProductScheama = new mongoose.Schema({
    name: {
        type: String
    },
    image: {
        type: Array,
        default: []
    },
    category: [{
        type: mongoose.Schema.ObjectId,
        ref: 'category'
    }],
    subCategory: [
        {
            type: mongoose.Schema.ObjectId,
            ref: 'subCategory'
        }
    ],
    unit: {
        type: String,
        default: ""
    },
    stock: {
        type: Number,
        default: 0
    },
    price: {
        type: Number,
        default: null
    },
    discount: {
        type: Number,
        default: null
    },
    description: {
        type: String,
        default: ""
    },
    more_details: {
        type: Object,
        default: {}
    },
    publish: {
        type: Boolean,
        default: true
    },

    // Rating & Reviews (denormalized for fast access)
    ratings: {
        // Average rating (0-5)
        average: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
            set: val => Math.round(val * 10) / 10  // Round to 1 decimal place
        },
        // Total number of reviews
        count: {
            type: Number,
            default: 0,
            min: 0
        },
        // Total sum of all ratings (used to calculate average)
        totalRatings: {
            type: Number,
            default: 0,
            min: 0
        },
        // Distribution of ratings (1-5 stars count)
        distribution: {
            5: { type: Number, default: 0 },
            4: { type: Number, default: 0 },
            3: { type: Number, default: 0 },
            2: { type: Number, default: 0 },
            1: { type: Number, default: 0 }
        }
    }

}, { timestamps: true })

//create text index
ProductScheama.index(
    { name: "text", description: "text" },
    //   { weights: { name: 10, description: 5 } }  
);

// Index for rating queries (e.g., sort by highest rated)
ProductScheama.index({ 'ratings.average': -1 });

// Index for rating count (e.g., most reviewed products)
ProductScheama.index({ 'ratings.count': -1 });

// Compound index for filtering by rating and category
ProductScheama.index({ 'ratings.average': -1, category: 1 });

const ProductModel = mongoose.model('Product', ProductScheama)
export default ProductModel