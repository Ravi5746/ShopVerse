import algoliasearch from 'algoliasearch'

const client = algoliasearch(
    process.env.ALGOLIA_APP_ID,
    process.env.ALGOLIA_ADMIN_API_KEY
)

const index = client.initIndex('products')

// Configure index settings
const configureIndex = async () => {
    try {
        await index.setSettings({
            searchableAttributes: [
                'name',
                'description',
                'category.name',
                'subCategory.name',
                'more_details'
            ],
            attributesForFaceting: [
                'category.name',
                'subCategory.name',
                'price',
                'discount',
                'stock'
            ],
            customRanking: [
                'desc(stock)',
                'desc(createdAt)'
            ],
            ranking: [
                'typo',
                'geo',
                'words',
                'filters',
                'proximity',
                'attribute',
                'exact',
                'custom'
            ]
        })
        console.log('Algolia index configured successfully')
    } catch (error) {
        console.error('Error configuring Algolia index:', error)
    }
}

// Add/Update product in Algolia
const addProductToAlgolia = async (product) => {
    try {
        const algoliaProduct = {
            objectID: product._id.toString(),
            name: product.name,
            description: product.description,
            category: product.category,
            subCategory: product.subCategory,
            price: product.price,
            discount: product.discount,
            finalPrice: product.discount ? 
                product.price - (product.price * product.discount / 100) : 
                product.price,
            stock: product.stock,
            unit: product.unit,
            image: product.image[0] || '',
            more_details: product.more_details,
            createdAt: product.createdAt,
            updatedAt: product.updatedAt
        }

        await index.saveObject(algoliaProduct)
        console.log(`Product ${product._id} indexed in Algolia`)
    } catch (error) {
        console.error('Error adding product to Algolia:', error)
    }
}

// Search products in Algolia
const searchAlgolia = async (query, options = {}) => {
    try {
        const {
            page = 0,
            hitsPerPage = 10,
            filters = '',
            facetFilters = [],
            numericFilters = []
        } = options

        const searchParams = {
            query,
            page,
            hitsPerPage,
            filters,
            facetFilters,
            numericFilters,
            getRankingInfo: true,
            analytics: true,
            enableABTest: false
        }

        const results = await index.search(query, searchParams)
        
        return {
            hits: results.hits,
            nbHits: results.nbHits,
            page: results.page,
            nbPages: results.nbPages,
            hitsPerPage: results.hitsPerPage,
            facets: results.facets,
            processingTimeMS: results.processingTimeMS,
            query: results.query
        }
    } catch (error) {
        console.error('Algolia search error:', error)
        throw error
    }
}

// Get search suggestions
const getAlgoliaSuggestions = async (query) => {
    try {
        const results = await index.search(query, {
            hitsPerPage: 5,
            attributesToRetrieve: ['name'],
            attributesToHighlight: ['name']
        })

        return results.hits.map(hit => ({
            name: hit.name,
            objectID: hit.objectID,
            _highlightResult: hit._highlightResult
        }))
    } catch (error) {
        console.error('Algolia suggestions error:', error)
        return []
    }
}

// Bulk index products
const bulkIndexAlgolia = async (products) => {
    try {
        const algoliaProducts = products.map(product => ({
            objectID: product._id.toString(),
            name: product.name,
            description: product.description,
            category: product.category,
            subCategory: product.subCategory,
            price: product.price,
            discount: product.discount,
            finalPrice: product.discount ? 
                product.price - (product.price * product.discount / 100) : 
                product.price,
            stock: product.stock,
            unit: product.unit,
            image: product.image[0] || '',
            more_details: product.more_details,
            createdAt: product.createdAt,
            updatedAt: product.updatedAt
        }))

        await index.saveObjects(algoliaProducts)
        console.log(`Bulk indexed ${products.length} products to Algolia`)
    } catch (error) {
        console.error('Bulk index Algolia error:', error)
        throw error
    }
}

// Delete product from Algolia
const deleteProductFromAlgolia = async (productId) => {
    try {
        await index.deleteObject(productId.toString())
        console.log(`Product ${productId} deleted from Algolia`)
    } catch (error) {
        console.error('Error deleting product from Algolia:', error)
    }
}

export {
    client,
    index,
    configureIndex,
    addProductToAlgolia,
    searchAlgolia,
    getAlgoliaSuggestions,
    bulkIndexAlgolia,
    deleteProductFromAlgolia
}