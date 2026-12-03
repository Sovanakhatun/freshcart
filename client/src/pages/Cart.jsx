import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import { useAppContext } from "../context/AppContext"
import { assets } from "../assets/assets"

const loadRazorpayCheckout = () => {
    if (window.Razorpay) return Promise.resolve()

    return new Promise((resolve, reject) => {
        const script = document.createElement("script")
        script.src = "https://checkout.razorpay.com/v1/checkout.js"
        script.onload = () => resolve()
        script.onerror = () => reject(new Error("Could not load Razorpay Checkout"))
        document.body.appendChild(script)
    })
}

const Cart = () => {
    const {products, currency, cartItems , removeFromCart, getCartAmount, updateCartItem, navigate, getCartCount, axios, user, setShowUserLogin, setCartItems} = useAppContext()

    const [cartArray, setCartArray] = useState([])
    const [addresses, setAddresses] = useState([])
    const [showAddress, setShowAddress] = useState(false)
    const [selectedAddress, setSelectedAddress] = useState(null)
    const [paymentOption, setPaymentOption] = useState("COD")
    const [isPlacingOrder, setIsPlacingOrder] = useState(false)

    const getCart = ()=>{
        let tempArray = []
        for(const key in cartItems){
            const product = products.find((item)=>item._id === key)
            if (product) tempArray.push({...product, quantity: cartItems[key]})
        }
        setCartArray(tempArray)
    }

    const getUserAddress = async ()=>{
        try {
            const {data} = await axios.get('/api/address/get');
            if (data.success){
                setAddresses(data.addresses)
                if(data.addresses.length > 0){
                    setSelectedAddress(data.addresses[0])
                }
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    const deleteAddress = async (address)=>{
        if (!window.confirm('Delete this address?')) return

        try {
            const {data} = await axios.delete(`/api/address/${address._id}`)
            if (data.success){
                const remainingAddresses = addresses.filter((item)=>item._id !== address._id)
                setAddresses(remainingAddresses)
                if (selectedAddress?._id === address._id){
                    setSelectedAddress(remainingAddresses[0] || null)
                }
                toast.success(data.message)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    const placeOrder = async()=>{
        if (!user) {
            setShowUserLogin(true)
            return toast.error('Please log in to place your order')
        }
        if (cartArray.length === 0) {
            return toast.error('Your cart is empty')
        }
        if (!selectedAddress?._id) {
            return toast.error("Please select an address")
        }
        setIsPlacingOrder(true)
        try {
            const orderData = {
                items: cartArray.map(item=> ({product: item._id, quantity: item.quantity})),
                address: selectedAddress._id
            }

            if (paymentOption === "COD") {
                const { data } = await axios.post('/api/order/cod', orderData)
                if (!data.success) {
                    return toast.error(data.message)
                }

                toast.success(data.message)
                setCartItems({})
                navigate('/my-orders')
                return
            }

            const { data } = await axios.post('/api/order/razorpay/order', orderData)
            if (!data.success) {
                return toast.error(data.message)
            }

            await loadRazorpayCheckout()
            const checkout = new window.Razorpay({
                key: data.keyId,
                amount: data.order.amount,
                currency: data.order.currency,
                name: "FreshCart",
                description: "FreshCart order payment",
                order_id: data.order.id,
                theme: {
                    color: "#4fbf8b",
                },
                handler: async (paymentResponse) => {
                    try {
                        const { data: verification } = await axios.post(
                            '/api/order/razorpay/verify',
                            paymentResponse,
                        )
                        if (!verification.success) {
                            throw new Error(verification.message || "Payment verification failed")
                        }

                        toast.success(verification.message)
                        setCartItems({})
                        navigate('/my-orders')
                    } catch (error) {
                        toast.error(error.response?.data?.message || error.message)
                    } finally {
                        setIsPlacingOrder(false)
                    }
                },
                modal: {
                    ondismiss: () => setIsPlacingOrder(false),
                },
            })
            checkout.on('payment.failed', (paymentFailure) => {
                toast.error(paymentFailure.error?.description || "Payment failed")
                setIsPlacingOrder(false)
            })
            checkout.open()
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setIsPlacingOrder(false)
        }
    }

    useEffect(()=>{
        if(products.length > 0 && cartItems){
            getCart()
        }

    },[products, cartItems])

    
    useEffect(()=>{
        if(user){
            getUserAddress()
        }
    },[user])

    return products.length > 0 && cartItems ? (
        <div className="mt-16 flex min-w-0 flex-col gap-8 md:flex-row">
            <div className='min-w-0 flex-1 max-w-4xl'>
                <h1 className="text-3xl font-medium mb-6">
                    Shopping Cart <span className="text-sm text-primary">{getCartCount()} Items</span>
                </h1>

                <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-2 pb-3 text-xs font-medium text-gray-500 sm:grid-cols-[2fr_1fr_1fr] sm:text-base">
                    <p className="text-left">Product Details</p>
                    <p className="text-center">Subtotal</p>
                    <p className="text-center">Action</p>
                </div>

                {cartArray.map((product, index) => (
                    <div key={index} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 pt-3 text-sm font-medium text-gray-500 sm:grid-cols-[2fr_1fr_1fr] md:text-base">
                        <div className="flex min-w-0 items-center gap-2 sm:gap-6">
                            <div  onClick={()=>{
                                navigate(`/products/${product.category.toLowerCase()}/${product._id}`); scrollTo(0,0)
                            }}className="flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded border border-gray-300 sm:h-24 sm:w-24">
                                <img className="max-w-full h-full object-cover" src={product.image[0]} alt={product.name} />
                            </div>
                            <div className="min-w-0">
                                <p className="truncate font-semibold sm:block">{product.name}</p>
                                <div className="font-normal text-gray-500/70">
                                    <p>Weight: <span>{product.weight || "N/A"}</span></p>
                                    <div className='flex items-center'>
                                        <p>Qty:</p>
                                        <select onChange={e => updateCartItem(product._id, Number(e.target.value))}value={cartItems[product._id]}className='outline-none'>
                                            {Array(cartItems[product._id] > 9 ? cartItems[product._id ] : 9).fill('').map((_, index) => (
                                                <option key={index} value={index + 1}>{index + 1}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <p className="whitespace-nowrap text-center">{currency}{product.offerPrice * product.quantity}</p>
                        <button onClick = {()=> removeFromCart(product._id)}className="mx-auto cursor-pointer">
                            <img src={assets.remove_icon} alt="remove"
                            className="inline-block w-6 h-6"/>
                        </button>
                    </div>)
                )}

                <button onClick={()=> {navigate("/products"); scrollTo(0,0)}} className="group cursor-pointer flex items-center mt-8 gap-2 text-primary font-medium">
                    <img className="group-hover:-translate-x-1 transition" src={assets.arrow_right_icon_colored} alt="arrow" />
                    Continue Shopping
                </button>

            </div>

            <div className="w-full max-w-[360px] shrink-0 border border-gray-300/70 bg-gray-100/40 p-5 md:mt-0">
                <h2 className="text-xl md:text-xl font-medium">Order Summary</h2>
                <hr className="border-gray-300 my-5" />

                <div className="mb-6">
                    <p className="text-sm font-medium uppercase">Delivery Address</p>
                    <div className="relative flex justify-between items-start mt-2">
                        <p className="text-gray-500">{selectedAddress ? `${selectedAddress.street},${selectedAddress.city},${selectedAddress.state}, ${selectedAddress.country}` : "No address found"}</p>
                        <button onClick={() => setShowAddress(!showAddress)} className="text-primary hover:underline cursor-pointer">
                            Change
                        </button>
                        {showAddress && (
                            <div className="absolute top-12 py-1 bg-white border border-gray-300 text-sm w-full">
                                { addresses.map((address)=>(
                                    <div key={address._id} className="flex items-center gap-2 p-2 hover:bg-gray-100">
                                        <button
                                            type="button"
                                            onClick={() => { setSelectedAddress(address);setShowAddress(false)}}
                                            className="flex-1 text-left text-gray-500"
                                        >
                                            {address.street}, {address.city}, {address.state}, {address.country}
                                        </button>
                                        <button
                                            type="button"
                                            title="Edit address"
                                            aria-label="Edit address"
                                            onClick={() => navigate('/add-address', {state: {address}})}
                                            className="p-1 text-gray-500 hover:text-primary"
                                        >
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
                                                <path d="M12 20h9" />
                                                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                                            </svg>
                                        </button>
                                        <button
                                            type="button"
                                            title="Delete address"
                                            aria-label="Delete address"
                                            onClick={() => deleteAddress(address)}
                                            className="p-1 text-gray-500 hover:text-red-600"
                                        >
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
                                                <path d="M3 6h18" />
                                                <path d="M8 6V4h8v2" />
                                                <path d="m19 6-1 14H6L5 6" />
                                                <path d="M10 11v5M14 11v5" />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                                <button type="button" onClick={() => navigate("/add-address")} className="w-full text-primary text-center cursor-pointer p-2 hover:bg-primary/10">
                                    Add address
                                </button>
                            </div>
                        )}
                    </div>

                    <p className="text-sm font-medium uppercase mt-6">Payment Method</p>

                    <select onChange={e=> setPaymentOption(e.target.value)} className="w-full border border-gray-300 bg-white px-3 py-2 mt-2 outline-none">
                        <option value="COD">Cash On Delivery</option>
                        <option value="Online">Pay Online with Razorpay</option>
                    </select>
                </div>

                <hr className="border-gray-300" />

                <div className="text-gray-500 mt-4 space-y-2">
                    <p className="flex justify-between">
                        <span>Price</span><span>{currency}{getCartAmount()}</span>
                    </p>
                    <p className="flex justify-between">
                        <span>Shipping Fee</span><span className="text-green-600">Free</span>
                    </p>
                    <p className="flex justify-between">
                        <span>Tax (2%)</span><span>{currency}{Math.floor(getCartAmount() * 2 / 100)}</span>
                    </p>
                    <p className="flex justify-between text-lg font-medium mt-3">
                        <span>Total Amount:</span><span>{currency}{getCartAmount() + Math.floor(getCartAmount() * 2 / 100)}</span>
                    </p>
                </div>

                <button disabled={isPlacingOrder} onClick={placeOrder} className="w-full py-3 mt-6 cursor-pointer bg-primary text-white font-medium hover:bg-primary-dull transition disabled:opacity-60">
                    {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
                </button>
            </div>
        </div>
    ) : null
}

export default Cart