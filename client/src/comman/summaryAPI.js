
export const baseURL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000/"

const SummaryAPI = {
    register: {
        url: 'api/user/register',
        method: 'post'
    },
    login: {
        url: 'api/user/login',
        method: 'post'
    },
    forgot_Password: {
        url: 'api/user/forgot-password',
        method: 'put'
    },
    verify_otp: {
        url: 'api/user/verify-forgot-password-otp',
        method: 'put'

    },
    reset_password: {
        url: 'api/user/reset-password',
        method: 'put'

    },
    refresh_token: {
        url: 'api/user/refresh-token',
        method: 'post'
    },
    user_Details: {
        url: 'api/user/user-details',
        method: 'get'
    },
    logout: {
        url: 'api/user/logout',
        method: 'get'
    },
    uplaodAvatar: {
        url: 'api/user/upload-avatar',
        method: 'put'

    },
    updateUser: {
        url: 'api/user/update-user',
        method: 'put'
    },
    addCategory: {
        url: 'api/category/add-category',
        method: 'post'
    },
    uploadImage: {
        url: "api/file/upload",
        method: 'post'
    },
    getCateogary: {
        url: "/api/category/get-category",
        method: 'get'
    },
    UpdateCategory: {
        url: "api/category/update",
        method: 'put'
    },
    DeleteCategory: {
        url: "api/category/delete",
        method: 'delete'
    },
    createSubCategory: {
        url: 'api/subcategory/add-subcategory',
        method: 'post'
    },
    getSubCategory: {
        url: 'api/subcategory/get',
        method: 'post'
    },
    UpdateSubCategory: {
        url: 'api/subcategory/update',
        method: 'put'
    },
    DeleteSubCategory: {
        url: 'api/subcategory/delete',
        method: 'delete'
    },
    createProduct: {
        url: 'api/product/create',
        method: 'post'
    },
    getProduct: {
        url: 'api/product/get',
        method: 'post'
    },
    getproductByCategory: {
        url: 'api/product/getproductByCategory',
        method: 'post'
    },
    getProductBycategoryAndSubCategory: {
        url: 'api/product/get-product-by-category-and-subcategory',
        method: 'post'
    },
    getProductDetails: {
        url: '/api/product/get-product-details',
        method: 'post'
    },
    updateProductDetails: {
        url: '/api/product/update-product-details',
        method: 'put'
    },
    deleteproduct:{
        url:'/api/product/delete-product',
        method:'delete'
    },
    searchProduct:{
        url:'api/product/search-product',
        method:'post'
    },
    advancedSearch:{
        url:'api/search/advanced',
        method:'post'
    },
    searchSuggestions:{
        url:'api/search/suggestions',
        method:'post'
    },
    elasticSearch:{
        url:'api/search/elastic',
        method:'post'
    },
    addCart:{
        url:"/api/cart/create",
        method:'post'
    },
    getCartItem:{
        url:'/api/cart/get',
        method:'get'
    },
    updateCartqty:{
        url:'/api/cart/update-qty',
        method:'put'

    },
    DeleteCartitem:{
        url:'/api/cart/delete-cart-item',
        method:'delete'
    },
    createAddress:{
        url:'/api/address/create',
        method:'post'
    },
    getAddress:{
        url:'/api/address/get',
        method:'get'
    },
    updateAdress:{
        url:'/api/address/update',
        method:'put'
    },
    DisableAdress:{
        url:'/api/address/disable',
        method:'delete'
    },
    cashOnDeliveryOrder:{
        url:'/api/order/cash-on-delivery',
        method:'post'

    },
    payment_url:{
        url:'/api/order/checkout',
        method:'post'
    },
    get_orderDetails:{
        url:'/api/order/get-order',
        method:'get'
    },
    createReview: {
        url: '/api/review/create',
        method: 'post'
    },
    getProductReviews: {
        url: '/api/review/product/', // will append id dynamically or provide id in body?
        method: 'get'
    },
    markHelpful: {
        url: '/api/review/helpful/',
        method: 'post'
    },
    getRatingStats: {
        url: '/api/review/stats/',
        method: 'get'
    }

}

export default SummaryAPI