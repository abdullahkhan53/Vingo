import express from "express";
import isAuth from "../middlewares/isAuth.js";
import {placeOrder, getMyOrders, updateOrderStatus, getDeliveryBoyAssignments,
        getDeliveredOrdersByHour, acceptOrder, getCurrentOrder, getOrderById, 
        sendDeliveryOtp, verifyDeliveryOtp, verifyPayment }
        from "../controller/orderController.js";
const orderRouter = express.Router();

orderRouter.get("/my-orders", isAuth, getMyOrders)
orderRouter.get("/get-assignments", isAuth, getDeliveryBoyAssignments)
orderRouter.get("/get-current-order", isAuth, getCurrentOrder)
orderRouter.get("/get-todays-delivered-order-stats", isAuth, getDeliveredOrdersByHour)
orderRouter.post("/place-order",isAuth, placeOrder);
orderRouter.post("/verify-payment",isAuth, verifyPayment);
orderRouter.post("/send-delivery-otp", isAuth, sendDeliveryOtp)
orderRouter.post("/verify-delivery-otp", isAuth, verifyDeliveryOtp)
orderRouter.get("/get-order-by-id/:orderId", isAuth, getOrderById)
orderRouter.post("/accept-order/:assignmentId", isAuth, acceptOrder)
orderRouter.post("/update-status/:orderId/:shopId", isAuth, updateOrderStatus)

export default orderRouter;