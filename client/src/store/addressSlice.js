import {createSlice} from '@reduxjs/toolkit'

const initialState={
    adressList:[]

}
const addressSlice=createSlice({
    name:'address',
    initialState,
    reducers:{
        hanldeAddAddress:(state,action)=>{
            state.adressList=[...action.payload]
            console.log("addressList,",state.adressList)
        }
    }
})
export const {hanldeAddAddress}=addressSlice.actions
export default addressSlice.reducer