import SummaryAPI from '../comman/summaryAPI'
import Axios from './Custom_Axios'
const fetchUserDetails=async()=>{
   try {
    const response=await Axios({
        ...SummaryAPI.user_Details
    })
    // console.log("from fecthuserdetail",response.data)
    return response.data
   } catch (error) {
     console.log(error)
   }
}
export default fetchUserDetails