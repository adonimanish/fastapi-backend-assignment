import { useState } from 'react'
import axios from 'axios'

const API_URL = 'http://localhost:8000'

function Register({ isAdmin = false }) {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  })
  const [message, setMessage] = useState({ text: '', type: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage({ text: '', type: '' })

    const endpoint = isAdmin ? '/users/setup-first-admin' : '/users/register'

    try {
      await axios.post(`${API_URL}${endpoint}`, formData)
      setMessage({ 
        text: isAdmin 
          ? '✅ Admin account created! Please login.' 
          : '✅ Registration successful! Please login.', 
        type: 'success' 
      })
      setFormData({ username: '', email: '', password: '' })
    } catch (error) {
      setMessage({
        text: error.response?.data?.detail || 'Registration failed',
        type: 'error'
      })
    }
  }

  return (
    <div className="form-container">
      <h2>{isAdmin ? '👑 Create Admin Account' : '📝 Register'}</h2>
      {isAdmin && (
        <p className="info-text">
          ⚠️ This creates the first admin account. Only works once!
        </p>
      )}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Username"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
          minLength="6"
        />
        <button type="submit">
          {isAdmin ? '👑 Create Admin' : '📝 Register'}
        </button>
      </form>
      {message.text && (
        <p className={`message ${message.type}`}>{message.text}</p>
      )}
    </div>
  )
}

export default Register