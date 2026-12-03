import { Children, createContext, useContext,useEffect,useState } from "react";
import { useNavigate } from "react-router-dom";
import { dummyProducts } from "../assets/assets";
import toast from "react-hot-toast";
import axios from 'axios';

axios.defaults.withCredentials = true;
const isVercelProduction = import.meta.env.PROD && import.meta.env.BASE_URL === '/'
let backendURL = import.meta.env.VITE_BACKEND_URL
const localHosts = ['localhost', '127.0.0.1']

if (import.meta.env.DEV && backendURL && localHosts.includes(window.location.hostname)) {
    const parsedBackendURL = new URL(backendURL)
    if (localHosts.includes(parsedBackendURL.hostname)) {
        parsedBackendURL.hostname = window.location.hostname
        backendURL = parsedBackendURL.toString().replace(/\/$/, '')
    }
}

axios.defaults.baseURL = isVercelProduction ? '' : backendURL;

export const AppContext = createContext();

export const AppContextProvider = ({children})=>{

    const currency = import.meta.env.VITE_CURRENCY;

    const navigate = useNavigate();
    const [user,setUser] = useState(null)
    const [isSeller, setIsSeller] = useState(false)
    const [showUserLogin, setShowUserLogin] = useState(false)
    const [products, setProducts] = useState([])

    const [cartItems, setCartItems] = useState(() => {
        const savedCart = localStorage.getItem('cartItems')
        return savedCart ? JSON.parse(savedCart) : {}
    })
    const [searchQuery, setSearchQuery] = useState({})

// Fetch Seller Status
const fetchSeller = async ()=>{
    try {
        const {data} = await axios.get('/api/seller/is-auth');
        if(data.success){
            setIsSeller(true)
        }else{
            setIsSeller(false)
        }
    } catch (error) {
        setIsSeller(false)
    }
}

// Fetch User Auth Status , User Data and Cart Items
const fetchUser = async ()=>{
  try {
    const {data} = await axios.get('/api/user/is-auth');
    if (data.success){
      setUser(data.user)
      setCartItems(data.user.cartItems || {})
    }
  } catch (error) {
    setUser(null)
    if (error?.response?.status !== 401) {
      toast.error(error.message)
    }
  }
}


// Fetch all products
const fetchProducts = async ()=>{
    try {
        const { data } = await axios.get('/api/product/list')
        if(data.success){
            setProducts(data.products)
        }else{
            toast.error(data.message)
        }
    } catch (error) {
    toast.error(error.message)
    }
}





//add products to cart
const addToCart = (itemId)=>{
   let cartData = structuredClone(cartItems) ;

   if(cartData[itemId]){
    cartData[itemId] += 1;
   }else{
    cartData[itemId] = 1;
   }
   setCartItems(cartData);
   toast.success('Add to Cart')
}
//update cart item quantity
const updateCartItem = (itemId, quantity)=>{
    let cartData = structuredClone(cartItems);
    cartData[itemId] = quantity;
    setCartItems(cartData)
    toast.success("Cart Updated")
}
//remove product from cart
const removeFromCart = (itemId)=>{
    let cartData = structuredClone(cartItems);
    if(cartData[itemId]){
        cartData[itemId] -= 1;
        if(cartData[itemId] === 0){
            delete cartData[itemId];
        }
    }
    toast.success('Removed from cart')
    setCartItems(cartData)

    }

    const clearCart = () => {
        setCartItems({})
        localStorage.removeItem('cartItems')
    }

    useEffect(() => {
        if (Object.keys(cartItems).length === 0) {
            localStorage.removeItem('cartItems')
        } else {
            localStorage.setItem('cartItems', JSON.stringify(cartItems))
        }
    }, [cartItems])
  //Get cart item count
   const getCartCount = ()=>{
    let totalCount = 0;
    for(const item in cartItems){
        totalCount += cartItems[item];
    }
    return totalCount;
   }

   //get cart total amount
   const getCartAmount = ()=>{
    let totalAmount = 0;
    for(const items in cartItems){
        let itemInfo = products.find((product)=> product._id === items);
        if(cartItems[items] > 0 && itemInfo){
            totalAmount += itemInfo.offerPrice * cartItems[items]
        }
    }
    return Math.floor(totalAmount * 100) / 100;

   }



useEffect(()=>{
    fetchUser()
    fetchSeller()
    fetchProducts()
},[])

// Update Database Cart Items
useEffect(()=>{
    if (user==null ||!user?._id) return;

    const updateCart = async ()=>{
        try {
            const { data } = await axios.post('/api/cart/update', {
                userId: user._id,
                cartItems
            })
            if (!data.success){
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    updateCart()
},[cartItems, user])

    const value = {navigate, user, setUser, setIsSeller, isSeller ,showUserLogin, setShowUserLogin, products, setProducts, currency, cartItems, setCartItems, addToCart , updateCartItem,removeFromCart, clearCart ,searchQuery, setSearchQuery, getCartAmount, getCartCount, axios, fetchProducts, fetchUser, setCartItems}

    return (
    <AppContext.Provider value={value}>
        {children}
    </AppContext.Provider>
    )
}
export const useAppContext = ()=>{
    return useContext(AppContext)
}