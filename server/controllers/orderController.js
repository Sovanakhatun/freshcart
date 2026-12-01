import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import Address from "../models/Address.js";
import { sendOrderConfirmationEmail } from '../configs/mailer.js';

// Place Order COD : /api/order/cod
export const placeOrderCOD = async (req, res)=>{
  try {
    const userId = req.userId;
    const { items, address } = req.body || {};

    if (!userId || !address || !Array.isArray(items) || items.length === 0 ||
      items.some((item) => !item?.product || !Number.isInteger(item.quantity) || item.quantity < 1)) {
      return res.json({success: false, message: "Invalid data"})
    }

    const deliveryAddress = await Address.findOne({_id: address, userId})
    if (!deliveryAddress) {
      return res.json({success: false, message: "Invalid delivery address"})
    }

    let amount = 0
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.json({success: false, message: "Product not found"})
      }
      amount += product.offerPrice * item.quantity
    }

    // Add Tax Charge (2%)
    amount += Math.floor(amount * 0.02);

    const order = await Order.create({
      userId,
      items,
      amount,
      address,
      paymentType: "COD",
    });

    try {
      const [user, orderWithProducts] = await Promise.all([
        User.findById(userId).select('name email'),
        Order.findById(order._id).populate('items.product'),
      ]);

      if (user?.email && orderWithProducts) {
        await sendOrderConfirmationEmail({
          name: user.name,
          email: user.email,
          order: orderWithProducts,
        });
      }
    } catch (emailError) {
      console.error('Order confirmation email failed:', emailError.message);
    }

    return res.json({success: true, message: "Order Placed Successfully" })
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
}

// Get Orders by User ID : /api/order/user
export const getUserOrders = async (req, res)=>{
  try {
    const userId = req.userId || req.body?.userId;
    if (!userId) {
      return res.json({ success: false, message: "Not Authorized" });
    }

    const orders = await Order.find({
      userId,
      $or: [{paymentType: "COD"}, {isPaid: true}]
    }).populate("items.product address").sort({createdAt: -1});
    res.json({ success: true, orders });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
}


// Get All Orders ( for seller / admin) : /api/order/seller
export const getAllOrders = async (req, res)=>{
  try {
    const orders = await Order.find({
      $or: [{paymentType: "COD"}, {isPaid: true}]
    }).populate("items.product address").sort({createdAt: -1});
    res.json({ success: true, orders });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
}