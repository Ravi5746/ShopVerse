import { Router } from "express";
import auth from "../middleware/auth.js";
import { addSubCategoryController, deletSubCategoryController, getSubCategoryController, updateSubCateoryController } from "../controllers/subCategory.controller.js";

const SubCategoryRouter=Router()

SubCategoryRouter.post("/add-subcategory",auth,addSubCategoryController)
SubCategoryRouter.post("/get",getSubCategoryController)
SubCategoryRouter.put("/update",auth,updateSubCateoryController)
SubCategoryRouter.delete("/delete",auth,deletSubCategoryController)

export default SubCategoryRouter