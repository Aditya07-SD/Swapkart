import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from 'stripe';
import razorpay from 'razorpay'


// global variables
const currency = 'inr'
const deliveryCharge = 10
const EXCHANGE_WINDOW_MS = 3 * 60 * 60 * 1000 // 3 hours — change here if the policy changes

// gateway initialize
// creating a Stripe instance (object) - Create payments, Handle webhooks, Manage customers, Process refunds
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

const razorpayInstance = new razorpay({
    key_id : process.env.RAZORPAY_KEY_ID,
    key_secret : process.env.RAZORPAY_KEY_SECRET
})

// Placing orders using COD Method
const placeOrder = async (req,res) => {
    try {
        const { userId, items, amount, address} = req.body;
        // console.log("abhi placeorder controllers : ",req.body)

        const orderData = {
            userId,
            items,
            address,
            amount,
            paymentMethod: "COD",
            payment: false,
            date: Date.now(),
            exchangeWindowExpiresAt: Date.now() + EXCHANGE_WINDOW_MS
        }
        const newOrder = new orderModel(orderData)
        await newOrder.save()  //order will be saved in  database

        await userModel.findByIdAndUpdate(userId,{cartData:{}})//since order is placed we now not need to store that item in cart 

        res.json({success:true,message:"Order Placed"})

    } catch (error) {
        console.log(error)
        res.json({success:false,message:error.message})
    }
}

// Placing orders using Stripe Method
const placeOrderStripe = async (req,res) =>{
        try {
            const { userId, items, amount, address} = req.body;
            const { origin } = req.headers; // origin = frontend URL (like http://localhost:5173), Used to redirect after payment

            const orderData = {
                userId,
                items,
                address,
                amount,
                paymentMethod: "Stripe",
                payment: false,
                date: Date.now(),
                exchangeWindowExpiresAt: Date.now() + EXCHANGE_WINDOW_MS
            }

            const newOrder = new orderModel(orderData)
            await newOrder.save()  // Save order before payment, So you can track it even if payment fails

            // Convert Items to Stripe Format, Stripe needs a specific format → line_items
            const line_items = items.map((item)=>({
                price_data: {
                    currency:currency,
                    product_data: {
                        name: item.name
                    },
                    unit_amount: item.price * 100 // Stripe uses smallest currency unit, convert rupees into paise
                },
                quantity: item.quantity
            }))

            line_items.push({
                price_data: {
                    currency:currency,
                    product_data: {
                        name: 'Delivery Charges'
                    },
                    unit_amount: deliveryCharge * 100  
                },
                quantity: 1
            })

            // Create Stripe Checkout Session, This generates a payment page URL
            const session = await stripe.checkout.sessions.create({
                success_url: `${origin}/verify?success=true&orderId=${newOrder._id}`, //orderId - Which order to show confirmation for
                cancel_url: `${origin}/verify?success=false&orderId=${newOrder._id}`,
                line_items,
                mode: 'payment'
            })
            res.json({success:true,session_url:session.url})
        } catch (error) {
            console.log(error)
            res.json({success:false,message:error.message})
        }
}

// Verify Stripe
const verifyStripe = async(req,res)=>{
    const {orderId,success,userId} = req.body

    try {

        if(success === "true"){
            await orderModel.findByIdAndUpdate(orderId, {payment:true})
            await userModel.findByIdAndUpdate(userId, {cartData:{}})
            res.json({success: true})
        }else{
            await orderModel.findByIdAndDelete(orderId)
            res.json({success:false})
        }

    } catch (error) {
        console.log(error)
        res.json({success:false,message:error.message})
    }
}

// Placing orders using Razorpay Method
const placeOrderRazorpay = async (req,res)=>{
        try {
            const { userId, items, amount, address} = req.body;
            
            const orderData = {
                userId,
                items,
                address,
                amount,
                paymentMethod: "Razorpay",
                payment: false,
                date: Date.now(),
                exchangeWindowExpiresAt: Date.now() + EXCHANGE_WINDOW_MS
            }
            const newOrder = new orderModel(orderData)
            await newOrder.save() 

            const options = {
                amount: amount * 100,
                currency: currency.toUpperCase(),
                receipt: newOrder._id.toString()
            }

            // You are calling Razorpay API to create a new order
            razorpayInstance.orders.create(options,(error,order)=>{
                if(error){
                    console.log(error)
                    return res.json({success:false,message:error})
                }
                res.json({success:true,order})  // returns order.id, amount, currency
            })

        } catch (error) {
            console.log(error)
            res.json({success:false,message:error.message})
        }
}

