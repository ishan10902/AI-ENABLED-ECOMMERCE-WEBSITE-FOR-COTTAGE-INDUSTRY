import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import { toast } from "react-toastify";

const Login = () => {
  const [currentState, setCurrentState] = useState('Login');
  const { token,setToken,navigate,backendUrl} = useContext(ShopContext)

  const [name,setName] = useState('')
  const [password,setPassword] = useState('')
  const [email,setEmail] = useState('')

  const onSubmitHandler = async (event) => {
    event.preventDefault();

    try {

      if (currentState === 'Sign Up') {

        const response = await axios.post(backendUrl + '/api/user/register',{name,email,password})
        if (response.data.success) {
          setToken(response.data.token)
          localStorage.setItem('token',response.data.token)
          
        }
        else
        {
          toast.error(response.data.message)
        }

        
      }
      else
      {
        const response = await axios.post(backendUrl + '/api/user/login', {email,password})
        if (response.data.success) {
          setToken(response.data.token)
          localStorage.setItem('token',response.data.token)
          
        }
        else
        {
          toast.error(response.data.message)
        }
      }
      
    } catch (error) {
      console.log(error)
      toast.error(error.message)
      
    }
  };

  useEffect(()=>{
    if (token) {
      navigate('/')
      
    }

  },[token])

  return (
    <div className="flex items-start justify-center min-h-screen bg-white px-4 pt-16">
      <form
        onSubmit={onSubmitHandler}
        className="flex flex-col items-center w-full sm:max-w-md bg-white shadow-xl rounded-2xl px-6 py-10 gap-4 text-gray-800"
      >
        {/* Title */}
        <div className="inline-flex items-center gap-2 mb-6">
          <p className="prata-regular text-3xl font-semibold text-emerald-600">
            {currentState}
          </p>
          <hr className="border-none h-[2px] w-10 bg-emerald-600 rounded" />
        </div>

        {/* Inputs */}
        {currentState === "Sign Up" && (
          <input onChange={(e)=>setName(e.target.value)} value={name}
            type="text"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
            placeholder="Full Name"
            required
          />
        )}
        <input onChange={(e)=>setEmail(e.target.value)} value={email}
          type="email"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
          placeholder="Email"
          required
        />
        <input onChange={(e)=>setPassword(e.target.value)} value={password}
          type="password"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
          placeholder="Password"
          required
        />

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl mt-2 transition duration-300 shadow-md hover:shadow-lg"
        >
          {currentState}
        </button>

        {/* Toggle Login/Sign Up */}
        <p className="text-sm text-gray-600 mt-4">
          {currentState === "Sign Up"
            ? "Already have an account?"
            : "Don’t have an account?"}{" "}
          <span
            onClick={() =>
              setCurrentState(
                currentState === "Sign Up" ? "Login" : "Sign Up"
              )
            }
            className="text-emerald-600 font-medium cursor-pointer hover:underline"
          >
            {currentState === "Sign Up" ? "Login" : "Sign Up"}
          </span>
        </p>
      </form>
    </div>
  );
};

export default Login;
