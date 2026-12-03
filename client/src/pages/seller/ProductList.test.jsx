import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProductList from './ProductList'

const mocks = vi.hoisted(() => ({
    useAppContext: vi.fn(),
    toastSuccess: vi.fn(),
    toastError: vi.fn(),
}))

vi.mock('../../context/AppContext', () => ({ useAppContext: mocks.useAppContext }))
vi.mock('react-hot-toast', () => ({
    default: { success: mocks.toastSuccess, error: mocks.toastError },
}))

const product = {
    _id: 'product-1',
    name: 'Fresh apple',
    description: ['Crisp', 'Sweet'],
    category: 'Fruits',
    image: ['/apple.png'],
    price: 100,
    offerPrice: 80,
    inStock: true,
}

let appContext

beforeEach(() => {
    appContext = {
        products: [product],
        currency: '$',
        axios: { post: vi.fn() },
        fetchProducts: vi.fn().mockResolvedValue(undefined),
    }
    mocks.useAppContext.mockReturnValue(appContext)
})

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
})

describe('Seller ProductList', () => {
    it('updates product details from the edit form', async () => {
        const user = userEvent.setup()
        appContext.axios.post.mockResolvedValue({
            data: { success: true, message: 'Product Updated' },
        })
        render(<ProductList />)

        await user.click(screen.getByRole('button', { name: 'Edit Fresh apple' }))
        await user.clear(screen.getByRole('textbox', { name: 'Product Name' }))
        await user.type(screen.getByRole('textbox', { name: 'Product Name' }), 'Green apple')
        await user.click(screen.getByRole('button', { name: 'Save Changes' }))

        expect(appContext.axios.post).toHaveBeenCalledWith('/api/product/update', {
            id: 'product-1',
            name: 'Green apple',
            description: ['Crisp', 'Sweet'],
            category: 'Fruits',
            price: 100,
            offerPrice: 80,
        })
        expect(appContext.fetchProducts).toHaveBeenCalled()
        expect(mocks.toastSuccess).toHaveBeenCalledWith('Product Updated')
    })

    it('deletes a product only after confirmation', async () => {
        const user = userEvent.setup()
        const confirm = vi.fn(() => true)
        vi.stubGlobal('confirm', confirm)
        appContext.axios.post.mockResolvedValue({
            data: { success: true, message: 'Product Deleted' },
        })
        render(<ProductList />)

        await user.click(screen.getByRole('button', { name: 'Delete Fresh apple' }))

        expect(confirm).toHaveBeenCalled()
        expect(appContext.axios.post).toHaveBeenCalledWith('/api/product/delete', { id: 'product-1' })
        expect(appContext.fetchProducts).toHaveBeenCalled()
        expect(mocks.toastSuccess).toHaveBeenCalledWith('Product Deleted')
    })

    it('does not send a delete request when confirmation is declined', async () => {
        const user = userEvent.setup()
        vi.stubGlobal('confirm', vi.fn(() => false))
        render(<ProductList />)

        await user.click(screen.getByRole('button', { name: 'Delete Fresh apple' }))

        expect(appContext.axios.post).not.toHaveBeenCalled()
    })
})
