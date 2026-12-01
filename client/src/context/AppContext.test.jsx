import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import { AppContextProvider } from './AppContext'

vi.mock('axios', () => ({
    default: { defaults: {}, get: vi.fn(), post: vi.fn() },
}))

vi.mock('react-hot-toast', () => ({
    default: { error: vi.fn(), success: vi.fn() },
}))

afterEach(() => {
    cleanup()
    vi.clearAllMocks()
})

describe('AppContext authentication status', () => {
    it('does not show an error toast when the user is logged out', async () => {
        axios.get.mockImplementation((path) => {
            if (path === '/api/product/list') {
                return Promise.resolve({ data: { success: true, products: [] } })
            }
            return Promise.reject({ response: { status: 401 }, message: 'Not Authorized' })
        })

        render(
            <MemoryRouter>
                <AppContextProvider><div /></AppContextProvider>
            </MemoryRouter>,
        )

        await waitFor(() => expect(axios.get).toHaveBeenCalledTimes(3))
        expect(toast.error).not.toHaveBeenCalled()
    })

    it('still reports unexpected authentication request failures', async () => {
        axios.get.mockImplementation((path) => {
            if (path === '/api/product/list' || path === '/api/seller/is-auth') {
                return Promise.resolve({ data: { success: true, products: [] } })
            }
            return Promise.reject(new Error('Network unavailable'))
        })

        render(
            <MemoryRouter>
                <AppContextProvider><div /></AppContextProvider>
            </MemoryRouter>,
        )

        await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Network unavailable'))
    })
})