// verify razorPay payment
const verifyRazorpay = async (req,res) =>{
    try {
        const { userId, razorpay_order_id } = req.body
        const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id) // This calls Razorpay server and gets: order status, amount,payment status (partially useful) 
        if(orderInfo.status === 'paid'){
            await orderModel.findByIdAndUpdate(orderInfo.receipt,{payment:true});
            await userModel.findByIdAndUpdate(userId,{cartData:{}})
            res.json({ success: true, message: "Payment Successful"})
        }else{
            res.json({success: false, message: 'Payment Failed'});
        }
    } catch (error) {
        console.log(error)
        res.json({success:false,message:error.message})
    }
}

// All Orders data for Admin Panel
const allOrders = async (req,res)=>{
        try {
            const orders = await orderModel.find({})  //  all orders from all users
            res.json({success:true,orders})
        } catch (error) {
            console.log(error)
            res.json({success:false,message:error.message})
        }
}


// User Order Data For Frontend
const userOrders = async (req,res)=>{
        try {
            const {userId} = req.body
            const orders = await orderModel.find({userId})  // all the items related with this userId
            res.json({success:true,orders})
        } catch (error) {
            console.log(error)
            res.json({success:false,message:error.message})
        }
}


// update order status from  Admin Panel
const updateStatus = async (req,res)=>{
        try {
            const { orderId, status}  = req.body;

            // Guard-rail: don't let an order be advanced through shipping stages
            // while it's still inside the customer's exchange window.
            const order = await orderModel.findById(orderId)
            if(!order){
                return res.json({success:false,message:'Order not found'})
            }
            if(!order.isFinalized){
                return res.json({success:false,message:'This order is still inside its 3-hour exchange window and cannot be updated yet.'})
            }

            await orderModel.findByIdAndUpdate(orderId, {status})
            res.json({success:true,message:'Status Updated'})
        } catch (error) {
            console.log(error)
            res.json({success:false,message:error.message})
        }
}


// Customer requests a size exchange on one item, within the 3-hour window
// body: { orderId, itemIndex, newSize }
const requestExchange = async (req,res)=>{
        try {
            const { userId, orderId, itemIndex, newSize } = req.body;

            const order = await orderModel.findOne({ _id: orderId, userId })
            if(!order){
                return res.json({success:false,message:'Order not found'})
            }

            if(order.isFinalized || Date.now() > order.exchangeWindowExpiresAt){
                return res.json({success:false,message:'Exchange window has closed. This order is already being processed.'})
            }

            if(order.exchangeCount >= order.maxExchangesAllowed){
                return res.json({success:false,message:'Exchange limit reached for this order.'})
            }

            const item = order.items[itemIndex]
            if(!item){
                return res.json({success:false,message:'Invalid item selected.'})
            }

            if(!newSize || (item.sizes && !item.sizes.includes(newSize))){
                return res.json({success:false,message:'Selected size is not available for this product.'})
            }

            const oldSize = item.size
            item.size = newSize
            order.items[itemIndex] = item
            order.markModified('items') // items is a plain Array, so Mongoose needs this nudge

            order.exchangeHistory.push({
                itemIndex,
                productId: item._id,
                fromSize: oldSize,
                toSize: newSize,
                exchangedAt: Date.now()
            })
            order.exchangeCount += 1

            await order.save()

            res.json({success:true,message:'Size updated. You can still change it again before the window closes.',order})
        } catch (error) {
            console.log(error)
            res.json({success:false,message:error.message})
        }
}


// Customer cancels the whole order, within the 3-hour window
// body: { orderId }
const cancelOrder = async (req,res)=>{
        try {
            const { userId, orderId } = req.body;

            const order = await orderModel.findOne({ _id: orderId, userId })
            if(!order){
                return res.json({success:false,message:'Order not found'})
            }

            if(order.isFinalized || Date.now() > order.exchangeWindowExpiresAt){
                return res.json({success:false,message:'Exchange window has closed. This order can no longer be cancelled here.'})
            }

            order.status = 'Cancelled'
            order.isFinalized = true // lock it so the sweep job leaves it alone

            // NOTE: for Stripe/Razorpay orders where payment === true, actually
            // refunding the charge needs a call to the payment gateway's refund
            // API — that's a business decision (full/partial refund, who pays
            // gateway fees) so it's left as a TODO rather than assumed here.
            // e.g. await stripe.refunds.create({ payment_intent: ... })

            await order.save()

            res.json({success:true,message:'Order cancelled.',order})
        } catch (error) {
            console.log(error)
            res.json({success:false,message:error.message})
        }
}


export {verifyRazorpay,verifyStripe,placeOrder,placeOrderStripe,placeOrderRazorpay,allOrders,userOrders,updateStatus,requestExchange,cancelOrder}