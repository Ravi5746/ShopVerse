import React, { useState, useEffect, useRef } from 'react'
import { IoSearchOutline, IoClose, IoFilter } from "react-icons/io5"
import { FaSort } from "react-icons/fa"
import Axios from '../utils/Custom_Axios'
import SummaryAPI from '../comman/summaryAPI'
import { useDebounce } from '../hooks/useDebounce'

const AdvancedSearch = ({ onResults, onLoading }) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    category: '',
    priceRange: { min: '', max: '' },
    sortBy: 'relevance',
    inStock: true
  })
  
  const searchRef = useRef()
  const debouncedQuery = useDebounce(searchQuery, 300)

  // Get search suggestions
  useEffect(() => {
    if (debouncedQuery.length >= 2) {
      fetchSuggestions(debouncedQuery)
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }
  }, [debouncedQuery])

  // Perform search when query or filters change
  useEffect(() => {
    if (debouncedQuery || Object.values(filters).some(v => v !== '' && v !== 'relevance' && v !== true)) {
      performSearch()
    }
  }, [debouncedQuery, filters])

  const fetchSuggestions = async (query) => {
    try {
      const response = await Axios({
        ...SummaryAPI.searchSuggestions,
        data: { query }
      })

      if (response.data.success) {
        setSuggestions(response.data.data)
        setShowSuggestions(true)
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error)
    }
  }

  const performSearch = async (page = 1) => {
    try {
      onLoading(true)
      
      const searchData = {
        search: searchQuery,
        page,
        limit: 20,
        ...filters,
        priceRange: filters.priceRange.min || filters.priceRange.max ? filters.priceRange : null
      }

      const response = await Axios({
        ...SummaryAPI.advancedSearch,
        data: searchData
      })

      if (response.data.success) {
        onResults(response.data)
      }
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      onLoading(false)
    }
  }

  const handleSuggestionClick = (suggestion) => {
    if (suggestion.name) {
      setSearchQuery(suggestion.name)
    } else if (suggestion.categoryName) {
      setFilters(prev => ({ ...prev, category: suggestion._id }))
    }
    setShowSuggestions(false)
  }

  const clearSearch = () => {
    setSearchQuery('')
    setSuggestions([])
    setShowSuggestions(false)
    setFilters({
      category: '',
      priceRange: { min: '', max: '' },
      sortBy: 'relevance',
      inStock: true
    })
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  return (
    <div className="relative w-full max-w-4xl mx-auto">
      {/* Main Search Bar */}
      <div className="relative">
        <div className="flex items-center bg-white border-2 border-gray-200 rounded-lg shadow-sm focus-within:border-blue-500 focus-within:shadow-md transition-all">
          <IoSearchOutline className="ml-4 text-gray-400" size={20} />
          
          <input
            ref={searchRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products, categories, brands..."
            className="flex-1 px-4 py-3 outline-none text-gray-700"
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          />
          
          {searchQuery && (
            <button
              onClick={clearSearch}
              className="mr-2 p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <IoClose size={20} className="text-gray-400" />
            </button>
          )}
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`mr-4 p-2 rounded-lg transition-colors ${
              showFilters ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100 text-gray-400'
            }`}
          >
            <IoFilter size={20} />
          </button>
        </div>

        {/* Search Suggestions */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 mt-1">
            {/* Product Suggestions */}
            {suggestions.products?.length > 0 && (
              <div className="p-2">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Products
                </div>
                {suggestions.products.map((product, index) => (
                  <div
                    key={product._id}
                    onClick={() => handleSuggestionClick(product)}
                    className="flex items-center p-2 hover:bg-gray-50 cursor-pointer rounded"
                  >
                    {product.image && (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-8 h-8 object-cover rounded mr-3"
                      />
                    )}
                    <div className="flex-1">
                      <div className="font-medium text-sm">{product.name}</div>
                      {product.price && (
                        <div className="text-xs text-gray-500">
                          ₹{product.discount ? 
                            (product.price - (product.price * product.discount / 100)).toFixed(2) : 
                            product.price
                          }
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Category Suggestions */}
            {suggestions.categories?.length > 0 && (
              <div className="p-2 border-t border-gray-100">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Categories
                </div>
                {suggestions.categories.map((category, index) => (
                  <div
                    key={category._id}
                    onClick={() => handleSuggestionClick(category)}
                    className="flex items-center justify-between p-2 hover:bg-gray-50 cursor-pointer rounded"
                  >
                    <span className="font-medium text-sm">{category.name}</span>
                    <span className="text-xs text-gray-500">
                      {category.productCount} products
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sort By
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="relevance">Relevance</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="newest">Newest First</option>
                <option value="name">Name A-Z</option>
                <option value="discount">Highest Discount</option>
              </select>
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price Range
              </label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.priceRange.min}
                  onChange={(e) => handleFilterChange('priceRange', {
                    ...filters.priceRange,
                    min: e.target.value
                  })}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.priceRange.max}
                  onChange={(e) => handleFilterChange('priceRange', {
                    ...filters.priceRange,
                    max: e.target.value
                  })}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Stock Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Availability
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={filters.inStock}
                  onChange={(e) => handleFilterChange('inStock', e.target.checked)}
                  className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-sm text-gray-700">In Stock Only</span>
              </label>
            </div>

            {/* Clear Filters */}
            <div className="flex items-end">
              <button
                onClick={() => setFilters({
                  category: '',
                  priceRange: { min: '', max: '' },
                  sortBy: 'relevance',
                  inStock: true
                })}
                className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdvancedSearch