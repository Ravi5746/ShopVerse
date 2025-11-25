import axios from "axios";
import SummaryAPI, { baseURL } from "../comman/summaryAPI";
const Axios=axios.create({
    baseURL:baseURL,
    withCredentials:true
})
//sending access token in heading
Axios.interceptors.request.use(
    async(config)=>{
        const accessToken=localStorage.getItem('accessToken')

        if(accessToken){
            config.headers.Authorization=`bearer ${accessToken}`
        }
        return config
    },
    (error)=>{
        return Promise.reject(error)
    }
)

//extend the lifespan of accesstoken with the
//help of refresh token
Axios.interceptors.response.use(
    (response)=>{
        return response
    },
    async(error)=>{
        let originRequest=error.config
        if(error.response.status===401 && !originRequest.retry){
            originRequest.retry=true
            const refreshToken=localStorage.getItem("refreshToken")
            if(refreshToken){
                 const newAccessToken= await refreshAccessToken(refreshToken)

                 if(newAccessToken){
                    originRequest.headers.Authorization=`bearer ${newAccessToken}`
                    return Axios[originRequest]

                 }

            }
        }
        return  Promise.reject(error)
    }
)
const refreshAccessToken=async(refreshToken)=>{
    try{
        const response=await Axios({
            ...SummaryAPI.refresh_token,
            headers:{
                Authorization:`Bearer ${refreshToken}`
            }
            
        })
        const accessToken= response.data.data.accessToken
        localStorage.setItem("accessToken",accessToken)
        console.log(response)
    }
    catch(error){
        console.log(error)
    }

}
export default Axios