import { Router } from "express";
import { createProductController, DeleteProductController, getProductByCaegory, getProductByCategoryAndSubCategory, getProductController, getProductDetail, SearchProduct, UpdateProductController, getAllProductsController } from "../controllers/product.controller.js";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
const ProductRouter=Router()
ProductRouter.post("/create",auth,createProductController)
ProductRouter.post("/get",getProductController)
ProductRouter.post("/get-all",getAllProductsController)
ProductRouter.post("/getproductByCategory",getProductByCaegory)
ProductRouter.post("/get-product-by-category-and-subcategory",getProductByCategoryAndSubCategory)
ProductRouter.post("/get-product-details",getProductDetail)
// update product
ProductRouter.put('/update-product-details',auth,admin,UpdateProductController)
//delete product
ProductRouter.delete('/delete-product',auth,admin,DeleteProductController)
//search product
ProductRouter.post('/search-product',SearchProduct)

export default ProductRouter