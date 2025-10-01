import { useState } from 'react'
import axios from 'axios'

const API_URL = 'http://localhost:8000'

function Login({ setToken }) {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [message, setMessage] = useState({ text: '', type: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage({ text: '', type: '' })

    try {
      const response = await axios.post(`${API_URL}/users/login`, formData)
      const token = response.data.access_token
      setToken(token)
      setMessage({ text: '✅ Login successful!', type: 'success' })
    } catch (error) {
      setMessage({
        text: error.response?.data?.detail || 'Login failed',
        type: 'error'
      })
    }
  }

  return (
    <div className="form-container">
      <h2>🔐 Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Email or Username"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
        />
        <button type="submit">🚀 Login</button>
      </form>
      {message.text && (
        <p className={`message ${message.type}`}>{message.text}</p>
      )}
    </div>
  )
}

export default Login