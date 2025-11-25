import Axios from './Custom_Axios'
import SummaryAPI from '../comman/summaryAPI'
const UploadImage=async(image)=>{
   try {
    const formData= new FormData()
    formData.append('image',image)

    const response=await Axios({
        ...SummaryAPI.uploadImage,
        data:formData
    })
    return response
   } catch (error) {
     return error
   }
}
export default UploadImage