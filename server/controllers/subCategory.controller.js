import subCategoryModel from "../models/subCategory.model.js";

export const addSubCategoryController=async(req,res)=>{
    try {
        const {name,image,category}=req.body
        if(!name || !image || !category[0]){
            return res.status(400).json({
                message:"provide name,image and category",
                success:false,
                error:true
            })

        }
        const payload={
            name,
            image,
            category
        }
        const createSubCategory=new subCategoryModel(payload)
        const save=await createSubCategory.save()
        return res.json({
            message:"Sub Category created",
            data:save,
            success:true,
            error:false
        })
        
    } catch (error) {
        res.status(500).json({
            message:error.message || error,
            error:true,
            success:false
        })
    }
}

export const getSubCategoryController=async(req,res)=>{
    try {
        const data=await subCategoryModel.find().sort({createdAt:-1}).populate('category')
        return res.json({
            message:"sub Category data",
            data:data,
            error:false,
            success:true
        })
    } catch (error) {
        return res.status(500).json({
            message:error.message || error,
            error:true,
            success:false
        })
    }
}

export const updateSubCateoryController =async(req,res)=>{
    try {
        const {_id,name,image,category}=req.body
        const checkSub=await subCategoryModel.findById(_id)
        if(!checkSub){
            return res.status(400).json({
                message:"check your _id",
                error:true,
                success:false
            })

        }
        const updateSubCateory=await subCategoryModel.findByIdAndUpdate(_id,{
            name,
            image,
            category
        })
        return res.json({
            message:"Updated Successfully",
            data:updateSubCateory,
            error:false,
            success:true

        })
    } catch (error) {
        return res.status(500).json({
            message:error.message || error,
            error:true,
            success:false
        })
    }
}

export const deletSubCategoryController=async(req,res)=>{
    try {
        const {_id}=req.body
        const deleteSub=await subCategoryModel.findByIdAndDelete(_id)
        return res.json({
            message:"delete successfully",
            error:false,
            success:true
        })
    } catch (error) {
        return res.status(500).json({
            message:error.message || error,
            error:true,
            success:false
        })
    }
}