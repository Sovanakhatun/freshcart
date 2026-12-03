import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { categories, features, footerLinks } from '../assets/assets'
import MainBanner from './MainBanner'
import BottomBanner from './BottomBanner'
import BestSeller from './BestSeller'
import Categories from './Categories'
import Footer from './Footer'
import Login from './Login'
import Navbar from './Navbar'
import NewsLetter from './NewsLetter'
import Contact from '../pages/Contact'
import ProductCard from './ProductCard'
import SellerLogin from './seller/SellerLogin'
import ProductCategory from '../pages/ProductCategory'

const mocks = vi.hoisted(() => ({
    useAppContext: vi.fn(),
    toastSuccess: vi.fn(),
    toastError: vi.fn(),
}))

vi.mock('../context/AppContext', () => ({ useAppContext: mocks.useAppContext }))
vi.mock('react-hot-toast', () => ({
    default: { success: mocks.toastSuccess, error: mocks.toastError },
}))

const makeProduct = (id, overrides = {}) => ({
    _id: id,
    name: `Product ${id}`,
    category: 'Fruit',
    image: ['/fruit.png'],
    price: 4,
    offerPrice: 3,
    inStock: true,
    ...overrides,
})

let appContext

beforeEach(() => {
    appContext = {
        currency: '$',
        products: [],
        cartItems: {},
        user: null,
        isSeller: false,
        searchQuery: '',
        navigate: vi.fn(),
        setUser: vi.fn(),
        clearCart: vi.fn(),
        setIsSeller: vi.fn(),
        setShowUserLogin: vi.fn(),
        setSearchQuery: vi.fn(),
        addToCart: vi.fn(),
        removeFromCart: vi.fn(),
        getCartCount: vi.fn(() => 2),
        fetchUser: vi.fn().mockResolvedValue(undefined),
        axios: { get: vi.fn(), post: vi.fn() },
    }
    mocks.useAppContext.mockReturnValue(appContext)
    vi.stubGlobal('scrollTo', vi.fn())
})

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
})

describe('MainBanner', () => {
    it('shows the main message and links to products', () => {
        render(<MemoryRouter><MainBanner /></MemoryRouter>)

        expect(screen.getByRole('heading', { name: /freshness you can trust/i })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: /shop now/i })).toHaveAttribute('href', '/products')
        expect(screen.getByRole('link', { name: /explore deals/i })).toHaveAttribute('href', '/products')
    })
})

describe('BottomBanner', () => {
    it('renders the store features and responsive banner images', () => {
        render(<BottomBanner />)

        expect(screen.getByRole('heading', { name: /why we are the best/i })).toBeInTheDocument()
        for (const feature of features) {
            expect(screen.getByText(feature.title)).toBeInTheDocument()
            expect(screen.getByText(feature.description)).toBeInTheDocument()
        }
        expect(screen.getAllByAltText('banner')).toHaveLength(2)
    })
})

describe('BestSeller', () => {
    it('shows only the first five in-stock products', () => {
        appContext.products = [
            ...Array.from({ length: 6 }, (_, index) => makeProduct(`available-${index + 1}`)),
            makeProduct('unavailable', { inStock: false }),
        ]
        render(<BestSeller />)

        expect(screen.getByText('Best Sellers')).toBeInTheDocument()
        expect(screen.getByAltText('Product available-1')).toBeInTheDocument()
        expect(screen.getByAltText('Product available-5')).toBeInTheDocument()
        expect(screen.queryByAltText('Product available-6')).not.toBeInTheDocument()
        expect(screen.queryByAltText('Product unavailable')).not.toBeInTheDocument()
    })
})

describe('ProductCategory', () => {
    it('does not show out-of-stock products', () => {
        appContext.products = [
            makeProduct('available-apple', { name: 'Available apple' }),
            makeProduct('unavailable-apple', { name: 'Out-of-stock apple', inStock: false }),
        ]
        render(
            <MemoryRouter initialEntries={['/products/fruit']}>
                <Routes>
                    <Route path="/products/:category" element={<ProductCategory />} />
                </Routes>
            </MemoryRouter>
        )

        expect(screen.getByText('Available apple')).toBeInTheDocument()
        expect(screen.queryByText('Out-of-stock apple')).not.toBeInTheDocument()
    })
})

describe('Categories', () => {
    it('renders categories and navigates to the selected category', async () => {
        const user = userEvent.setup()
        render(<Categories />)

        expect(screen.getByText('Categories')).toBeInTheDocument()
        expect(screen.getAllByRole('img')).toHaveLength(categories.length)
        await user.click(screen.getByText(categories[0].text))

        expect(appContext.navigate).toHaveBeenCalledWith(`/products/${categories[0].path.toLowerCase()}`)
        expect(globalThis.scrollTo).toHaveBeenCalledWith(0, 0)
    })
})

