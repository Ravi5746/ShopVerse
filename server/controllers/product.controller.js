import { json } from 'express'
import ProductModel from '../models/product.model.js'
export const createProductController = async (req, res) => {
  try {
    const {
      name,
      image,
      category,
      subCategory,
      unit,
      stock,
      price,
      discount,
      description,
      more_details } = req.body

    if (!name || !image[0] || !category[0] ||
      !subCategory[0] ||
      !unit ||
      !stock ||
      !price ||
      !discount ||
      !description
    ) {
      return res.status(400).json({
        message: "plaese enter all fields",
        error: true,
        success: false
      })
    }
    const payload = {
      name,
      image,
      category,
      subCategory,
      unit,
      stock,
      price,
      discount,
      description,
      more_details
    }

    const addProduct = new ProductModel(payload)
    const save = await addProduct.save()
    return res.json({
      message: 'product addedd Successfully',
      data: save,
      error: false,
      success: true

    })




  } catch (error) {
     return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false
    })

  }
}

export const getProductController = async (req, res) => {

  try {
    let {page,limit,search}=req.body
      page= parseInt(page) || 1;
    
      limit=parseInt(limit) || 10;
    
    const skip=(page-1)*limit
    const query =search ? {
      $text:{
        $search: search
      }
    }:{}
    const [data,totalCount]=await Promise.all([
      ProductModel.find(query).sort({createdAt:-1}).skip(skip).limit(limit).populate('category').populate('subCategory'),
      ProductModel.countDocuments(query)
    ])
    console.log({ data, totalCount });

   return  res.json({
      message:"product data",
    data, 
      totalCount,
      totalNoPage:Math.ceil(totalCount / limit),
      error: false,
      success: true
    })

  } catch (error) {
   return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false
    })
  }
}
export const getProductByCaegory=async(req,res)=>{
  try {
    const {id}=req.body
    if(!id){
      return res.status(400).json({
        message:"provide cat id",
        error:true,
        success:false
      })
    }
    const product =await ProductModel.find({
      category:{$in : id}
    }).limit(15)
    return res.json({
      message:"category rdProduct List",
      data:product,
      error:false,
      success:true
    })
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false
    })
    
  }
}
export const getProductByCategoryAndSubCategory=async(req,res)=>{
  try {
    const {categoryId,subCategoryId,page,limit}=req.body



    if(!categoryId || !subCategoryId){
      return res.status(400).json({
        message:"provide catId and SubCatId",
        error:true,
        success:false

      })
    
    }
      if(!page){
        page=1;
      }
      if(!limit){
        limit=10
      }
      const query={
        category:{$in:categoryId},
        subCategory:{$in:subCategoryId}
      }
      const skip=(page-1)*limit
      const [data,dataCount]= await Promise.all([
        ProductModel.find(query).sort({createdAt:-1}).skip(skip).limit(limit),
        ProductModel.countDocuments(query)
      ])
      return res.json({
        message:"product list",
        data:data,
        totalCount:dataCount,
        page:page,
        limit:limit,
        success:true,
        error:false
      })
    
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false
    })
  }
}
export const getProductDetail=async(req,res)=>{
  try {
    const {productId}=req.body
    if(!productId){
     return res.status(400).json({
        message:"provide product id",
        error:true,
        success:false
      })
    }
    const product= await ProductModel.findOne({_id:productId})

    return res.json({
      message:"product details",
      data:product,
      error:false,
      success:true

    })
    
  } catch (error) {
     return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false
    })
  }
}
export const UpdateProductController = async (req, res)=>{
    console.log("req body",req.body )

  try {
    const {
      name,
      image,
      category,
      subCategory,
      unit,
      stock,
      price,
      discount,
      description,
      more_details,
      _id } = req.body
    if (!name || !image[0] || !category[0] ||
      !subCategory[0] ||
      !unit ||
      !stock ||
      !price  ||
      !description
    ) {
      return res.status(400).json({
        message: "plaese enter all fields",
        error: true,
        success: false
      })
    }

    const data = await ProductModel.updateOne({ _id }, {
      name,
      image,
      category,
      subCategory,
      unit,
      stock,
      price,
      discount,
      description,
      more_details
    })
    // or we can do this 
    //  const data = await ProductModel.updateOne({ _id }, {
    //   ...req,body
    // })

    return res.json({
      message:"Product Updated Successfully",
      error:false,
      success:true,
      data:data
    })

  } catch (error) {
 return   res.status(500).json({
      message: error.message || error,
      error: true,
      success: false
    })

  }
}

