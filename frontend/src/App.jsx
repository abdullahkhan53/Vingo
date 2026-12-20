import { Route, Routes } from 'react-router-dom'
import SignUp from './pages/SignUp'
import SignIn from './pages/SignIn'
import ForgotPassword from './pages/ForgotPassword'
import useGenCurrUser from './hooks/useGenCurrUser'
import {useDispatch, useSelector} from "react-redux";
import Home from './pages/Home'
import useGetCity from './hooks/useGetCity'
import useGetMyShop from './hooks/useGetMyShop'
import AddShop from './pages/shop/AddShop'
import AddItem from './pages/item/AddItem'
import EditItem from './pages/item/EditItem'
import Cart from './pages/item/Cart'
import Checkout from './pages/order/Checkout'
import OrderPlaced from './pages/order/OrderPlaced'
import MyOrders from './pages/order/MyOrders'
import useGetMyOrders from './hooks/useGetMyOrders'
import useGetCurrLocation from './hooks/useGetCurrLocation'
import TrackDeliveryOrder from './pages/order/TrackDeliveryOrder'
import Shop from './pages/shop/Shop'
import { useEffect } from 'react'
import { io } from 'socket.io-client'
import { setSocket } from './redux/userSlice'
// import useGetShopsByCity from './hooks/useGetShopsByCity'
// import UserDashboard from './components/UserDashboard'

function App() {

  useGenCurrUser()
  useGetCurrLocation()
  useGetCity()
  useGetMyShop()
  useGetMyOrders()
  // useGetShopsByCity()
  const userData = useSelector((state) => state.user?.userData);
  const dispatch = useDispatch()

  useEffect( () => {
    const socketInstance = io("https://vingo-2mzj.onrender.com", {withCredentials: true});
    dispatch(setSocket(socketInstance))
   
      socketInstance.on("connect", () => {
        if(userData){
          socketInstance.emit("identity", {userId: userData._id});
        }
      })

      return () => {
        socketInstance.disconnect();
      }
    
  }, [userData?._id])

  return (
    <>
    <Routes>
      <Route path="/signup" element={!userData? <SignUp/> : <Home/>}/>
      <Route path="/signIn" element={userData ? <Home/> : <SignIn/>}/>
      <Route path="/forgot-password" element={!userData? <ForgotPassword/> : <Home/>}/>
      <Route path="/" element={userData? <Home/> : <SignIn/>}/>
      <Route path="/create-edit-shop" element={userData? <AddShop/> : <Home/>}/>
      <Route path="/add-item" element={userData? <AddItem/> : <Home/>}/>  
      <Route path="/edit-item/:itemId" element={userData? <EditItem/> : <Home/>}/>
      <Route path="/cart" element={userData? <Cart/> : <SignIn/>}/>
      <Route path="/checkout" element={userData? <Checkout/> : <SignIn/>}/>
      <Route path="/order-placed" element={userData? <OrderPlaced/> : <SignIn/>}/>
      <Route path="/my-orders" element={userData? <MyOrders/> : <SignIn/>}/>
      <Route path="/get-orders-by-id/:orderId" element={userData? <TrackDeliveryOrder/> : <SignIn/>}/>
      <Route path="/get-shop-by-id/:shopId" element={userData? <Shop/> : <SignIn/>}/>

    </Routes>
    </>
  )
}

export default App