describe('Footer', () => {
    it('renders all footer sections, links, and the current year', () => {
        render(<Footer />)

        for (const section of footerLinks) {
            const sectionElement = screen.getByRole('heading', { name: section.title }).parentElement
            for (const link of section.links) {
                expect(within(sectionElement).getByRole('link', { name: link.text })).toHaveAttribute('href', link.url)
            }
        }
        expect(screen.getByText(new RegExp(`Copyright ${new Date().getFullYear()}`))).toBeInTheDocument()
    })
})

describe('Login', () => {
    it('submits user credentials and completes the login flow', async () => {
        const user = userEvent.setup()
        appContext.axios.post.mockResolvedValue({
            data: { success: true, user: { _id: 'user-1' }, message: 'Welcome' },
        })
        render(<Login />)

        const inputs = screen.getAllByPlaceholderText('type here')
        await user.type(inputs[0], 'shopper@example.com')
        await user.type(inputs[1], 'secure-password')
        await user.click(screen.getByRole('button', { name: 'Login' }))

        expect(appContext.axios.post).toHaveBeenCalledWith('/api/user/login', {
            name: '',
            email: 'shopper@example.com',
            password: 'secure-password',
        })
        expect(appContext.setUser).toHaveBeenCalledWith({ _id: 'user-1' })
        expect(appContext.fetchUser).toHaveBeenCalled()
        expect(appContext.navigate).toHaveBeenCalledWith('/')
        expect(appContext.setShowUserLogin).toHaveBeenCalledWith(false)
    })

    it('switches between login and registration fields', async () => {
        const user = userEvent.setup()
        render(<Login />)

        await user.click(screen.getByText('click here'))

        expect(screen.getByText('Sign Up')).toBeInTheDocument()
        expect(screen.getByText('Name')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Create Account' })).toBeInTheDocument()
    })
})

describe('Navbar', () => {
    it('shows navigation, cart quantity, and opens the login dialog', async () => {
        const user = userEvent.setup()
        render(<MemoryRouter><Navbar /></MemoryRouter>)

        expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
        expect(screen.getByRole('link', { name: 'All Product' })).toHaveAttribute('href', '/products')
        expect(screen.getAllByText('2')).toHaveLength(2)
        await user.click(screen.getByRole('button', { name: 'Login' }))

        expect(appContext.setShowUserLogin).toHaveBeenCalledWith(true)
    })

    it('updates the product search query', async () => {
        const user = userEvent.setup()
        render(<MemoryRouter><Navbar /></MemoryRouter>)

        await user.type(screen.getByPlaceholderText('Search products'), 'apple')

        expect(appContext.setSearchQuery).toHaveBeenLastCalledWith('apple')
    })

    it('opens mobile search and account actions from the top bar', async () => {
        const user = userEvent.setup()
        render(<MemoryRouter><Navbar /></MemoryRouter>)

        await user.click(screen.getByRole('button', { name: 'Search products' }))
        fireEvent.change(screen.getByRole('searchbox', { name: 'Search products' }), { target: { value: 'apple' } })
        expect(appContext.setSearchQuery).toHaveBeenLastCalledWith('apple')

        await user.click(screen.getByRole('button', { name: 'Sign in or register' }))
        expect(appContext.setShowUserLogin).toHaveBeenCalledWith(true)
    })

    it('navigates to Dashboard from the desktop profile icon without a dropdown', async () => {
        const user = userEvent.setup()
        appContext.user = { _id: 'user-1' }
        render(
            <MemoryRouter>
                <Navbar />
                <Routes>
                    <Route path="/dashboard" element={<p>Dashboard page</p>} />
                </Routes>
            </MemoryRouter>
        )

        const profileLink = screen.getByRole('link', { name: 'Dashboard' })
        expect(profileLink).toHaveAttribute('href', '/dashboard')
        expect(screen.queryByText('My Orders')).not.toBeInTheDocument()
        expect(screen.queryByText('Logout')).not.toBeInTheDocument()

        await user.click(profileLink)
        expect(screen.getByText('Dashboard page')).toBeInTheDocument()
    })

    it('shows categorized mobile navigation and closes it after a link is selected', async () => {
        const user = userEvent.setup()
        render(<MemoryRouter><Navbar /></MemoryRouter>)

        await user.click(screen.getByRole('button', { name: 'Open menu' }))
        const menu = screen.getByRole('navigation', { name: 'Mobile navigation' })
        expect(within(menu).getByRole('heading', { name: 'Shop' })).toBeInTheDocument()
        expect(within(menu).getByRole('heading', { name: 'Discover' })).toBeInTheDocument()
        expect(within(menu).getByRole('heading', { name: 'Account' })).toBeInTheDocument()
        expect(within(menu).getByRole('heading', { name: 'Your cart' })).toBeInTheDocument()
        expect(within(menu).getByRole('link', { name: 'Fresh Fruits' })).toHaveAttribute('href', '/products/fruits')

        await user.click(within(menu).getByRole('link', { name: 'Fresh Fruits' }))
        expect(screen.queryByRole('navigation', { name: 'Mobile navigation' })).not.toBeInTheDocument()
    })

    it('clears the active cart after a successful logout', async () => {
        const user = userEvent.setup()
        appContext.user = { _id: 'user-1' }
        appContext.axios.get.mockResolvedValue({
            data: { success: true, message: 'Logged Out' },
        })
        render(<MemoryRouter><Navbar /></MemoryRouter>)

        await user.click(screen.getByRole('button', { name: 'Open menu' }))
        await user.click(screen.getByRole('button', { name: 'Log out' }))

        expect(appContext.clearCart).toHaveBeenCalledOnce()
        expect(appContext.setUser).toHaveBeenCalledWith(null)
        expect(appContext.navigate).toHaveBeenCalledWith('/')
    })
})

describe('NewsLetter', () => {
    it('renders a required email field and subscription action', () => {
        render(<NewsLetter />)

        expect(screen.getByRole('heading', { name: 'Never Miss a Deal!' })).toBeInTheDocument()
        expect(screen.getByPlaceholderText('Enter your email id')).toBeRequired()
        expect(screen.getByRole('button', { name: 'Subscribe' })).toHaveAttribute('type', 'submit')
    })
})

describe('Contact', () => {
    it('saves a contact message and shows success after submission', async () => {
        const user = userEvent.setup()
        appContext.axios.post.mockResolvedValue({
            data: { success: true, message: 'Your message has been received.' },
        })
        render(<MemoryRouter><Contact /></MemoryRouter>)

        await user.type(screen.getByLabelText('Full name'), 'Taylor Green')
        await user.type(screen.getByLabelText('Email address'), 'taylor@example.com')
        await user.selectOptions(screen.getByLabelText('What can we help with?'), 'Order support')
        await user.type(screen.getByLabelText('Your message'), 'I need help with my order.')
        await user.click(screen.getByRole('button', { name: /send message/i }))

        expect(appContext.axios.post).toHaveBeenCalledWith('/api/contact/message', {
            name: 'Taylor Green',
            email: 'taylor@example.com',
            subject: 'Order support',
            message: 'I need help with my order.',
        })
        expect(mocks.toastSuccess).toHaveBeenCalledWith('Your message has been received.')
        expect(screen.getByLabelText('Full name')).toHaveValue('')
    })

    it('shows an error when the contact message cannot be saved', async () => {
        const user = userEvent.setup()
        appContext.axios.post.mockRejectedValue({
            response: { data: { message: 'Unable to send your message right now.' } },
        })
        render(<MemoryRouter><Contact /></MemoryRouter>)

        await user.type(screen.getByLabelText('Full name'), 'Taylor Green')
        await user.type(screen.getByLabelText('Email address'), 'taylor@example.com')
        await user.selectOptions(screen.getByLabelText('What can we help with?'), 'Order support')
        await user.type(screen.getByLabelText('Your message'), 'I need help with my order.')
        await user.click(screen.getByRole('button', { name: /send message/i }))

        expect(mocks.toastError).toHaveBeenCalledWith('Unable to send your message right now.')
    })
})

describe('ProductCard', () => {
    it('adds an item to the cart without opening product details', async () => {
        const user = userEvent.setup()
        const product = makeProduct('apple', { name: 'Fresh apple' })
        render(<ProductCard product={product} />)

        await user.click(screen.getByRole('button', { name: /add/i }))

        expect(appContext.addToCart).toHaveBeenCalledWith('apple')
        expect(appContext.navigate).not.toHaveBeenCalled()
    })

    it('renders quantity controls for an item already in the cart', async () => {
        const user = userEvent.setup()
        appContext.cartItems = { apple: 2 }
        render(<ProductCard product={makeProduct('apple', { name: 'Fresh apple' })} />)

        const quantity = screen.getByText('2')
        const controls = quantity.parentElement
        await user.click(within(controls).getByRole('button', { name: '+' }))
        await user.click(within(controls).getByRole('button', { name: '-' }))

        expect(appContext.addToCart).toHaveBeenCalledWith('apple')
        expect(appContext.removeFromCart).toHaveBeenCalledWith('apple')
    })
})

describe('SellerLogin', () => {
    it('submits seller credentials and navigates on success', async () => {
        const user = userEvent.setup()
        appContext.axios.post.mockResolvedValue({ data: { success: true } })
        render(<SellerLogin />)

        await user.type(screen.getByPlaceholderText('Enter your email'), 'seller@example.com')
        await user.type(screen.getByPlaceholderText('Enter your password'), 'seller-password')
        await user.click(screen.getByRole('button', { name: 'Login' }))

        expect(appContext.axios.post).toHaveBeenCalledWith('/api/seller/login', {
            email: 'seller@example.com',
            password: 'seller-password',
        })
        expect(appContext.setIsSeller).toHaveBeenCalledWith(true)
        expect(appContext.navigate).toHaveBeenCalledWith('/seller')
    })
})