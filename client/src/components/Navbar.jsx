import React, { useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import {assets, categories} from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const Navbar = () => {
    const [open, setOpen] = React.useState(false)
    const [showMobileSearch, setShowMobileSearch] = React.useState(false)
    const {user, setUser, clearCart, setShowUserLogin, navigate,setSearchQuery,searchQuery,getCartCount, axios} = useAppContext();

    const closeMobilePanels = () => {
        setOpen(false)
        setShowMobileSearch(false)
    }

    const logout = async ()=>{
    try {
        const { data } = await axios.get('/api/user/logout')
        if(data.success){
            toast.success(data.message)
            clearCart()
            setUser(null);
            closeMobilePanels()
            navigate('/')
        }else{
            toast.error(data.message)
        }
    } catch (error) {
        toast.error(error.message)
    }
}

useEffect(()=>{
    if(searchQuery.length > 0){
        navigate('/products')
    }

},[searchQuery, navigate])


  return (
    <nav className="relative z-50 flex items-center justify-between border-b border-gray-300 bg-white px-4 py-4 transition-all sm:z-auto sm:px-6 md:px-16 lg:px-24 xl:px-32">

            <NavLink to='/' onClick={closeMobilePanels}>
            <img className='h-7 w-auto sm:h-9' src={assets.logo} alt='Freshcart home'/>

            </NavLink>

            {/* Desktop Menu */}
            <div className="hidden sm:flex items-center gap-8">
                <NavLink to='/'>Home</NavLink>
                <NavLink to='/products'>All Product</NavLink>
                <NavLink to='/contact'>Contact</NavLink>

                <div className="hidden lg:flex items-center text-sm gap-2 border border-gray-300 px-3 rounded-full">
                    <input  onChange={(e)=> setSearchQuery(e.target.value)} className="py-1.5 w-full bg-transparent outline-none placeholder-gray-500" type="text" placeholder="Search products" />
                    <img src = {assets.search_icon} alt= 'search' className = 'w-4 h-4'/>
                </div>

                <div onClick= {()=> navigate("/cart")} className="relative cursor-pointer">
                   <img src= {assets.nav_cart_icon} alt='cart' className='w-6 opacity-80'/>
                   <button className="absolute -top-2 -right-3 text-xs text-white bg-primary w-[18px] h-[18px] rounded-full">{getCartCount()}</button>
                </div>

                {!user ? ( <button onClick={()=> setShowUserLogin(true)} className="cursor-pointer px-8 py-2 bg-primary hover:bg-primary-dull transition text-white rounded-full">
                    Login
                </button>)
                :(
                   <NavLink to='/dashboard' aria-label='Dashboard' className='block'>
                    <img src={assets.profile_icon} className='w-10' alt=''/>
                   </NavLink>
                )
                }
            </div>
        <div className='flex items-center gap-1.5 sm:hidden'>
            <button
                type="button"
                onClick={() => {
                    setShowMobileSearch(!showMobileSearch)
                    setOpen(false)
                }}
                aria-label="Search products"
                aria-expanded={showMobileSearch}
                aria-controls="mobile-search"
                className="flex h-9 w-8 items-center justify-center rounded-full text-gray-700 transition hover:bg-primary/10"
            >
                <img src={assets.search_icon} alt="" className="h-5 w-5"/>
            </button>
            <button
                type="button"
                onClick={() => {
                    closeMobilePanels()
                    if (user) {
                        navigate('/dashboard')
                    } else {
                        setShowUserLogin(true)
                    }
                }}
                aria-label={user ? "Account" : "Sign in or register"}
                className="flex h-9 w-8 items-center justify-center rounded-full transition hover:bg-primary/10"
            >
                <img src={assets.profile_icon} alt="" className="h-6 w-6 object-contain"/>
            </button>
            <button
                type="button"
                onClick={() => {
                    closeMobilePanels()
                    navigate('/cart')
                }}
                aria-label={`Cart, ${getCartCount()} items`}
                className="relative flex h-9 w-8 items-center justify-center"
            >
                <img src={assets.nav_cart_icon} alt="" className="w-6 opacity-80"/>
                <span aria-hidden="true" className="absolute -right-1 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-xs text-white">
                    {getCartCount()}
                </span>
            </button>
            <button
                type="button"
                onClick={() => {
                    setOpen(!open)
                    setShowMobileSearch(false)
                }}
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                aria-controls="mobile-navigation"
                className="flex h-9 w-8 items-center justify-center rounded-full transition hover:bg-primary/10"
            >
                {open ? (
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-primary">
                        <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18"/>
                    </svg>
                ) : (
                    <img src={assets.menu_icon} alt="" className="h-5 w-5"/>
                )}
            </button>
        </div>
            {showMobileSearch && (
                <div id="mobile-search" className="absolute left-0 right-0 top-full z-50 border-t border-gray-100 bg-white px-4 py-4 shadow-lg sm:hidden">
                    <div className="flex items-center gap-3 rounded-full border border-gray-300 px-4 py-2">
                        <img src={assets.search_icon} alt="" className="h-4 w-4"/>
                        <input
                            autoFocus
                            type="search"
                            value={typeof searchQuery === 'string' ? searchQuery : ''}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search products"
                            aria-label="Search products"
                            className="w-full bg-transparent text-sm outline-none placeholder:text-gray-500"
                        />
                    </div>
                </div>
            )}
            {open && (
                <nav
                    id="mobile-navigation"
                    aria-label="Mobile navigation"
                    className="absolute left-0 right-0 top-full z-50 max-h-[75vh] overflow-y-auto border-t border-gray-100 bg-white px-5 py-6 shadow-xl sm:hidden"
                >
                    <div className="grid grid-cols-2 gap-x-5 gap-y-7 text-sm">
                        <section aria-labelledby="mobile-shop-heading">
                            <h2 id="mobile-shop-heading" className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">Shop</h2>
                            <div className="space-y-2">
                                <NavLink to="/products" onClick={closeMobilePanels} className="block rounded-md py-1 font-medium text-gray-800 transition hover:text-primary">All products</NavLink>
                                {categories.map((category) => (
                                    <NavLink key={category.path} to={`/products/${category.path.toLowerCase()}`} onClick={closeMobilePanels} className="block rounded-md py-1 text-gray-600 transition hover:text-primary">
                                        {category.text}
                                    </NavLink>
                                ))}
                            </div>
                        </section>
                        <section aria-labelledby="mobile-discover-heading">
                            <h2 id="mobile-discover-heading" className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">Discover</h2>
                            <div className="space-y-2">
                                <NavLink to="/" onClick={closeMobilePanels} className="block rounded-md py-1 text-gray-700 transition hover:text-primary">Home</NavLink>
                                <NavLink to="/contact" onClick={closeMobilePanels} className="block rounded-md py-1 text-gray-700 transition hover:text-primary">Contact us</NavLink>
                            </div>
                        </section>
                        <section aria-labelledby="mobile-account-heading">
                            <h2 id="mobile-account-heading" className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">Account</h2>
                            <div className="space-y-2">
                                {user ? (
                                    <>
                                        <NavLink to="/dashboard" onClick={closeMobilePanels} className="block rounded-md py-1 text-gray-700 transition hover:text-primary">Dashboard</NavLink>
                                        <NavLink to="/dashboard?section=orders" onClick={closeMobilePanels} className="block rounded-md py-1 text-gray-700 transition hover:text-primary">My orders</NavLink>
                                        <button type="button" onClick={logout} className="block rounded-md py-1 text-left text-gray-700 transition hover:text-primary">Log out</button>
                                    </>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            closeMobilePanels()
                                            setShowUserLogin(true)
                                        }}
                                        className="block rounded-md py-1 text-left text-gray-700 transition hover:text-primary"
                                    >
                                        Sign in / Register
                                    </button>
                                )}
                            </div>
                        </section>
                        <section aria-labelledby="mobile-cart-heading">
                            <h2 id="mobile-cart-heading" className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">Your cart</h2>
                            <NavLink to="/cart" onClick={closeMobilePanels} className="block rounded-md py-1 text-gray-700 transition hover:text-primary">
                                View cart <span className="text-primary">({getCartCount()})</span>
                            </NavLink>
                        </section>
                    </div>
                </nav>
            )}
        </nav>
  )
}

export default Navbar