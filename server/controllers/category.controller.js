import CategoryModel from '../models/category.model.js'
import subCategoryModel from '../models/subCategory.model.js'
import ProductModel from '../models/product.model.js'
export const AddCategoryController = async (req, res) => {
    try {
        const { name, image } = req.body
        if (!name || !image) {
            return res.json({
                error: true,
                success: false,
                message: "enetr required fields"
            })

        }
        const addCategory = CategoryModel({
            name,
            image
        })
        const saveCategory = await addCategory.save()
        if (!saveCategory) {
            return res.status(500).json({
                message: "category not created",
                error: true,
                success: false
            })
        }
        return res.json({
            message: "added category",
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
export const getCategoryController = async (req, res) => {
    try {
        const data = await CategoryModel.find().sort({createdAt:1})
        return res.json({
            data: data,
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
export const updateCategoryController = async (req, res) => {
    try {
        const { categoryId, name, image } = req.body
        // console.log(catogaryId,":id of u[fate category")
        const data = await CategoryModel.updateOne({
            _id: categoryId
        },
        
            {
             name,
             image
            }
        )
        return res.json({
            message:"updated category",
            success:true,
            error:false,
            data:data
        })

    } catch (error) {
        res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}
export const deleteCategoryController=async(req,res)=>{
    try {
        const {categoryId}=req.body
        const checkSubCategory=await subCategoryModel.find({
            category:{
                "$in":[categoryId]
            }
        }).countDocuments()
        const checkProduct=await ProductModel.find({
            category:{
                "$in":[categoryId]
            }
        }).countDocuments()
        if(checkSubCategory>0 || checkProduct>0){
            return res.status(400).json({
                message:"category is already use can not be delated",
                error:true,
                success:false

            })
        }
        const deleteCategory= await CategoryModel.deleteOne({_id:categoryId})
        return res.json({
            message:"delete category successfully",
            data:deleteCategory,
            error:false,
            success:true
        })



    } 
    catch (error) {
        return res.status(500).json({
            message:error.message ||error,
            success:false,
            error:true
        })
    }
}