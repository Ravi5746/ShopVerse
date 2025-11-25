import React from 'react';
import banner from '../assets/banner.jpg';
import bannerMobile from '../assets/banner-mobile.jpg';
import { useSelector } from 'react-redux';
import { validURLConvert } from '../utils/validUrlConvert';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import CategoryWiseProduct from '../components/CategoryWiseProduct';
const Home = () => {
  const loadingCategory = useSelector((state) => state.product.loadingCategory);
  const CategoryData=useSelector((state)=>state.product.allCategory)
  const subCategoryData=useSelector((state)=>state.product.allsubCategory)
  const navigate=useNavigate()
  

  const handleRedirectProductListPage=(id,cat)=>{
    const subcategory=subCategoryData.find(sub=>{
      const filterdata=sub.category.some(c=>{
        return c._id==id
      })
      return filterdata ? true:null
    })
    const url=`/${validURLConvert(cat)}-${id}/${validURLConvert(subcategory?.name)}-${subcategory?._id}`
    // console.log(url)
    navigate(url)

  }

  return (
    <section className="bg-white">
      <div className="container mx-auto px-4">
        {/* Banner */}
        <div className={`w-full rounded overflow-hidden ${!banner && 'animate-pulse'} my-4`}>
          <img
            src={banner}
            alt="banner"
            className="hidden w-full h-auto lg:block object-cover"
          />
          <img
            src={bannerMobile}
            alt="banner"
            className="block w-full h-auto lg:hidden object-cover"
          />
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-5 md:grid-cols-7 lg:grid-cols-9 gap-2">
          {
            loadingCategory ? (new Array(12).fill(null).map((_, index) => (
            <div
              key={index+"loadingcat"}
              className="bg-white border border-gray-200 rounded grid gap-2 p-4 min-h-36 shadow-sm animate-pulse"
            >
              <div className="bg-blue-100 min-h-24  rounded"></div>
                <div className="bg-blue-100 h-8  rounded"></div>
              </div>
          ))):(
            CategoryData.map((cat,index)=>{
              return(
                <div key={index+cat._id+"displaycat"} className='h-full w-full ' onClick={()=>handleRedirectProductListPage(cat._id,cat.name)}>
                   <div>
              <img
              src={cat.image}
              className='w-full h-full object-scale-down'
              />
              </div>
                  </div>
              )
            })

           
          )
          
          }
        </div>
      </div>
      {/* display category wise product */}
    {
      CategoryData.map((c,index)=>{
        return(
     <CategoryWiseProduct  key={c._id+"catgebyprods"} id={c._id} name={c.name}/>

        )
      })
    }
      
    </section>
  );
};

export default Home;
