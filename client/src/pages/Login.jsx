import React, { useContext } from 'react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { AuthContext } from '../context/authContext'

const Login = () => {
   const [inputs, setInputs] = useState({
    username: "",
    password: ""
  })
  
  const [message, setMessage] = useState("")

  const navigate = useNavigate()

  const {login} = useContext(AuthContext)

  const handleChange = (e) => {
    setInputs(prev => ({...prev, [e.target.name]: e.target.value}))

  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage("")
    try {
      await login(inputs)
      navigate("/")

    } catch (err) {
      const response = err.response?.data
      setMessage(typeof response === "string" && response ? response : "Could not log in. Please try again.")
    }
  }

  return (
    <div className='auth'>
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        <input required type='text' placeholder='username' name='username' onChange={handleChange}/>
        <input required type='password' placeholder='password' name='password' onChange={handleChange}/>
        <button type="submit">Login</button>
        {message && <span role="status">{message}</span>}
        <span>
          Don't have an account? <Link to="/register">Register</Link>
        </span>
      </form>
    </div>
  )
}

export default Login
