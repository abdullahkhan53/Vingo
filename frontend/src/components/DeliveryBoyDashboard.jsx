import { useSelector } from "react-redux";
import Navbar from "./Navbar";
import { useEffect } from "react";
import { handGetDeliveryBoyAssignments, handleDeliveryOrder, handleGetCurrentOrder, handleGetTodaysDeliveredOrderStats, handleSendDeliveryOtp, handleVerifyDeliveryOtp } from "../axios/order";
import { useState } from "react";
import DeliveryBoyTracking from "./order/DeliveryBoyTracking";
import { ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import { ClipLoader } from "react-spinners";
// import Linex   

function DeliveryBoyDashboard() {
    const { userData, socket } = useSelector(state => state.user);
    const [deliveryAssignments, setDeliveryAssignments] = useState([]);
    const [currentOrder, setCurrentOrder] = useState(null);
    const [sendOtp, setSendOtp] = useState(false);
    const [otp, setOtp] = useState(null);
    const [liveLocations, setLiveLocations] = useState(null);
    const [todaysDeliveries, setTodaysDeliveries] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    
    useEffect( () => {
        
        if(!socket || userData?.role !== "deliveryBoy") return;
        let watchId;
        
            watchId = navigator.geolocation.watchPosition((position) => {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            setLiveLocations({lat: latitude, lon: longitude});
            if(socket) {
                socket.emit('updateLocation', {
                    latitude,
                    longitude,
                    userId: userData?._id
                })
                }
            }, (error) => {
                console.log("Error getting location: ", error);
            }, {
                enableHighAccuracy: true,
            })       

            return () => {
                if(watchId) {
                    navigator.geolocation.clearWatch(watchId);
                }
            }
       
    }, [socket, userData])

    useEffect( () => {
        const logData = async() => {
            const result = await  handleGetTodaysDeliveredOrderStats()
            setTodaysDeliveries(result.stats);
            console.log(result);
        }
        logData()
    }, [])



    const onDeliveryOrderClick = async(assignmentId) => {
        try {
            const result = await handleDeliveryOrder(assignmentId);
            await handleGetCurrentOrder(setCurrentOrder);
        } catch(err) {
            console.log(err)
        }
    }

    const onHandleSendOtpClick = async(orderId, shopId) => {
        setLoading(true);
        await handleSendDeliveryOtp(orderId, shopId)
        setSendOtp(true);
        setLoading(false);
        console.log("send otp")
    }

    const onHandleVerifyOtpClick = async(orderId, shopId, otp) => {
        setLoading(true);
        await handleVerifyDeliveryOtp(orderId, shopId, otp, setMessage);
        setLoading(false);
        setMessage("");
        console.log("otp verified")
    }

    useEffect( () => {
        handleGetCurrentOrder(setCurrentOrder);
        const logData = async() => {
            const data = await handGetDeliveryBoyAssignments();
            setDeliveryAssignments(data);
        } 
        logData()
    }, [userData])

    useEffect( () => {
        socket?.on("newAssignment", (data) => {
            console.log("new delivery assignment: ", data);
            setDeliveryAssignments(prev => [...prev, data]);
        });

        return () => {
            socket?.off("newAssignment") 
        }

    }, [socket])


    return(
        <div className="w-full min-h-screen flex flex-col items-center bg-[#fff9f6]">
             <Navbar/>
             <div className="w-full max-w-[800px] flex flex-col items-center gap-4 mt-[100px]">
                <div className="w-[90%] bg-white shadow-xl rounded-lg p-4">
                        {
                            userData? 
                            <>
                                <div className="flex flex-col items-center gap-4 text-center">
                                    <h1 className="text-xl font-bold text-[#ff4d2d]">Welcome, {userData.username}</h1>
                                    <span>
                                        <p className="text-sm  text-[#ff4d2d]"><span className="font-semibold">Latitude</span>: {liveLocations?.lat || userData.location.coordinates[1]}</p>
                                        <p className="text-sm  text-[#ff4d2d]"><span className="font-semibold">Longitude</span>: {liveLocations?.lon || userData.location.coordinates[0]}</p>
                                    </span>
                                </div>
                            </> : 
                            ""
                        }
                </div>
                    
                {/* DELIVERES ORDERS STATS */}
               <div className="w-full h-72 bg-white p-4 rounded-xl shadow-md mb-3 pb-6 items-center justify-center flex flex-col">
    <h3 className="text-gray-700 font-semibold mb-2">Today's Deliveries</h3>
    
    <ResponsiveContainer width="100%" height="100%">
        <BarChart data={todaysDeliveries}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" tickFormatter={(hour) => `${hour}:00`} />
            <YAxis />
            <Tooltip formatter={(value) => [value, 'orders']} />
            {/* <Line type="monotone" dataKey="count" stroke="#ff4d2d" strokeWidth={2} /> */}
            <Bar dataKey="count" fill="#ff4d2d" />
        </BarChart>

    </ResponsiveContainer>
   
</div>
 {
        todaysDeliveries && todaysDeliveries.length > 0 &&
        <div className="rounded-lg p-2 border border-gray-300 border-shadow-md bg-white w-[50%] flex flex-col items-center justify-center pt-5 pb-5">
            <p className="text-green-600 text-xl font-bold">Total Earnings:  Rs/{todaysDeliveries.reduce((acc, curr) => acc + curr.count * 50, 0)}</p>
        </div>
    }

                {
                    !currentOrder && 
                    <div className="w-[90%] bg-white shadow-xl rounded-lg p-4">
                    <h1 className="text-xl font-bold mb-4">Available Orders</h1>
                    {/* <div> */}
                        {
                            deliveryAssignments.length > 0 ?
                                (
                                    deliveryAssignments.map( (o, index) => 
                                        (
                                        <div className=" flex items-centerborder border-gray-300 p-2 rounded-lg" key={index} >
                                            <div>
                                                <p className="text-gray-900 font-semibold text-sm">{o.shopName}</p>
                                                <p className="text-gray-500 text-xs">Delivery Address: {o.deliveryAddress.text}</p>
                                                <p className="text-gray-500 text-xs">{o.items.length} items  |  {o.subTotal}</p>
                                            </div>
                                            <button className="bg-[#ff4d2d] text-white px-8  rounded-md ml-auto hover:bg-[#e03e1f] transition-colors duration-300 cursor-pointer"
                                            onClick={ () => onDeliveryOrderClick(o.assignmentId) }>
                                                Accept
                                            </button>

                                        </div>
                                        )
                                    )
                                )
                            :
                            <p>No Orders Available</p>
                        }
                    {/* </div> */}
                </div>
                }

                {
                    currentOrder &&
                    <div className="w-[90%] bg-white shadow-xl rounded-lg p-4">
                        <h1 className="text-xl font-bold mb-4">Current Order</h1>
                        <div className="border border-gray-200 p-2 rounded-lg shadow-md">
                            <p className="font-semibold  text-orange-400"> {currentOrder.shopName}</p>
                            <p className="text-sm text-gray-400">{currentOrder.shopOrder.shopOrderItems.length} items | {currentOrder.shopOrder.subTotal}</p>
                        </div>
                        <DeliveryBoyTracking data={
                             {
                                   deliveryBoyLocation:
                                   liveLocations ||
                                   {
                                    lat: userData.location?.coordinates[1],
                                    lon: userData.location?.coordinates[0],
                                   },
                                   customerLocation:{
                                    lat: currentOrder.deliveryAddress?.latitude,
                                    lon: currentOrder.deliveryAddress?.longitude,
                                   }
                                }
                        }/>
                        {
                            !sendOtp ?
                            <button className="w-full bg-green-500 py-2 text-white px-8  rounded-md mt-4 hover:bg-green-600 transition-colors duration-300 cursor-pointer"
                            onClick={() => onHandleSendOtpClick(currentOrder._id, currentOrder.shopOrder._id)}
                            disabled={loading}>
                                {loading ? <ClipLoader size={20} color={"#ffffff"} /> : "Send OTP"}
                            </button> :
                            <div className="w-full border border-gray-400 rounded-lg p-2 mt-4 shadow-md hover:border-none">
                                <p className="text-gray-600 font-semibold ">Enter OTP send to <span className="text-orange-500">{currentOrder.user.username}</span></p>
                                <input type="text" placeholder="Enter OTP" className="w-full border border-gray-300 p-2 rounded-md mt-4"
                                onChange={(e) => setOtp(e.target.value)}/>
                                <button className="w-full bg-orange-400 py-2 text-white px-8 rounded-md mt-4 hover:bg-orange-600 transition-colors duration-300 cursor-pointer"
                                onClick={() => onHandleVerifyOtpClick(currentOrder._id, currentOrder.shopOrder._id, otp)}
                                disabled={loading}>
                                {loading ? <ClipLoader size={20} color={"#ffffff"} /> : "Verify OTP"}
                                </button>
                                {message && <div className="text-green-500 text-lg m-2 text-center">{message}</div>}
                            </div>
                        }
                    </div>
                }

             </div>
        </div>
    )
}

export default DeliveryBoyDashboard;