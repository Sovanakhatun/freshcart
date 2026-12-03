import Razorpay from "razorpay";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import Address from "../models/Address.js";
import { sendOrderConfirmationEmail } from '../configs/mailer.js';
import { verifyRazorpaySignature } from "../utils/razorpaySignature.js";

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials are not configured");
  }
  if (!keyId.startsWith("rzp_test_")) {
    throw new Error("Razorpay test mode requires a test key ID");
  }

  return {
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
    keySecret,
  };
};

const getValidatedOrder = async (userId, items, address) => {
  if (!userId || !address || !Array.isArray(items) || items.length === 0 ||
    items.some((item) => !item?.product || !Number.isInteger(item.quantity) || item.quantity < 1)) {
    return { error: "Invalid data" };
  }

  const deliveryAddress = await Address.findOne({ _id: address, userId });
  if (!deliveryAddress) {
    return { error: "Invalid delivery address" };
  }

  let amount = 0;
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) {
      return { error: "Product not found" };
    }
    amount += product.offerPrice * item.quantity;
  }

  amount += Math.floor(amount * 0.02);
  return { amount };
};

const sendOrderConfirmation = async (orderId, userId) => {
  try {
    const [user, orderWithProducts] = await Promise.all([
      User.findById(userId).select('name email'),
      Order.findById(orderId).populate('items.product'),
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
};

// Place Order COD : /api/order/cod
export const placeOrderCOD = async (req, res)=>{
  try {
    const userId = req.userId;
    const { items, address } = req.body || {};

    const orderDetails = await getValidatedOrder(userId, items, address);
    if (orderDetails.error) {
      return res.json({ success: false, message: orderDetails.error });
    }

    const order = await Order.create({
      userId,
      items,
      amount: orderDetails.amount,
      address,
      paymentType: "COD",
    });

    await sendOrderConfirmation(order._id, userId);

    return res.json({success: true, message: "Order Placed Successfully" })
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
}

// Create an unpaid order before opening Razorpay Checkout.
export const createRazorpayOrder = async (req, res) => {
  try {
    const userId = req.userId;
    const { items, address } = req.body || {};
    const orderDetails = await getValidatedOrder(userId, items, address);
    if (orderDetails.error) {
      return res.json({ success: false, message: orderDetails.error });
    }

    const { client, keyId } = getRazorpayClient();
    const order = new Order({
      userId,
      items,
      amount: orderDetails.amount,
      address,
      paymentType: "Online",
    });
    const paymentOrder = await client.orders.create({
      amount: Math.round(orderDetails.amount * 100),
      currency: "INR",
      receipt: String(order._id),
    });

    order.razorpayOrderId = paymentOrder.id;
    await order.save();

    return res.json({
      success: true,
      keyId,
      order: {
        id: paymentOrder.id,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
      },
    });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

// Verify the Checkout signature before marking an online order as paid.
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: razorpaySignature,
    } = req.body || {};

    if (
      typeof razorpayOrderId !== "string" ||
      typeof razorpayPaymentId !== "string" ||
      typeof razorpaySignature !== "string" ||
      !/^[a-f\d]{64}$/i.test(razorpaySignature)
    ) {
      return res.status(400).json({ success: false, message: "Invalid payment verification data" });
    }

    const order = await Order.findOne({
      userId: req.userId,
      razorpayOrderId,
      paymentType: "Online",
    });
    if (!order) {
      return res.status(404).json({ success: false, message: "Payment order not found" });
    }

    const { keySecret } = getRazorpayClient();
    if (!verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      keySecret,
    )) {
      return res.status(400).json({ success: false, message: "Payment signature verification failed" });
    }

    if (order.isPaid) {
      if (order.razorpayPaymentId !== razorpayPaymentId) {
        return res.status(409).json({ success: false, message: "Order is already paid" });
      }
      return res.json({ success: true, message: "Payment already verified" });
    }

    const paidOrder = await Order.findOneAndUpdate(
      { _id: order._id, isPaid: false },
      { $set: { isPaid: true, razorpayPaymentId } },
      { new: true },
    );
    if (!paidOrder) {
      const currentOrder = await Order.findById(order._id);
      if (currentOrder?.isPaid && currentOrder.razorpayPaymentId === razorpayPaymentId) {
        return res.json({ success: true, message: "Payment already verified" });
      }
      return res.status(409).json({ success: false, message: "Order is already paid" });
    }

    await sendOrderConfirmation(paidOrder._id, req.userId);

    return res.json({ success: true, message: "Payment verified and order placed" });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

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