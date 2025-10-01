import { useState, useEffect } from 'react'
import axios from 'axios'

const API_URL = 'http://localhost:8000'

function AdminDashboard({ token }) {
  const [activeTab, setActiveTab] = useState('users')
  const [users, setUsers] = useState([])
  const [allItems, setAllItems] = useState([])
  const [allTasks, setAllTasks] = useState([])
  const [message, setMessage] = useState({ text: '', type: '' })

  const config = {
    headers: { Authorization: `Bearer ${token}` }
  }

  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = () => {
    fetchUsers()
    fetchAllItems()
    fetchAllTasks()
  }

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/users/admin/all-users`, config)
      setUsers(response.data)
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const fetchAllItems = async () => {
    try {
      const response = await axios.get(`${API_URL}/items/admin/all`, config)
      setAllItems(response.data)
    } catch (error) {
      console.error('Error fetching items:', error)
    }
  }

  const fetchAllTasks = async () => {
    try {
      const response = await axios.get(`${API_URL}/tasks/admin/all`, config)
      setAllTasks(response.data)
    } catch (error) {
      console.error('Error fetching tasks:', error)
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!confirm('Delete this user? This will also delete their items and tasks.')) return

    try {
      await axios.delete(`${API_URL}/users/admin/user/${userId}`, config)
      setMessage({ text: '✅ User deleted successfully!', type: 'success' })
      fetchAllData()
      setTimeout(() => setMessage({ text: '', type: '' }), 3000)
    } catch (error) {
      setMessage({ 
        text: error.response?.data?.detail || 'Failed to delete user', 
        type: 'error' 
      })
    }
  }

  const handleChangeRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin'
    if (!confirm(`Change user role to ${newRole}?`)) return

    try {
      await axios.put(
        `${API_URL}/users/admin/user/${userId}/role?role=${newRole}`,
        {},
        config
      )
      setMessage({ text: `✅ Role changed to ${newRole}!`, type: 'success' })
      fetchUsers()
      setTimeout(() => setMessage({ text: '', type: '' }), 3000)
    } catch (error) {
      setMessage({ text: 'Failed to change role', type: 'error' })
    }
  }

  const getUsernameById = (userId) => {
    const user = users.find(u => u.id === userId)
    return user ? user.username : 'Unknown'
  }

  return (
    <div className="dashboard admin-dashboard">
      <h2>👑 Admin Dashboard</h2>

      <div className="tabs">
        <button
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => setActiveTab('users')}
        >
          👥 Users ({users.length})
        </button>
        <button
          className={activeTab === 'items' ? 'active' : ''}
          onClick={() => setActiveTab('items')}
        >
          📦 All Items ({allItems.length})
        </button>
        <button
          className={activeTab === 'tasks' ? 'active' : ''}
          onClick={() => setActiveTab('tasks')}
        >
          ✅ All Tasks ({allTasks.length})
        </button>
      </div>

      {message.text && (
        <p className={`message ${message.type}`}>{message.text}</p>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="admin-section">
          <h3>All Users</h3>
          {users.length === 0 ? (
            <p className="empty-state">No users found</p>
          ) : (
            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.username}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`role-badge ${user.role}`}>
                          {user.role === 'admin' ? '👑 Admin' : '👤 User'}
                        </span>
                      </td>
                      <td className="action-buttons">
                        <button 
                          onClick={() => handleChangeRole(user.id, user.role)}
                          className="role-btn"
                        >
                          🔄 Change Role
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(user.id)}
                          className="delete-btn"
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ALL ITEMS TAB */}
      {activeTab === 'items' && (
        <div className="admin-section">
          <h3>All Items (All Users)</h3>
          {allItems.length === 0 ? (
            <p className="empty-state">No items found</p>
          ) : (
            <div className="items-grid">
              {allItems.map((item) => (
                <div key={item.id} className="item-card admin-card">
                  <div className="card-header">
                    <h4>{item.title}</h4>
                    <span className="owner-badge">👤 {getUsernameById(item.owner_id)}</span>
                  </div>
                  <p>{item.description || 'No description'}</p>
                  <div className="card-footer">
                    <small>Item ID: {item.id} | Owner ID: {item.owner_id}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ALL TASKS TAB */}
      {activeTab === 'tasks' && (
        <div className="admin-section">
          <h3>All Tasks (All Users)</h3>
          {allTasks.length === 0 ? (
            <p className="empty-state">No tasks found</p>
          ) : (
            <div className="items-grid">
              {allTasks.map((task) => (
                <div key={task.id} className="item-card admin-card">
                  <div className="card-header">
                    <h4>{task.title}</h4>
                    <span className="owner-badge">👤 {getUsernameById(task.assigned_to)}</span>
                  </div>
                  <p>{task.description || 'No description'}</p>
                  <div className="card-footer">
                    <small>Task ID: {task.id} | Assigned to: {task.assigned_to}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminDashboard