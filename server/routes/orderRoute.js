import express from 'express';
import authUser from '../middlewares/authUser.js';
import {
  createRazorpayOrder,
  getAllOrders,
  getUserOrders,
  placeOrderCOD,
  verifyRazorpayPayment,
} from '../controllers/orderController.js';
import authSeller from '../middlewares/authSeller.js';

const orderRouter = express.Router();

orderRouter.post('/cod', authUser, placeOrderCOD)
orderRouter.post('/razorpay/order', authUser, createRazorpayOrder)
orderRouter.post('/razorpay/verify', authUser, verifyRazorpayPayment)
orderRouter.get('/user', authUser, getUserOrders)
orderRouter.get('/seller', authSeller, getAllOrders)

export default orderRouter;