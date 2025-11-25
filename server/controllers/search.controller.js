import { searchProducts, getAutoSuggestions } from '../config/elasticsearch.js'
import ProductModel from '../models/product.model.js'

// Advanced Elasticsearch search
export const elasticSearchProducts = async (req, res) => {
    try {
        const {
            query = '',
            page = 1,
            limit = 10,
            category = null,
            priceRange = null,
            sortBy = 'relevance',
            filters = {}
        } = req.body

        const searchOptions = {
            page: parseInt(page),
            limit: parseInt(limit),
            category,
            priceRange,
            sortBy,
            filters
        }

        const results = await searchProducts(query, searchOptions)

        return res.json({
            message: 'Search results',
            data: results.products,
            total: results.total,
            aggregations: results.aggregations,
            took: results.took,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(results.total / limit),
            success: true,
            error: false
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

// Auto-suggestions endpoint
export const getSearchSuggestions = async (req, res) => {
    try {
        const { query } = req.body

        if (!query || query.length < 2) {
            return res.json({
                message: 'Query too short',
                data: [],
                success: true,
                error: false
            })
        }

        const suggestions = await getAutoSuggestions(query)

        return res.json({
            message: 'Search suggestions',
            data: suggestions,
            success: true,
            error: false
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

// Hybrid search (MongoDB + Elasticsearch)
export const hybridSearch = async (req, res) => {
    try {
        const { query, page = 1, limit = 10, useElastic = true } = req.body

        let results

        if (useElastic && query) {
            // Use Elasticsearch for complex searches
            results = await searchProducts(query, { page, limit })
            
            return res.json({
                message: 'Elasticsearch results',
                data: results.products,
                total: results.total,
                source: 'elasticsearch',
                success: true,
                error: false
            })
        } else {
            // Fallback to MongoDB text search
            const skip = (page - 1) * limit
            const searchQuery = query ? {
                $text: { $search: query }
            } : {}

            const [data, totalCount] = await Promise.all([
                ProductModel.find(searchQuery)
                    .sort({ createdAt: -1 })
                    .skip(skip)
                    .limit(limit)
                    .populate('category subCategory'),
                ProductModel.countDocuments(searchQuery)
            ])

            return res.json({
                message: 'MongoDB results',
                data,
                total: totalCount,
                source: 'mongodb',
                totalPages: Math.ceil(totalCount / limit),
                success: true,
                error: false
            })
        }

    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

// Search analytics
export const getSearchAnalytics = async (req, res) => {
    try {
        // This would typically come from a search analytics service
        const analytics = {
            topSearches: [
                { query: 'laptop', count: 1250 },
                { query: 'phone', count: 980 },
                { query: 'headphones', count: 750 }
            ],
            noResultsQueries: [
                { query: 'xyz product', count: 45 },
                { query: 'unavailable item', count: 23 }
            ],
            searchTrends: {
                daily: [
                    { date: '2024-01-01', searches: 1500 },
                    { date: '2024-01-02', searches: 1750 }
                ]
            }
        }

        return res.json({
            message: 'Search analytics',
            data: analytics,
            success: true,
            error: false
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}