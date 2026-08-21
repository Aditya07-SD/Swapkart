import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title'
import ExchangeWindow from '../components/ExchangeWindow'
import { toast } from 'react-toastify';
import axios from 'axios';

const Orders = () => {
  const { backendUrl, token ,currency} = useContext(ShopContext);

  const [orderData, setorderData] = useState([])

  const loadOrderData = async () => {
      try {
          if(!token){
            return null
          }
          const response = await axios.post(backendUrl + '/api/order/userorders',{},{headers:{token}})
          console.log(response.data)
          if(response.data.success){
            let allOrdersItem = []
            response.data.orders.map((order)=>{
              order.items.map((item,itemIndex)=>{
                item['status'] = order.status
                item['payment'] = order.payment
                item['paymentMethod'] = order.paymentMethod
                item['date'] = order.date
                // needed to drive the 3-hour exchange window UI below
                item['orderId'] = order._id
                item['itemIndex'] = itemIndex
                item['exchangeWindowExpiresAt'] = order.exchangeWindowExpiresAt
                item['isFinalized'] = order.isFinalized
                item['exchangeCount'] = order.exchangeCount
                item['maxExchangesAllowed'] = order.maxExchangesAllowed
                allOrdersItem.push(item)
              })
            })
            setorderData(allOrdersItem.reverse())
          }
      } catch (error) {
          console.log(error)
          toast.error(error.message)
      }
  }

  const handleExchange = async (orderId, itemIndex, newSize) => {
    try {
      const response = await axios.post(
        backendUrl + '/api/order/request-exchange',
        { orderId, itemIndex, newSize },
        { headers: { token } }
      )
      if(response.data.success){
        toast.success(response.data.message)
        await loadOrderData()
      }else{
        toast.error(response.data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    }
  }

  const handleCancel = async (orderId) => {
    try {
      const response = await axios.post(
        backendUrl + '/api/order/cancel-order',
        { orderId },
        { headers: { token } }
      )
      if(response.data.success){
        toast.success(response.data.message)
        await loadOrderData()
      }else{
        toast.error(response.data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    }
  }

  useEffect(()=>{
    loadOrderData()
  },[token])

  return (
    <div className='border-t pt-16'>
      
        <div className='text-2xl'>
            <Title text1={'MY'} text2={'ORDERS'}/>
        </div>

        <div>
          {
            orderData.slice(0,4).map((item,index)=>(
              <div key={index} className='py-4 border-t border-b text-gray-700'>
                <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
                  <div className='flex items-start gap-6 text-sm'>
                      <img className='w-16 sm:w-20' src={item.image[0]} alt=''/>
                      <div>
                        <p className='sm:text-base font-medium'>{item.name}</p>
                        <div className='flex items-center gap-3 mt-1 text-base text-gray-700'>
                          <p>{currency}{item.price}</p>
                          <p>Quantity: {item.quantity}</p>
                          <p>Size: {item.size}</p>
                        </div>
                        <p className='mt-1'>Date: <span className='text-gray-400'>{new Date(item.date).toDateString()}</span></p>
                        <p className='mt-1'>Payment: <span className='text-gray-400'>{item.paymentMethod}</span></p>
                      </div>
                  </div>
                  <div className='md:w-1/2 flex justify-between'>
                      <div className='flex items-center gap-2'>
                            <p className='min-w-2 h-2 rounded-full bg-green-500'></p>
                            <p className='text-sm md:text-base'>{item.status}</p>
                      </div>
                      <button onClick={loadOrderData} className='border px-4 py-2 text-sm font-medium rounded-sm cursor-pointer'>Track Order</button>
                  </div>
                </div>

                {!item.isFinalized && item.exchangeWindowExpiresAt > Date.now() && (
                  <ExchangeWindow
                    item={item}
                    onExchange={(newSize)=>handleExchange(item.orderId, item.itemIndex, newSize)}
                    onCancel={()=>handleCancel(item.orderId)}
                    onExpire={loadOrderData}
                  />
                )}
              </div>
            ))
          }
        </div>

    </div>
  )
}

export default Orders