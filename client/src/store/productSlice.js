import {createSlice} from '@reduxjs/toolkit'
const initialValue={
    allCategory:[],
    loadingCategory:false,
    allsubCategory:[],
    product:[]
    
}
const ProductSlice= createSlice({
    name:'product',
    initialState:initialValue,
    reducers:{
        setAllCategory:(state,action)=>{
            // console.log("action reux",state.allCategory)
            state.allCategory=[...action.payload]
        },
        setAllSubCategory:(state,action)=>{
            state.allsubCategory=[...action.payload]

        },
        setLoadingCategory:(state,action)=>{
            state.loadingCategory=action.payload

        }
    }
})

export const {setAllCategory,setAllSubCategory,setLoadingCategory}=ProductSlice.actions
export default ProductSlice.reducer