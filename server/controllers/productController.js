import { v2 as cloudinary } from "cloudinary"
import Product from "../models/Product.js"

// Add Product : /api/product/add
export const addProduct = async (req, res)=>{
  console.log("Reached addProduct controller!");
  let stage = "parse product data";
  try {
    let productData = JSON.parse(req.body.productData)
    console.log("Product Data parsed successfully:", productData);
    const images = req.files ?? [];
    if (images.length === 0) {
      return res.status(400).json({ success: false, message: "At least one product image is required" });
    }
    console.log("Upload images files:", images);
    stage = "upload product image to Cloudinary";
    let imagesUrl = await Promise.all(
      images.map(async (item)=>{
        let result = await cloudinary.uploader.upload(item.path,
        {resource_type: 'image'});
        return result.secure_url
      })
    );
    console.log("Cloudinary Image URLs:", imagesUrl);
    stage = "save product to MongoDB";
    await Product.create({...productData, image: imagesUrl})

    res.json({success: true, message: "Product Added"})

  } catch (error) {
    console.error(`Error during ${stage}:`, error);
    res.status(500).json({ success: false, stage, message: error.message })
  }
}

// Get Product : /api/product/list
export const productList = async (req, res) => {
  try {
    const products = await Product.find({})
    res.json({success: true, products})
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message })
  }
}

// Get single Product : /api/product/id
export const productById = async (req, res) => {
  try {
    const { id } = req.body
    const product = await Product.findById(id)
    res.json({success: true, product})
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message })
  }
}

// Change Product inStock : /api/product/stock
export const changeStock = async (req, res) => {
  try {
    const { id, inStock } = req.body
    await Product.findByIdAndUpdate(id, {inStock})
    res.json({success: true, message: "Stock Updated"})
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message })
  }
}