import axios from "axios";
// import { data } from "react-router-dom";
import { setUserData } from "../redux/userSlice";

const serverUrl = "https://vingo-2mzj.onrender.com/"


export const handleGoogleAuth = async(formData, dispatch) => {
    
    try {
        const result = await axios.post(`${serverUrl}api/auth/google-auth`, formData,
        {withCredentials: true}
        )
        dispatch(setUserData(result.data))
        console.log(result.data);

    } catch (error) {
        console.log("Status : 401  ---  Error in handle google auth", error)
        throw error;
    }
}