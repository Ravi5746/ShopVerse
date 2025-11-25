import React, { useState } from 'react'
import AdvancedSearch from '../components/AdvancedSearch'
import Loading from '../components/Loading'
import ProductCard from '../components/ProductCard'
import { DisplaypriceinRupees } from '../utils/DisplaypriceInRupees'

const AdvancedSearchPage = () => {
  const [searchResults, setSearchResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)

  const handleSearchResults = (results) => {
    setSearchResults(results)
    setCurrentPage(results.page || 1)
  }

  const handleLoadMore = async () => {
    if (searchResults && currentPage < searchResults.totalPage) {
      setLoading(true)
      // Implement load more functionality
      setCurrentPage(prev => prev + 1)
    }
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Search Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Search Products
        </h1>
        <AdvancedSearch 
          onResults={handleSearchResults}
          onLoading={setLoading}
        />
      </div>

      {/* Search Results */}
      {loading && <Loading />}
      
      {searchResults && !loading && (
        <div>
          {/* Results Summary */}
          <div className="flex flex-wrap items-center justify-between mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <span className="text-lg font-semibold text-gray-900">
                {searchResults.totalCount} results found
              </span>
              {searchResults.searchMeta?.query && (
                <span className="text-gray-600">
                  for "{searchResults.searchMeta.query}"
                </span>
              )}
            </div>
            
            {searchResults.facets && (
              <div className="text-sm text-gray-500">
                Price range: ₹{searchResults.facets.priceRange.min} - ₹{searchResults.facets.priceRange.max}
              </div>
            )}
          </div>

          {/* Facets/Filters Summary */}
          {searchResults.facets && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {/* Price Stats */}
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">Price Range</h3>
                <div className="space-y-1 text-sm text-gray-600">
                  <div>Min: {DisplaypriceinRupees(searchResults.facets.priceRange.min)}</div>
                  <div>Max: {DisplaypriceinRupees(searchResults.facets.priceRange.max)}</div>
                  <div>Avg: {DisplaypriceinRupees(searchResults.facets.priceRange.avg)}</div>
                </div>
              </div>

              {/* Category Facets */}
              {searchResults.facets.categories?.length > 0 && (
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-2">Categories</h3>
                  <div className="space-y-1">
                    {searchResults.facets.categories.slice(0, 5).map((cat, index) => (
                      <div key={cat._id} className="flex justify-between text-sm">
                        <span className="text-gray-600">{cat.name}</span>
                        <span className="text-gray-500">({cat.count})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Stock Status */}
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">Availability</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-green-600">In Stock</span>
                    <span className="text-gray-500">({searchResults.facets.stock.inStock})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-red-600">Out of Stock</span>
                    <span className="text-gray-500">({searchResults.facets.stock.outOfStock})</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Products Grid */}
          {searchResults.data?.length > 0 ? (
            <div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-8">
                {searchResults.data.map((product, index) => (
                  <ProductCard 
                    key={product._id} 
                    data={product}
                    index={index}
                  />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-center space-x-4">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage <= 1}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                
                <span className="text-sm text-gray-700">
                  Page {currentPage} of {searchResults.totalPage}
                </span>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(searchResults.totalPage, prev + 1))}
                  disabled={currentPage >= searchResults.totalPage}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-500 text-lg mb-4">
                No products found matching your search criteria
              </div>
              <div className="text-gray-400 text-sm">
                Try adjusting your filters or search terms
              </div>
            </div>
          )}
        </div>
      )}

      {/* No Search Yet */}
      {!searchResults && !loading && (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">
            Start typing to search for products
          </div>
          <div className="text-gray-400 text-sm">
            Use filters to narrow down your search results
          </div>
        </div>
      )}
    </div>
  )
}

export default AdvancedSearchPage