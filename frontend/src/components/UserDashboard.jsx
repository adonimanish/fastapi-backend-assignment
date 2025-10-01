import { useState, useEffect } from 'react'
import axios from 'axios'

const API_URL = 'http://localhost:8000'

function UserDashboard({ token }) {
  const [items, setItems] = useState([])
  const [tasks, setTasks] = useState([])
  const [activeTab, setActiveTab] = useState('items')
  const [formData, setFormData] = useState({ title: '', description: '' })
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState({ text: '', type: '' })

  const config = {
    headers: { Authorization: `Bearer ${token}` }
  }

  useEffect(() => {
    fetchItems()
    fetchTasks()
  }, [])

  const fetchItems = async () => {
    try {
      const response = await axios.get(`${API_URL}/items/`, config)
      setItems(response.data)
    } catch (error) {
      console.error('Error fetching items:', error)
    }
  }

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API_URL}/tasks/`, config)
      setTasks(response.data)
    } catch (error) {
      console.error('Error fetching tasks:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const endpoint = activeTab === 'items' ? '/items/' : '/tasks/'

    try {
      if (editingId) {
        await axios.put(`${API_URL}${endpoint}${editingId}`, formData, config)
        setMessage({ text: `✅ ${activeTab.slice(0, -1)} updated!`, type: 'success' })
        setEditingId(null)
      } else {
        await axios.post(`${API_URL}${endpoint}`, formData, config)
        setMessage({ text: `✅ ${activeTab.slice(0, -1)} created!`, type: 'success' })
      }
      setFormData({ title: '', description: '' })
      activeTab === 'items' ? fetchItems() : fetchTasks()
      setTimeout(() => setMessage({ text: '', type: '' }), 3000)
    } catch (error) {
      setMessage({ text: error.response?.data?.detail || 'Operation failed', type: 'error' })
    }
  }

  const handleEdit = (item) => {
    setFormData({ title: item.title, description: item.description || '' })
    setEditingId(item.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!confirm(`Delete this ${activeTab.slice(0, -1)}?`)) return
    
    const endpoint = activeTab === 'items' ? '/items/' : '/tasks/'
    try {
      await axios.delete(`${API_URL}${endpoint}${id}`, config)
      setMessage({ text: `✅ ${activeTab.slice(0, -1)} deleted!`, type: 'success' })
      activeTab === 'items' ? fetchItems() : fetchTasks()
      setTimeout(() => setMessage({ text: '', type: '' }), 3000)
    } catch (error) {
      setMessage({ text: 'Delete failed', type: 'error' })
    }
  }

  const dataList = activeTab === 'items' ? items : tasks

  return (
    <div className="dashboard">
      <h2>👤 User Dashboard</h2>

      <div className="tabs">
        <button
          className={activeTab === 'items' ? 'active' : ''}
          onClick={() => setActiveTab('items')}
        >
          📦 Items ({items.length})
        </button>
        <button
          className={activeTab === 'tasks' ? 'active' : ''}
          onClick={() => setActiveTab('tasks')}
        >
          ✅ Tasks ({tasks.length})
        </button>
      </div>

      <div className="crud-section">
        <h3>{editingId ? '✏️ Edit' : '➕ Create'} {activeTab.slice(0, -1)}</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
          <textarea
            placeholder="Description (optional)"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <div className="form-actions">
            <button type="submit">{editingId ? '💾 Update' : '➕ Create'}</button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null)
                  setFormData({ title: '', description: '' })
                }}
                className="cancel-btn"
              >
                ❌ Cancel
              </button>
            )}
          </div>
        </form>
        {message.text && (
          <p className={`message ${message.type}`}>{message.text}</p>
        )}
      </div>

      <div className="list-section">
        <h3>Your {activeTab}</h3>
        {dataList.length === 0 ? (
          <p className="empty-state">No {activeTab} found. Create one above! 👆</p>
        ) : (
          <div className="items-grid">
            {dataList.map((item) => (
              <div key={item.id} className="item-card">
                <h4>{item.title}</h4>
                <p>{item.description || 'No description'}</p>
                <div className="card-actions">
                  <button onClick={() => handleEdit(item)} className="edit-btn">✏️ Edit</button>
                  <button onClick={() => handleDelete(item.id)} className="delete-btn">
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default UserDashboard