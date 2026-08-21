import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './config/mongodb.js'
import connectCloudinary from './config/cloudinary.js'
import userRouter from './routes/userRoute.js'
import productRouter from './routes/productRoute.js'
import cartRouter from './routes/cartRoute.js'
import orderRouter from './routes/orderRoute.js'
import startExchangeWindowJob from './jobs/finalizeOrders.js'

//App config
const app = express()
const port = process.env.PORT || 3000
connectDB()
connectCloudinary()
startExchangeWindowJob() // begins the 3-hour exchange-window finalize sweep

/* ------ app.use() is used to register middleware functions in Express
          that run during the request-response cycle. */

//middlewares
app.use(express.json())
app.use(cors())   //access the resource from any domain, It adds special HTTP headers in the response

//api endpoints
app.use('/api/user',userRouter)
app.use('/api/product',productRouter)
app.use('/api/cart',cartRouter)
app.use('/api/order',orderRouter)

app.get('/',(req,res)=>{
    res.send("API Working")
})

app.listen(port,'0.0.0.0',()=>{
    console.log("Server running at port :",port)
})

// jaan base yara me