import React from 'react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from "axios"


const Register = () => {

  const [inputs, setInputs] = useState({
    username: "",
    email: "",
    password: ""
  })
  const [message, setMessage] = useState("")

  const navigate = useNavigate()

  const handleChange = (e) => {
    setInputs(prev => ({...prev, [e.target.name]: e.target.value}))

  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage("")
    try {
      await axios.post("/api/auth/register", inputs)
      navigate("/login")

    } catch (err) {
      const response = err.response?.data
      setMessage(typeof response === "string" && response ? response : "Could not register. Please try again.")
    }
  }

  return (
    <div className='auth'>
      <h1>Register</h1>
      <form onSubmit={handleSubmit}>
        <input required type='text' placeholder='username' name='username' onChange={handleChange}/>
        <input required type='email' placeholder='email' name='email' onChange={handleChange}/>
        <input required type='password' placeholder='password' name='password' onChange={handleChange}/>
        <button type="submit">Register</button>
        {message && <span role="status">{message}</span>}
        <span>
          Do you have an account? <Link to="/login">Login</Link>
        </span>
      </form>
    </div>
  )
}

export default Register

