import { BrowserRouter, createBrowserRouter } from "react-router-dom"
import App from "../App";
import Home from "../pages/Home"
import SearchPage from "../pages/SearchPage";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ForgotPassword from "../pages/ForgotPassword";
import Otpverification from "../pages/Otpverification";
import ResetPassword from "../pages/ResetPassword";
import UserMenuMobile from "../pages/UserMenuMobile";
import Dashboard from "../layouts/Dashboard";
import Profile from "../pages/Profile";
import MyOrders from "../pages/MyOrders";
import Address from "../pages/Address";
import Category from '../pages/Admin/Category'
import SubCategory from "../pages/Admin/SubCategory"
import UploadCategory from "../pages/Admin/UploadProduct"
import ProductAdmin  from "../pages/Admin/ProductAdmin";
import AdminPermission from "../layouts/AdminPermission";
import ProductList from "../pages/ProductList";
import ProductDisplay from "../pages/ProductDisplay";
import DisplayCartItem from "../components/DisplayCartItem";
import CartMobile from "../components/CartMobile";
import CartMobilePage from "../pages/CartMobilePage";
import CheckOutPage from "../pages/CheckOutPage";
import Success from "../pages/Success";
import Ordercancel from "../pages/Ordercancel";
const router= createBrowserRouter([{
    path:"/",
    element:<App/>,
    children:[
        {
            path:"",
            element:<Home/>
        },
        {
            path:"search",
            element:<SearchPage/>
        },
        {
            path:"login",
            element:<Login/>
        },{
            path:"register",
            element:<Register/>
        },{
            path:"forgot-password",
            element:<ForgotPassword/>
        },
        {
            path:'verfication-otp',
            element:<Otpverification/>
        },{
            path:"reset-password",
            element:<ResetPassword/>
        },{
            path:"user",
            element:<UserMenuMobile/>

        },
        {
            path:"dashboard",
            element:<Dashboard/>,
            children:[
                {
                    path:"profile",
                    element:<Profile/>
                },
                {
                  path:"myorders",
                  element:<MyOrders/>
                },
                {
                    path:"address",
                    element:<Address/>
                },{
                    path:"category",
                    element:
                    <AdminPermission>
                    <Category/>
                    </AdminPermission>
                },{
                    path:"subcategory",
                    
                    element:
                    <AdminPermission>
                    <SubCategory/>
                    </AdminPermission>
                },
                {
                    path:"product",
                    element:
                    <AdminPermission>
                    <ProductAdmin/>
                </AdminPermission>
                },
                {
                    path:"upload-product",
                    element:<UploadCategory/>
                },
                
            ]
        },
        {
            path:":category",
            children:[
                {
                    path:":subcategory",
                    element:<ProductList/>
                }
            ]
        },
        {
            path:"product/:product",
            element:<ProductDisplay/>
        },
        {
            path:"cart",
            element:<CartMobilePage/>
        },
        {
            path:"checkout",
            element:<CheckOutPage/>
        },
        {
            path:"success",
            element:<Success/>
        },
        {
            path:"cancel",
            element:<Ordercancel/>
        }


    ]

}])
export default router;