import { useState } from 'react'
import toast from 'react-hot-toast'
import { categories } from '../../assets/assets'
import { useAppContext } from '../../context/AppContext'

const ProductList = () => {
    const {products, currency, axios, fetchProducts} = useAppContext();
    const [editingProduct, setEditingProduct] = useState(null)
    const [isSaving, setIsSaving] = useState(false)

    const toggleStock = async (id, inStock)=>{
        try {
            const { data } = await axios.post('/api/product/stock', {id, inStock});
            if (data.success){
                await fetchProducts();
                toast.success(data.message)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    const updateProduct = async (event) => {
        event.preventDefault()
        setIsSaving(true)
        try {
            const { data } = await axios.post('/api/product/update', {
                id: editingProduct._id,
                name: editingProduct.name,
                description: editingProduct.description.split('\n'),
                category: editingProduct.category,
                price: Number(editingProduct.price),
                offerPrice: Number(editingProduct.offerPrice),
            })
            if (data.success) {
                await fetchProducts()
                setEditingProduct(null)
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

    const deleteProduct = async (product) => {
        if (!window.confirm(`Delete "${product.name}"? This action cannot be undone.`)) return

        try {
            const { data } = await axios.post('/api/product/delete', { id: product._id })
            if (data.success) {
                await fetchProducts()
                toast.success(data.message)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }
    

  return (
    <div className="no-scrollbar flex-1 h-[95vh]overflow-y-scroll flex flex-col justify-between">
            <div className="w-full md:p-10 p-4">
                <h2 className="pb-4 text-lg font-medium">All Products</h2>
                <div className="flex flex-col items-center max-w-4xl w-full overflow-hidden rounded-md bg-white border border-gray-500/20">
                    <table className="md:table-auto table-fixed w-full overflow-hidden">
                        <thead className="text-gray-900 text-sm text-left">
                            <tr>
                                <th className="px-4 py-3 font-semibold truncate">Product</th>
                                <th className="px-4 py-3 font-semibold truncate">Category</th>
                                <th className="px-4 py-3 font-semibold truncate hidden md:block">Selling Price</th>
                                <th className="px-4 py-3 font-semibold truncate">In Stock</th>
                                <th className="px-4 py-3 font-semibold truncate">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm text-gray-500">
                            {products.map((product) => (
                                <tr key={product._id} className="border-t border-gray-500/20">
                                    <td className="md:px-4 pl-2 md:pl-4 py-3 flex items-center space-x-3 truncate">
                                        <div className="border border-gray-300 rounded overflow-hidden">
                                            <img src={product.image[0]} alt="Product" className="w-16" />
                                        </div>
                                        <span className="truncate max-sm:hidden w-full">{product.name}</span>
                                    </td>
                                    <td className="px-4 py-3">{product.category}</td>
                                    <td className="px-4 py-3 max-sm:hidden">{currency}{product.offerPrice}</td>
                                    <td className="px-4 py-3">
                                        <label className="relative inline-flex items-center cursor-pointer text-gray-900 gap-3">
                                            <input onClick={()=> toggleStock(product._id, !product.inStock)} checked={product.inStock} type="checkbox" className="sr-only peer"/>
                                            <div className="w-12 h-7 bg-slate-300 rounded-full peer peer-checked:bg-blue-600 transition-colors duration-200"></div>
                                            <span className="dot absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5"></span>
                                        </label>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setEditingProduct({
                                                    ...product,
                                                    description: Array.isArray(product.description)
                                                        ? product.description.join('\n')
                                                        : product.description || '',
                                                })}
                                                className="text-blue-600 hover:underline"
                                                aria-label={`Edit ${product.name}`}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => deleteProduct(product)}
                                                className="text-red-600 hover:underline"
                                                aria-label={`Delete ${product.name}`}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {editingProduct && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <form
                        onSubmit={updateProduct}
                        className="w-full max-w-lg space-y-4 rounded-lg bg-white p-6 shadow-xl"
                        aria-label="Edit product"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold">Edit Product</h3>
                            <button
                                type="button"
                                onClick={() => setEditingProduct(null)}
                                className="text-gray-500 hover:text-gray-800"
                                aria-label="Close edit form"
                            >
                                &times;
                            </button>
                        </div>
                        <label className="flex flex-col gap-1">
                            <span className="font-medium">Product Name</span>
                            <input
                                required
                                value={editingProduct.name}
                                onChange={(event) => setEditingProduct({ ...editingProduct, name: event.target.value })}
                                className="rounded border border-gray-300 px-3 py-2"
                            />
                        </label>
                        <label className="flex flex-col gap-1">
                            <span className="font-medium">Description</span>
                            <textarea
                                value={editingProduct.description}
                                onChange={(event) => setEditingProduct({ ...editingProduct, description: event.target.value })}
                                rows={4}
                                className="resize-none rounded border border-gray-300 px-3 py-2"
                            />
                        </label>
                        <label className="flex flex-col gap-1">
                            <span className="font-medium">Category</span>
                            <select
                                required
                                value={editingProduct.category}
                                onChange={(event) => setEditingProduct({ ...editingProduct, category: event.target.value })}
                                className="rounded border border-gray-300 px-3 py-2"
                            >
                                <option value="">Select Category</option>
                                {categories.map((category) => (
                                    <option key={category.path} value={category.path}>{category.path}</option>
                                ))}
                                {!categories.some((category) => category.path === editingProduct.category) && (
                                    <option value={editingProduct.category}>{editingProduct.category}</option>
                                )}
                            </select>
                        </label>
                        <div className="flex gap-4">
                            <label className="flex flex-1 flex-col gap-1">
                                <span className="font-medium">Product Price</span>
                                <input
                                    required
                                    min="0"
                                    step="any"
                                    type="number"
                                    value={editingProduct.price}
                                    onChange={(event) => setEditingProduct({ ...editingProduct, price: event.target.value })}
                                    className="min-w-0 rounded border border-gray-300 px-3 py-2"
                                />
                            </label>
                            <label className="flex flex-1 flex-col gap-1">
                                <span className="font-medium">Offer Price</span>
                                <input
                                    required
                                    min="0"
                                    step="any"
                                    type="number"
                                    value={editingProduct.offerPrice}
                                    onChange={(event) => setEditingProduct({ ...editingProduct, offerPrice: event.target.value })}
                                    className="min-w-0 rounded border border-gray-300 px-3 py-2"
                                />
                            </label>
                        </div>
                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setEditingProduct(null)}
                                className="rounded border border-gray-300 px-4 py-2"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="rounded bg-primary px-4 py-2 text-white disabled:opacity-60"
                            >
                                {isSaving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
  )
}

export default ProductList