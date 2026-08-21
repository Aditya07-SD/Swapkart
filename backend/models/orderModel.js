import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    userId: {type: String,required: true},
    items: {type: Array,required: true},
    amount: {type: Number,required: true},
    address: {type: Object,required: true},
    status: {type: String,required: true,default:'Order Placed'},
    paymentMethod: {type: String,required:true},
    payment: {type: Boolean,required: true,default:false},
    date: {type:Number,required:true},

    // ---- 3-hour post-order exchange window ----
    // Customer can change size / cancel until this timestamp passes.
    exchangeWindowExpiresAt: {type: Number, required: true, default: () => Date.now() + 3 * 60 * 60 * 1000},
    // Flipped to true by the background sweep job once the window closes.
    // Admin panel should treat isFinalized === false as "do not ship yet".
    isFinalized: {type: Boolean, required: true, default: false},
    exchangeCount: {type: Number, required: true, default: 0},
    maxExchangesAllowed: {type: Number, required: true, default: 1},
    exchangeHistory: {type: Array, default: []}
})

const orderModel = mongoose.models.order || mongoose.model('order',orderSchema)
export default orderModel;