export const DeleteProductController= async(req,res)=>{
  try {
    const {_id}=req.body
    const deleteProduct= await ProductModel.findByIdAndDelete(_id)
    return res.json({
      message:"Product Deleted Successfully",
      error:false,
      success:true
    })
  } catch (error) {
     return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false
    })
  }

}
//Enhanced search product with advanced MongoDB features
export const SearchProduct = async(req, res) => {
  try {
    let {
      search, 
      page = 1, 
      limit = 10, 
      category = null, 
      priceRange = null, 
      sortBy = 'relevance',
      inStock = true
    } = req.body

    page = parseInt(page)
    limit = parseInt(limit)
    const skip = (page - 1) * limit

    // Build aggregation pipeline
    const pipeline = []

    // Match stage - initial filtering
    const matchStage = {}
    
    if (search) {
      matchStage.$text = { $search: search }
    }
    
    if (category) {
      matchStage.category = { $in: Array.isArray(category) ? category : [category] }
    }
    
    if (priceRange) {
      matchStage.price = {
        $gte: priceRange.min || 0,
        $lte: priceRange.max || Number.MAX_SAFE_INTEGER
      }
    }
    
    if (inStock) {
      matchStage.stock = { $gt: 0 }
    }

    pipeline.push({ $match: matchStage })

    // Add calculated fields
    pipeline.push({
      $addFields: {
        finalPrice: {
          $cond: {
            if: { $gt: ["$discount", 0] },
            then: {
              $subtract: [
                "$price",
                { $multiply: ["$price", { $divide: ["$discount", 100] }] }
              ]
            },
            else: "$price"
          }
        },
        searchScore: search ? { $meta: "textScore" } : 1,
        discountAmount: {
          $cond: {
            if: { $gt: ["$discount", 0] },
            then: { $multiply: ["$price", { $divide: ["$discount", 100] }] },
            else: 0
          }
        }
      }
    })

    // Populate references
    pipeline.push(
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryDetails'
        }
      },
      {
        $lookup: {
          from: 'subcategories',
          localField: 'subCategory',
          foreignField: '_id',
          as: 'subCategoryDetails'
        }
      }
    )

    // Sorting
    let sortStage = {}
    switch (sortBy) {
      case 'price_low':
        sortStage = { finalPrice: 1 }
        break
      case 'price_high':
        sortStage = { finalPrice: -1 }
        break
      case 'discount':
        sortStage = { discount: -1 }
        break
      case 'newest':
        sortStage = { createdAt: -1 }
        break
      case 'name':
        sortStage = { name: 1 }
        break
      case 'relevance':
      default:
        if (search) {
          sortStage = { searchScore: { $meta: "textScore" }, createdAt: -1 }
        } else {
          sortStage = { createdAt: -1 }
        }
    }
    
    pipeline.push({ $sort: sortStage })

    // Facet stage for pagination and aggregations
    pipeline.push({
      $facet: {
        data: [
          { $skip: skip },
          { $limit: limit }
        ],
        totalCount: [
          { $count: "count" }
        ],
        priceStats: [
          {
            $group: {
              _id: null,
              minPrice: { $min: "$finalPrice" },
              maxPrice: { $max: "$finalPrice" },
              avgPrice: { $avg: "$finalPrice" }
            }
          }
        ],
        categoryFacets: [
          { $unwind: "$categoryDetails" },
          {
            $group: {
              _id: "$categoryDetails._id",
              name: { $first: "$categoryDetails.name" },
              count: { $sum: 1 }
            }
          },
          { $sort: { count: -1 } }
        ],
        stockStatus: [
          {
            $group: {
              _id: null,
              inStock: {
                $sum: { $cond: [{ $gt: ["$stock", 0] }, 1, 0] }
              },
              outOfStock: {
                $sum: { $cond: [{ $eq: ["$stock", 0] }, 1, 0] }
              }
            }
          }
        ]
      }
    })

    const [result] = await ProductModel.aggregate(pipeline)
    
    const data = result.data || []
    const totalCount = result.totalCount[0]?.count || 0
    const priceStats = result.priceStats[0] || {}
    const categoryFacets = result.categoryFacets || []
    const stockStatus = result.stockStatus[0] || {}

    return res.json({
      message: "Enhanced search results",
      error: false,
      success: true,
      data: data,
      totalCount: totalCount,
      totalPage: Math.ceil(totalCount / limit),
      page: page,
      limit: limit,
      facets: {
        priceRange: {
          min: priceStats.minPrice || 0,
          max: priceStats.maxPrice || 0,
          avg: priceStats.avgPrice || 0
        },
        categories: categoryFacets,
        stock: stockStatus
      },
      searchMeta: {
        query: search,
        hasResults: totalCount > 0,
        sortBy: sortBy
      }
    })
    
  } catch (error) {
    res.status(500).json({
      message: error.message || error,
      error: true,
      success: false
    })
  }
}

// Auto-complete suggestions using MongoDB
export const getSearchSuggestions = async(req, res) => {
  try {
    const { query } = req.body
    
    if (!query || query.length < 2) {
      return res.json({
        message: "Query too short",
        data: [],
        success: true,
        error: false
      })
    }

    // Get product name suggestions
    const productSuggestions = await ProductModel.aggregate([
      {
        $match: {
          name: { $regex: query, $options: 'i' },
          stock: { $gt: 0 }
        }
      },
      {
        $project: {
          name: 1,
          image: { $arrayElemAt: ["$image", 0] },
          price: 1,
          discount: 1
        }
      },
      { $limit: 5 }
    ])

    // Get category suggestions
    const categorySuggestions = await ProductModel.aggregate([
      { $unwind: "$category" },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      { $unwind: "$categoryInfo" },
      {
        $match: {
          "categoryInfo.name": { $regex: query, $options: 'i' }
        }
      },
      {
        $group: {
          _id: "$categoryInfo._id",
          name: { $first: "$categoryInfo.name" },
          productCount: { $sum: 1 }
        }
      },
      { $limit: 3 }
    ])

    return res.json({
      message: "Search suggestions",
      data: {
        products: productSuggestions,
        categories: categorySuggestions
      },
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

export const getAllProductsController = async (req, res) => {
  try {
    const { includeUnpublished = false } = req.body

    // Query filter
    const query = includeUnpublished ? {} : { publish: true }

    // Fetch all products with populated references
    const products = await ProductModel.find(query)
      .populate('category')
      .populate('subCategory')
      .sort({ createdAt: -1 })

    const totalCount = await ProductModel.countDocuments(query)

    return res.json({
      message: "All products",
      data: products,
      totalCount: totalCount,
      error: false,
      success: true
    })

  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false
    })
  }
}
