import { createSlice } from "@reduxjs/toolkit";

const initialState={
    cart:[]
}
const cartSlice=createSlice({
    name:'cartItem',
    initialState:initialState,
    reducers:{
        handleAddItems:(state,action)=>{
            state.cart=[...action.payload]
        },
    

    }
})
export const {handleAddItems}=cartSlice.actions
export default cartSlice.reducer