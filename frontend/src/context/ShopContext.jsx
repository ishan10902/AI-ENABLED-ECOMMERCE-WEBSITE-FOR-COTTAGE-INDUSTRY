import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export const ShopContext = createContext();

const ShopContextProvider =(props)=>{

    const currency = '₹ ';
    const delivery_fee = 10;
    const backendUrl = import.meta.env.VITE_BACKEND_URL
    const [search,setSearch]=useState('');
    const [showSearch,setShowSearch]=useState(false);
    const [cartItems,setCartItems]=useState({});
    const [products, setProducts] = useState([]);
    const [token,setToken] = useState('');
    const navigate=useNavigate();






    const addToCart=async (itemId,size, customization) =>{
        if(!size){
            toast.error('Select Product Size');
            return;
        }
        // Build minimal-impact composite key if customization present
        let key = size
        if (customization && typeof customization === "object") {
            const parts = []
            if (customization.color) parts.push(`c:${customization.color}`)
            if (customization.pattern) parts.push(`p:${customization.pattern}`)
            if (customization.text) {
                try {
                    const b64 = btoa(unescape(encodeURIComponent(customization.text))).slice(0,24)
                    parts.push(`t:${b64}`)
                } catch (e) {}
            }
            if (typeof customization.textX === 'number') parts.push(`tx:${Math.round(customization.textX)}`)
            if (typeof customization.textY === 'number') parts.push(`ty:${Math.round(customization.textY)}`)
            if (typeof customization.textSize === 'number') parts.push(`ts:${Math.round(customization.textSize)}`)
            if (customization.textColor) {
                try {
                    parts.push(`tc:${encodeURIComponent(String(customization.textColor)).slice(0,32)}`)
                } catch (e) {}
            }
            if (customization.fontStyle) {
                try {
                    parts.push(`tf:${encodeURIComponent(String(customization.fontStyle)).slice(0,16)}`)
                } catch (e) {}
            }
            if (customization.designUrl) {
                try {
                    parts.push(`d:${encodeURIComponent(String(customization.designUrl)).slice(0,400)}`)
                } catch (e) {}
            }
            if (customization.imageUrl) {
                const tag = customization.imageUrl
                parts.push(`i:${tag}`)
            }
            if (typeof customization.imageX === 'number') parts.push(`ix:${Math.round(customization.imageX)}`)
            if (typeof customization.imageY === 'number') parts.push(`iy:${Math.round(customization.imageY)}`)
            if (typeof customization.imageScale === 'number') parts.push(`is:${Math.round(customization.imageScale * 100)}`)
            if (typeof customization.imageRotate === 'number') parts.push(`ir:${Math.round(customization.imageRotate)}`)
            if (parts.length) key = `${size}|${parts.join('|')}`
        }
        let cartData=structuredClone(cartItems);
        if(cartData[itemId]){
            if(cartData[itemId][key]){
                cartData[itemId][key]+=1;
            }
            else{
                cartData[itemId][key]=1;
            }
        }
        else{
            cartData[itemId]={};
            cartData[itemId][key]=1;
        }
        setCartItems(cartData);

        try{
            const product = products.find(p => p._id === itemId)
            const name = product?.name ? product.name : 'Item'
            toast.success(`added to cart successfully`)
        }catch(e){
            // ignore toast failures
        }

        if (token) {
            try {
                await axios.post(backendUrl + '/api/cart/add', {itemId,size:key},{headers:{token}})
                
            } catch (error) {
                console.log(error)
                toast.error(error.message)
                
            }
            
        }

    }


    const getCartCount=()=>{
        let totalCount=0;
        for(const items in cartItems){
            for(const item in cartItems[items]){
                try{
                    if(cartItems[items][item] >0)
                    {
                        totalCount +=cartItems[items][item];
                    }
                }catch(error){

                }
            }
        }
        return totalCount;
    }

    const updateQuantity=async (itemId,size,quantity)=>{
        let cartData=structuredClone(cartItems);

        if (!cartData[itemId]) cartData[itemId] = {}
        cartData[itemId][size]=quantity;

        setCartItems(cartData)

        if (token) {

            try {
                await axios.post(backendUrl + '/api/cart/update', {itemId,size,quantity},{headers:{token}})
                
            } catch (error) {
                console.log(error)
                toast.error(error.message)
                
            }
            
        }

    }

    const getCartAmount= () =>{
        let totalAmount=0;
        for(const items in cartItems){
            let itemInfo=products.find((product)=>product._id === items);
            for(const item in cartItems[items]){
                try{
                    if(cartItems[items][item]>0){
                        totalAmount +=itemInfo.price * cartItems[items][item]

                    }
                }catch(error){

                }
            }
        }
        return totalAmount;
    }

    const getProductData = async () =>{
        try {
            const response = await axios.get(backendUrl + '/api/product/list')
            if(response.data.success){
                setProducts(response.data.products)
            }
            else
            {
                toast.error(response.data.message)
            }


            
        } catch (error) {
            console.log(error)
            toast.error(error.message)
            
        }
    }


    const getUserCart = async (token) => {

        try {
            const response = await axios.post(backendUrl + '/api/cart/get',{},{headers:{token}})

            if (response.data.success) {
                setCartItems(response.data.cartData)
                
            }
            
        } catch (error) {
            console.log(error)
            toast.error(error.message)
            
        }
    }



    useEffect(()=>{
        getProductData()

    },[])

    useEffect(()=>{
        if (!token && localStorage.getItem('token')) {
            setToken(localStorage.getItem('token'))
            getUserCart(localStorage.getItem('token'))
            
        }
    },[])

    // Fetch cart immediately whenever token becomes available (e.g., right after login)
    useEffect(() => {
        if (token) {
            getUserCart(token)
        } else {
            // Optional: clear cart in state when token is removed (logout)
            setCartItems({})
        }
    }, [token])


    const value ={
        products,currency,delivery_fee,
        search,setSearch,showSearch,setShowSearch,
        cartItems,addToCart,getCartCount,updateQuantity,
        getCartAmount,navigate,backendUrl,
        setToken,token,setCartItems


    }

    return (
        <ShopContext.Provider value={value}>
            {props.children}
        </ShopContext.Provider>
    )
}
export default ShopContextProvider;
