import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Dashboard from './Dashboard'

const mocks = vi.hoisted(() => ({ useAppContext: vi.fn() }))

vi.mock('../context/AppContext', () => ({ useAppContext: mocks.useAppContext }))

describe('Dashboard', () => {
    const navigate = vi.fn()
    const setUser = vi.fn()
    const clearCart = vi.fn()
    const post = vi.fn()
    const get = vi.fn()

    beforeEach(() => {
        navigate.mockReset()
        setUser.mockReset()
        clearCart.mockReset()
        post.mockReset()
        get.mockReset()
        get.mockResolvedValue({
            data: {
                success: true,
                orders: [{
                    _id: 'order-1234567',
                    amount: 12.5,
                    status: 'Delivered',
                    createdAt: '2026-11-18T12:00:00.000Z',
                    items: [{ product: { name: 'Fresh apples' }, quantity: 2 }],
                }],
            },
        })
        post.mockResolvedValue({ data: { success: true, message: 'Saved', user: { name: 'Taylor Green', email: 'taylor@example.com' } } })
        mocks.useAppContext.mockReturnValue({
            user: { name: 'Taylor Green', email: 'taylor@example.com' },
            axios: {
                post,
                get,
            },
            currency: '$',
            getCartCount: () => 3,
            navigate,
            setUser,
            clearCart,
            setShowUserLogin: vi.fn(),
        })
    })

    afterEach(cleanup)

    it('shows account metrics and recent orders from the user order endpoint', async () => {
        render(<MemoryRouter><Dashboard /></MemoryRouter>)

        expect(await screen.findByText('Fresh apples')).toBeInTheDocument()
        expect(screen.getByText('Welcome back, Taylor Green')).toBeInTheDocument()
        expect(within(screen.getByText('Total orders').closest('article')).getByText('1')).toBeInTheDocument()
        const summary = screen.getByRole('region', { name: 'Account summary' })
        expect(within(within(summary).getByText('Delivered').closest('article')).getByText('1')).toBeInTheDocument()
        expect(within(within(summary).getByText('Total spent').closest('article')).getByText('$12.50')).toBeInTheDocument()

        await userEvent.click(screen.getByRole('button', { name: 'View all' }))
        expect(screen.getByRole('heading', { name: 'My orders' })).toBeInTheDocument()
        expect(screen.getByText('Fresh apples')).toBeInTheDocument()
        expect(navigate).not.toHaveBeenCalledWith('/my-orders')
        expect(screen.queryByRole('button', { name: /my cart/i })).not.toBeInTheDocument()
    })

    it('saves profile changes from the account panel', async () => {
        const user = userEvent.setup()
        render(<MemoryRouter><Dashboard /></MemoryRouter>)

        await user.click(screen.getByRole('button', { name: 'Edit profile' }))
        const nameInput = screen.getByLabelText('Full name')
        await user.clear(nameInput)
        await user.type(nameInput, 'Taylor Fresh')
        await user.click(screen.getByRole('button', { name: 'Save changes' }))

        expect(post).toHaveBeenCalledWith('/api/user/update-profile', { name: 'Taylor Fresh', email: 'taylor@example.com' })
        expect(setUser).toHaveBeenCalledWith({ name: 'Taylor Green', email: 'taylor@example.com' })
    })

    it('changes the password from the account panel', async () => {
        const user = userEvent.setup()
        render(<MemoryRouter><Dashboard /></MemoryRouter>)

        await user.click(screen.getByRole('button', { name: 'Change password' }))
        await user.type(screen.getByLabelText('Current password'), 'old-password')
        await user.type(screen.getByLabelText('New password'), 'new-password')
        await user.type(screen.getByLabelText('Confirm new password'), 'new-password')
        await user.click(screen.getByRole('button', { name: 'Update password' }))

        expect(post).toHaveBeenCalledWith('/api/user/change-password', {
            currentPassword: 'old-password',
            newPassword: 'new-password',
        })
    })

    it('opens the orders canvas when the dashboard URL selects orders', async () => {
        render(<MemoryRouter initialEntries={['/dashboard?section=orders']}><Dashboard /></MemoryRouter>)

        expect(await screen.findByRole('heading', { name: 'My orders' })).toBeInTheDocument()
        expect(screen.getByRole('navigation', { name: 'Account navigation' })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /my orders.*1 orders/i })).toHaveAttribute('aria-current', 'page')
    })

    it('clears the active cart after a successful logout', async () => {
        get.mockResolvedValue({ data: { success: true, message: 'Logged Out', orders: [] } })
        render(<MemoryRouter><Dashboard /></MemoryRouter>)

        await userEvent.click(screen.getByRole('button', { name: 'Log out' }))

        expect(clearCart).toHaveBeenCalledOnce()
        expect(setUser).toHaveBeenCalledWith(null)
        expect(navigate).toHaveBeenCalledWith('/')
    })
})