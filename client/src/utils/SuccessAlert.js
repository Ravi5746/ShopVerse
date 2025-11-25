import swal from 'sweetalert2'
const successAlert=(title)=>{
    const alert=swal.fire({
        icon:"success",
        title:title,
    })
    return alert
}
export default successAlert