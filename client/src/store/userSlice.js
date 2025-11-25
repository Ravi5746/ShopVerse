import { createSlice } from "@reduxjs/toolkit";
const initialvalue={
    _id:"",
    name:"",
    email:"",
    avatar:"",
    mobile:"",
    varify_email:"",
    last_login_date:"",
    status:"",
    address_detail:[],
    shopping_cart:[],
    order_history:[],
    role:""
}
export const userSlice= createSlice({
    name:"user",
    initialState:initialvalue,
    reducers:{
        setUserDetail:(state,action)=>{
            state._id=action.payload?._id
            state.name=action.payload?.name
            state.email=action.payload?.email   
            state.avatar=action.payload?.avatar
            state.mobile=action.payload?.mobile
            state.varify_email=action.payload?.varify_email
            state.last_login_date=action.payload?.last_login_date
            state.status=action.payload?.status
            state.address_detail=action.payload?.address_detail
            state.shopping_cart=action.payload?.shopping_cart
            state.order_history=action.payload?.order_history
            state.role=action.payload?.role
        
        },
        updateAvatar:(state,action)=>{
            state.avatar=action.payload.avatar

        },
        logout:(state,action)=>{
            state._id=""
            state.name=""
            state.email=""  
            state.avatar=""
            state.mobile=""
            state.varify_email=""
            state.last_login_date=""
            state.status=""
            state.address_detail=[]
            state.shopping_cart=[]
            state.order_history=[]
            state.role=""
        
        }
    }

})
export const {setUserDetail,updateAvatar,logout}= userSlice.actions
export default userSlice.reducer