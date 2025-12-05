import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from './Title';
import ProductItem from './ProductItem';

const LatestCollection = () => {

    const { products } = useContext(ShopContext);
    const [latestProducts,setLatestProducts]=useState([])

    useEffect(()=>{
        setLatestProducts(products.slice(0));
    },[products])



    return (
        <div className='my-10'>
            <div className='text-center py-8 text-3xl'>
                <Title text1={'Latest'} text2={'Collection'} />
                <p className='w-3/4 m-auto text-xs sm:text-sm md:text-base text-grayy-600'>
                    Our Latest Collection is a tribute to craftsmanship and creativity. Each item is carefully made with love, reflecting authenticity, tradition, and artistry. Celebrate uniqueness with pieces that tell a story and bring warmth to your everyday life.
                </p>
            </div>
        {/*Rendering Products */}
        <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8 gray-y-6'>
            {
                latestProducts.map((item,index)=>(
                    <ProductItem key={index} id={item._id} image={item.image} name={item.name} price={item.price}/>
                ))
            }
        </div>
        </div>
    )
}

export default LatestCollection