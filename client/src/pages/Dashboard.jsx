import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'

const Dashboard = () => {
    const { user, axios, currency, navigate, setUser, clearCart, setShowUserLogin } = useAppContext()
    const [searchParams, setSearchParams] = useSearchParams()
    const [orders, setOrders] = useState(null)
    const [profile, setProfile] = useState(null)
    const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        if (!user) return

        const fetchOrders = async () => {
            try {
                const { data } = await axios.get('/api/order/user')
                setOrders(data.success ? data.orders || [] : [])
            } catch (error) {
                toast.error(error.response?.data?.message || 'Could not load your orders')
                setOrders([])
            }
        }

        fetchOrders()
    }, [axios, user])

    const currentOrders = orders || []
    const sectionFromUrl = searchParams.get('section')
    const activeSection = ['orders', 'profile', 'password'].includes(sectionFromUrl) ? sectionFromUrl : 'overview'
    const profileValues = profile || { name: user?.name || '', email: user?.email || '' }
    const deliveredCount = currentOrders.filter((order) => order.status?.toLowerCase() === 'delivered').length
    const totalSpent = currentOrders.reduce((total, order) => total + (Number(order.amount) || 0), 0)
    const stats = [
        { label: 'Total orders', value: currentOrders.length, icon: assets.order_icon, tone: 'bg-green-50' },
        { label: 'Delivered', value: deliveredCount, icon: assets.delivery_truck_icon, tone: 'bg-lime-50' },
        { label: 'Total spent', value: `${currency}${totalSpent.toFixed(2)}`, icon: assets.coin_icon, tone: 'bg-emerald-50' },
    ]

    const updateProfile = async (event) => {
        event.preventDefault()
        setIsSaving(true)
        try {
            const { data } = await axios.post('/api/user/update-profile', profileValues)
            if (data.success) {
                setUser(data.user)
                setProfile({ name: data.user.name, email: data.user.email })
                toast.success(data.message)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setIsSaving(false)
        }
    }

    const updatePassword = async (event) => {
        event.preventDefault()
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            toast.error('New passwords do not match')
            return
        }
        setIsSaving(true)
        try {
            const { data } = await axios.post('/api/user/change-password', {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword,
            })
            if (data.success) {
                toast.success(data.message)
                setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setIsSaving(false)
        }
    }

    const accountSections = [
        { id: 'overview', label: 'Overview' },
        { id: 'orders', label: 'My orders', count: currentOrders.length },
        { id: 'profile', label: 'Edit profile' },
        { id: 'password', label: 'Change password' },
    ]

    const selectSection = (section) => {
        setSearchParams(section === 'overview' ? {} : { section })
    }

    const logout = async () => {
        try {
            const { data } = await axios.get('/api/user/logout')
            if (data.success) {
                clearCart()
                setUser(null)
                navigate('/')
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    if (!user) {
        return (
            <main className="mx-auto my-16 max-w-xl rounded-lg border border-gray-200 bg-white p-8 text-center shadow-sm">
                <h1 className="text-2xl font-semibold text-gray-800">Your FreshCart account</h1>
                <p className="mt-2 text-gray-500">Sign in to see your orders and account activity.</p>
                <button onClick={() => setShowUserLogin(true)} className="mt-6 rounded-md bg-primary px-6 py-2.5 font-medium text-white transition hover:bg-primary-dull">
                    Sign in
                </button>
            </main>
        )
    }

    return (
        <main className="mx-auto max-w-7xl py-8 md:py-12">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="mb-1 text-sm text-gray-500">Home <span className="px-1 text-gray-300">/</span> My dashboard</p>
                    <h1 className="text-2xl font-semibold text-gray-800 md:text-3xl">Welcome back, {user.name}</h1>
                    <p className="mt-1 text-sm text-gray-500">Here's a quick look at your FreshCart account.</p>
                </div>
                <button onClick={() => navigate('/products')} className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-dull">
                    Browse products
                </button>
            </div>

            <div className="grid items-start gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
                <aside className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                    <div className="bg-green-50 px-5 py-7 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-primary text-xl font-semibold text-white shadow-sm">
                            {user.name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <h2 className="mt-3 font-semibold text-gray-800">{user.name}</h2>
                        <p className="mt-1 break-all text-xs text-gray-500">{user.email}</p>
                        <span className="mt-3 inline-flex rounded-full bg-white px-3 py-1 text-xs font-medium text-primary">FreshCart member</span>
                    </div>
                    <nav className="space-y-1 p-3" aria-label="Account navigation">
                        {accountSections.map((section) => (
                            <button
                                key={section.id}
                                onClick={() => selectSection(section.id)}
                                aria-current={activeSection === section.id ? 'page' : undefined}
                                className={`w-full rounded-md px-3 py-2.5 text-left text-sm transition ${activeSection === section.id ? 'bg-primary font-medium text-white' : 'text-gray-600 hover:bg-green-50 hover:text-primary'}`}
                            >
                                {section.label}
                                {section.count !== undefined && <span aria-label={`${section.count} orders`} className={`float-right rounded-full px-2 text-xs ${activeSection === section.id ? 'bg-white/20 text-white' : 'bg-green-50 text-primary'}`}>{section.count}</span>}
                            </button>
                        ))}
                        <div className="my-2 border-t border-gray-100" />
                        <button onClick={logout} className="w-full rounded-md px-3 py-2.5 text-left text-sm text-gray-500 transition hover:bg-red-50 hover:text-red-600">Log out</button>
                    </nav>
                </aside>

                <div className="min-w-0 space-y-5" aria-live="polite">
                    {activeSection === 'overview' && <>
                    <section className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4" aria-label="Account summary">
                        {stats.map((stat) => (
                            <article key={stat.label} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm md:p-5">
                                <span className={`flex h-10 w-10 items-center justify-center rounded-md ${stat.tone}`}>
                                    <img src={stat.icon} alt="" className="h-5 w-5 object-contain" />
                                </span>
                                <p className="mt-4 text-xl font-semibold text-gray-800">{stat.value}</p>
                                <p className="mt-0.5 text-xs text-gray-500 md:text-sm">{stat.label}</p>
                            </article>
                        ))}
                    </section>

                    <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                            <h2 className="font-semibold text-gray-800">Recent orders</h2>
                            <button onClick={() => selectSection('orders')} className="text-sm font-medium text-primary hover:underline">View all</button>
                        </div>
                        {orders === null ? (
                            <p className="px-5 py-10 text-center text-sm text-gray-500">Loading your orders...</p>
                        ) : currentOrders.length === 0 ? (
                            <div className="px-5 py-10 text-center">
                                <p className="text-sm text-gray-500">No orders yet.</p>
                                <button onClick={() => navigate('/products')} className="mt-2 text-sm font-medium text-primary hover:underline">Find something fresh</button>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-100">
                                {currentOrders.slice(0, 4).map((order) => (
                                    <div key={order._id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-gray-800">
                                                {order.items?.slice(0, 2).map((item) => item.product?.name).filter(Boolean).join(', ') || 'FreshCart order'}
                                                {(order.items?.length || 0) > 2 ? ` +${order.items.length - 2} more` : ''}
                                            </p>
                                            <p className="mt-1 text-xs text-gray-500">Order #{order._id?.slice(-7)} · {new Date(order.createdAt).toLocaleDateString()}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-primary">{order.status || 'Order Placed'}</span>
                                            <span className="text-sm font-semibold text-gray-800">{currency}{Number(order.amount || 0).toFixed(2)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    <section>
                        <button onClick={() => navigate('/products')} className="flex min-h-24 w-full items-center gap-3 rounded-lg border border-green-100 bg-green-50/70 p-4 text-left transition hover:border-primary/40 hover:bg-green-50 sm:w-1/2">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white"><img src={assets.leaf_icon} alt="" className="h-5 w-5 object-contain" /></span>
                            <span><span className="block text-sm font-medium text-gray-800">Shop groceries</span><span className="mt-1 block text-xs text-gray-500">Find fresh picks for today</span></span>
                        </button>
                    </section>
                    </>}

                    {activeSection === 'orders' && (
                        <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                            <div className="border-b border-gray-100 px-5 py-4">
                                <h2 className="font-semibold text-gray-800">My orders</h2>
                                <p className="mt-1 text-sm text-gray-500">Your order history and delivery status.</p>
                            </div>
                            {orders === null ? (
                                <p className="px-5 py-10 text-center text-sm text-gray-500">Loading your orders...</p>
                            ) : currentOrders.length === 0 ? (
                                <div className="px-5 py-12 text-center">
                                    <p className="text-sm text-gray-500">You haven't placed an order yet.</p>
                                    <button onClick={() => navigate('/products')} className="mt-2 text-sm font-medium text-primary hover:underline">Browse products</button>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-100">
                                    {currentOrders.map((order) => (
                                        <article key={order._id} className="p-5">
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div>
                                                    <p className="text-sm font-semibold text-gray-800">Order #{order._id?.slice(-7)}</p>
                                                    <p className="mt-1 text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()} · {order.paymentType || 'Payment'}</p>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-primary">{order.status || 'Order Placed'}</span>
                                                    <span className="text-sm font-semibold text-gray-800">{currency}{Number(order.amount || 0).toFixed(2)}</span>
                                                </div>
                                            </div>
                                            <div className="mt-4 divide-y divide-gray-100 border-t border-gray-100">
                                                {order.items?.map((item, index) => (
                                                    <div key={`${order._id}-${item.product?._id || index}`} className="flex items-center gap-3 py-3">
                                                        <img src={item.product?.image?.[0] || assets.box_icon} alt={item.product?.name || 'Ordered product'} className="h-12 w-12 rounded-md border border-gray-100 bg-white object-contain p-1" />
                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-sm font-medium text-gray-800">{item.product?.name || 'Product'}</p>
                                                            <p className="mt-0.5 text-xs text-gray-500">Qty: {item.quantity || 1}</p>
                                                        </div>
                                                        <span className="text-sm text-gray-600">{currency}{Number((item.product?.offerPrice || 0) * (item.quantity || 1)).toFixed(2)}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {activeSection === 'profile' && (
                        <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm md:p-7">
                            <div className="mb-6 border-b border-gray-100 pb-4">
                                <h2 className="font-semibold text-gray-800">Edit profile</h2>
                                <p className="mt-1 text-sm text-gray-500">Update the name and email on your account.</p>
                            </div>
                            <form onSubmit={updateProfile} className="max-w-xl space-y-5">
                                <label className="block text-sm font-medium text-gray-700">Full name
                                    <input required value={profileValues.name} onChange={(event) => setProfile({ ...profileValues, name: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" />
                                </label>
                                <label className="block text-sm font-medium text-gray-700">Email address
                                    <input required type="email" value={profileValues.email} onChange={(event) => setProfile({ ...profileValues, email: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" />
                                </label>
                                <button disabled={isSaving} className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-dull disabled:cursor-wait disabled:opacity-60">{isSaving ? 'Saving...' : 'Save changes'}</button>
                            </form>
                        </section>
                    )}

                    {activeSection === 'password' && (
                        <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm md:p-7">
                            <div className="mb-6 border-b border-gray-100 pb-4">
                                <h2 className="font-semibold text-gray-800">Change password</h2>
                                <p className="mt-1 text-sm text-gray-500">Choose a new password with at least 8 characters.</p>
                            </div>
                            <form onSubmit={updatePassword} className="max-w-xl space-y-5">
                                <label className="block text-sm font-medium text-gray-700">Current password
                                    <input required type="password" autoComplete="current-password" value={passwordForm.currentPassword} onChange={(event) => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" />
                                </label>
                                <label className="block text-sm font-medium text-gray-700">New password
                                    <input required minLength={8} type="password" autoComplete="new-password" value={passwordForm.newPassword} onChange={(event) => setPasswordForm({ ...passwordForm, newPassword: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" />
                                </label>
                                <label className="block text-sm font-medium text-gray-700">Confirm new password
                                    <input required minLength={8} type="password" autoComplete="new-password" value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" />
                                </label>
                                <button disabled={isSaving} className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-dull disabled:cursor-wait disabled:opacity-60">{isSaving ? 'Updating...' : 'Update password'}</button>
                            </form>
                        </section>
                    )}
                </div>
            </div>
        </main>
    )
}

export default Dashboard