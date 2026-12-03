import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { useParams } from "react-router-dom";
import ProductCategory from "./ProductCategory";
import { Link } from "react-router-dom";
import { assets } from "../assets/assets";
import ProductCard from "../components/ProductCard";
const ProductDetails = () => {

    const {products,navigate,currency,addToCart} = useAppContext()
    const {id} =useParams()
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [thumbnail, setThumbnail] = useState(null);

   const product = products.find((item)=> item._id === id);
console.log("URL ID:", id, typeof id);
console.log("Products:", products);
console.log("Found Product:", product);

   useEffect(()=>{
    if(products.length > 0){
        let productsCopy = products.slice();
        productsCopy = productsCopy.filter((item)=> product.category === item.category)
        setRelatedProducts(productsCopy.slice(0,5))
    }
   },[products])

   useEffect(()=>{
    setThumbnail(product?.image[0] ? product.image[0] : null)
   },[product])

    return product && (
        <div className="mt-12 min-w-0">
            <p className="break-words">
                <Link to={"/"}>Home</Link> /
                <Link to={"/products"}> Products</Link> /
                <Link to={`/products/${product.category.toLowerCase()}`}> {product.category}</Link> /
                <span className="text-primary"> {product.name}</span>
            </p>

            <div className="mt-4 flex min-w-0 flex-col gap-8 md:flex-row md:gap-16">
                <div className="flex w-full min-w-0 gap-3 md:w-auto">
                    <div className="flex shrink-0 flex-col gap-3">
                        {product.image.map((image, index) => (
                            <div key={index} onClick={() => setThumbnail(image)} className="w-16 cursor-pointer overflow-hidden rounded border border-gray-500/30 sm:w-20 md:max-w-24" >
                                <img src={image} alt={`Thumbnail ${index + 1}`} />
                            </div>
                        ))}
                    </div>

                    <div className="aspect-square min-w-0 max-w-[25rem] flex-1 overflow-hidden rounded border border-gray-500/30 md:w-[25rem] md:flex-none">
                        <img src={thumbnail} alt="Selected product" className="w-full h-full object-cover" />
                    </div>
                </div>

                <div className="w-full min-w-0 text-sm md:w-1/2">
                    <h1 className="text-3xl font-medium">{product.name}</h1>

                    <div className="flex items-center gap-0.5 mt-1">
                        {Array(5).fill('').map((_, i) => (
                              <img src={i<4 ? assets.star_icon : assets.star_dull_icon} alt="" className="md:w-4 w-3.5"/>
                             
                        ))}
                        <p className="text-base ml-2">(4)</p>
                    </div>

                    <div className="mt-6">
                        <p className="text-gray-500/70 line-through">MRP: {currency}{product.price}</p>
                        <p className="text-2xl font-medium">MRP: {currency}{product.offerPrice}</p>
                        <span className="text-gray-500/70">(inclusive of all taxes)</span>
                    </div>

                    <p className="text-base font-medium mt-6">About Product</p>
                    <ul className="list-disc ml-4 text-gray-500/70">
                        {product.description.map((desc, index) => (
                            <li key={index}>{desc}</li>
                        ))}
                    </ul>

                    <div className="mt-10 flex flex-wrap items-center gap-3 text-base sm:flex-nowrap sm:gap-4">
                        <button  onClick={()=> addToCart(product._id)}  className="w-full py-3.5 cursor-pointer font-medium bg-gray-100 text-gray-800/80 hover:bg-gray-200 transition" >
                            Add to Cart
                        </button>
                        <button onClick={()=> {addToCart(product._id); navigate("/cart")}} className="w-full py-3.5 cursor-pointer font-medium bg-primary text-white hover:bg-primary-dull transition" >
                            Buy now
                        </button>
                    </div>
                </div>
            </div>
            {/*------- related products-------*/}
            <div className="flex flex-col items-center mt-20">
                <div className="flex flex-col items-center w-max">
                    <p className="text-3xl font-medium">Related Products</p>
                    <div className="w-20 h-0.5 bg-primary rounded-full mt-2"></div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-6 lg:grid-cols-5 mt-6 w-full">
                    {relatedProducts.filter((product)=>product.inStock).map((product, index)=>(
                        <ProductCard key={index} product={product}/>
                    ))}
                </div>
                <button  onClick={()=>{navigate('/products'); scrollTo(0,0)}} className="mx-auto cursor-pointer px-12 my-16 py-2.5 border rounded text-primary hover:bg-primary/10 transition">See More</button>

            </div>
        </div>
    );
};

export default ProductDetails