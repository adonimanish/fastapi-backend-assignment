import { useState, useEffect } from 'react'
import './App.css'
import Register from './components/Register'
import Login from './components/Login'
import UserDashboard from './components/UserDashboard'
import AdminDashboard from './components/AdminDashboard'
import axios from 'axios'

const API_URL = 'http://localhost:8000'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole'))
  const [view, setView] = useState('login') // 'login', 'register', 'setup-admin'

  useEffect(() => {
    if (token) {
      fetchUserInfo()
    }
  }, [token])

  const fetchUserInfo = async () => {
    try {
      const response = await axios.get(`${API_URL}/users/me`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setUserRole(response.data.role)
      localStorage.setItem('userRole', response.data.role)
    } catch (error) {
      console.error('Error fetching user info:', error)
      handleLogout()
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userRole')
    setToken(null)
    setUserRole(null)
    setView('login')
  }

  const handleLoginSuccess = (newToken) => {
    setToken(newToken)
    localStorage.setItem('token', newToken)
  }

  return (
    <div className="App">
      <header>
        <h1>🚀 FastAPI + React App</h1>
        {token && (
          <div className="header-info">
            <span className={`role-badge ${userRole}`}>
              {userRole === 'admin' ? '👑 Admin' : '👤 User'}
            </span>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        )}
      </header>

      <main>
        {!token ? (
          <div className="auth-container">
            {view === 'login' && (
              <>
                <Login setToken={handleLoginSuccess} />
                <div className="auth-links">
                  <p className="switch-view">
                    Don't have an account?{' '}
                    <button onClick={() => setView('register')}>Register</button>
                  </p>
                  <p className="switch-view">
                    First time setup?{' '}
                    <button onClick={() => setView('setup-admin')}>Create Admin</button>
                  </p>
                </div>
              </>
            )}
            
            {view === 'register' && (
              <>
                <Register />
                <p className="switch-view">
                  Already have an account?{' '}
                  <button onClick={() => setView('login')}>Login</button>
                </p>
              </>
            )}
            
            {view === 'setup-admin' && (
              <>
                <Register isAdmin={true} />
                <p className="switch-view">
                  Already have an account?{' '}
                  <button onClick={() => setView('login')}>Login</button>
                </p>
              </>
            )}
          </div>
        ) : (
          <>
            {userRole === 'admin' ? (
              <AdminDashboard token={token} />
            ) : (
              <UserDashboard token={token} />
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default App