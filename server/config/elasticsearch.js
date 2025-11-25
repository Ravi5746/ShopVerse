import { Client } from '@elastic/elasticsearch'

const client = new Client({
    node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
    auth: {
        username: process.env.ELASTICSEARCH_USERNAME,
        password: process.env.ELASTICSEARCH_PASSWORD
    }
})

// Test connection
const testConnection = async () => {
    try {
        const health = await client.cluster.health()
        console.log('Elasticsearch connected:', health.status)
    } catch (error) {
        console.error('Elasticsearch connection failed:', error)
    }
}

// Create product index with mapping
const createProductIndex = async () => {
    try {
        const indexExists = await client.indices.exists({ index: 'products' })
        
        if (!indexExists) {
            await client.indices.create({
                index: 'products',
                body: {
                    mappings: {
                        properties: {
                            name: {
                                type: 'text',
                                analyzer: 'standard',
                                fields: {
                                    keyword: { type: 'keyword' },
                                    suggest: { type: 'completion' }
                                }
                            },
                            description: {
                                type: 'text',
                                analyzer: 'standard'
                            },
                            category: {
                                type: 'nested',
                                properties: {
                                    name: { type: 'text' },
                                    _id: { type: 'keyword' }
                                }
                            },
                            subCategory: {
                                type: 'nested',
                                properties: {
                                    name: { type: 'text' },
                                    _id: { type: 'keyword' }
                                }
                            },
                            price: { type: 'float' },
                            discount: { type: 'float' },
                            stock: { type: 'integer' },
                            unit: { type: 'keyword' },
                            more_details: { type: 'object' },
                            createdAt: { type: 'date' },
                            updatedAt: { type: 'date' }
                        }
                    },
                    settings: {
                        analysis: {
                            analyzer: {
                                product_analyzer: {
                                    type: 'custom',
                                    tokenizer: 'standard',
                                    filter: ['lowercase', 'stop', 'snowball']
                                }
                            }
                        }
                    }
                }
            })
            console.log('Product index created successfully')
        }
    } catch (error) {
        console.error('Error creating product index:', error)
    }
}

// Index a product
const indexProduct = async (product) => {
    try {
        await client.index({
            index: 'products',
            id: product._id.toString(),
            body: {
                name: product.name,
                description: product.description,
                category: product.category,
                subCategory: product.subCategory,
                price: product.price,
                discount: product.discount,
                stock: product.stock,
                unit: product.unit,
                more_details: product.more_details,
                createdAt: product.createdAt,
                updatedAt: product.updatedAt
            }
        })
    } catch (error) {
        console.error('Error indexing product:', error)
    }
}

// Search products with advanced features
const searchProducts = async (query, options = {}) => {
    const {
        page = 1,
        limit = 10,
        category = null,
        priceRange = null,
        sortBy = 'relevance',
        filters = {}
    } = options

    const from = (page - 1) * limit

    const searchBody = {
        query: {
            bool: {
                must: [],
                filter: []
            }
        },
        from,
        size: limit,
        highlight: {
            fields: {
                name: {},
                description: {}
            }
        },
        aggs: {
            categories: {
                nested: { path: 'category' },
                aggs: {
                    category_names: {
                        terms: { field: 'category.name.keyword' }
                    }
                }
            },
            price_ranges: {
                range: {
                    field: 'price',
                    ranges: [
                        { to: 100 },
                        { from: 100, to: 500 },
                        { from: 500, to: 1000 },
                        { from: 1000 }
                    ]
                }
            }
        }
    }

    // Main search query
    if (query) {
        searchBody.query.bool.must.push({
            multi_match: {
                query,
                fields: ['name^3', 'description^2', 'category.name', 'subCategory.name'],
                type: 'best_fields',
                fuzziness: 'AUTO'
            }
        })
    } else {
        searchBody.query.bool.must.push({ match_all: {} })
    }

    // Category filter
    if (category) {
        searchBody.query.bool.filter.push({
            nested: {
                path: 'category',
                query: {
                    term: { 'category._id': category }
                }
            }
        })
    }

    // Price range filter
    if (priceRange) {
        searchBody.query.bool.filter.push({
            range: {
                price: {
                    gte: priceRange.min,
                    lte: priceRange.max
                }
            }
        })
    }

    // Stock filter
    searchBody.query.bool.filter.push({
        range: { stock: { gt: 0 } }
    })

    // Sorting
    switch (sortBy) {
        case 'price_low':
            searchBody.sort = [{ price: 'asc' }]
            break
        case 'price_high':
            searchBody.sort = [{ price: 'desc' }]
            break
        case 'newest':
            searchBody.sort = [{ createdAt: 'desc' }]
            break
        case 'relevance':
        default:
            searchBody.sort = ['_score']
    }

    try {
        const response = await client.search({
            index: 'products',
            body: searchBody
        })

        return {
            products: response.body.hits.hits.map(hit => ({
                ...hit._source,
                _id: hit._id,
                _score: hit._score,
                highlight: hit.highlight
            })),
            total: response.body.hits.total.value,
            aggregations: response.body.aggregations,
            took: response.body.took
        }
    } catch (error) {
        console.error('Search error:', error)
        throw error
    }
}

// Auto-suggest functionality
const getAutoSuggestions = async (query) => {
    try {
        const response = await client.search({
            index: 'products',
            body: {
                suggest: {
                    product_suggest: {
                        prefix: query,
                        completion: {
                            field: 'name.suggest',
                            size: 10
                        }
                    }
                }
            }
        })

        return response.body.suggest.product_suggest[0].options.map(option => ({
            text: option.text,
            score: option._score
        }))
    } catch (error) {
        console.error('Auto-suggest error:', error)
        return []
    }
}

// Bulk index products
const bulkIndexProducts = async (products) => {
    const body = products.flatMap(product => [
        { index: { _index: 'products', _id: product._id.toString() } },
        {
            name: product.name,
            description: product.description,
            category: product.category,
            subCategory: product.subCategory,
            price: product.price,
            discount: product.discount,
            stock: product.stock,
            unit: product.unit,
            more_details: product.more_details,
            createdAt: product.createdAt,
            updatedAt: product.updatedAt
        }
    ])

    try {
        const response = await client.bulk({ body })
        console.log(`Bulk indexed ${products.length} products`)
        return response
    } catch (error) {
        console.error('Bulk index error:', error)
        throw error
    }
}

export {
    client,
    testConnection,
    createProductIndex,
    indexProduct,
    searchProducts,
    getAutoSuggestions,
    bulkIndexProducts
}