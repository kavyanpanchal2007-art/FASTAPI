import { useEffect, useState } from 'react'
import './App.css'

const apiBase = "http://localhost:8000/product";

function App() {
  const [product, setProduct] = useState({ name: '', price: '', description: '' })
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState(null)

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  // create a ripple element on the clicked panel
  function createRipple(e) {
    const target = e.currentTarget
    if (!target) return
    const rect = target.getBoundingClientRect()
    const ripple = document.createElement('span')
    ripple.className = 'ripple'
    const size = Math.max(rect.width, rect.height)
    ripple.style.width = ripple.style.height = size + 'px'
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    ripple.style.left = clientX - rect.left - size / 2 + 'px'
    ripple.style.top = clientY - rect.top - size / 2 + 'px'
    target.appendChild(ripple)
    setTimeout(() => ripple.remove(), 650)
  }

  // quick flash effect for table rows
  function flashRow(e) {
    const tr = e.currentTarget
    if (!tr) return
    tr.classList.add('flash')
    setTimeout(() => tr.classList.remove('flash'), 300)
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  async function fetchProducts() {
    setLoading(true)
    try {
      const response = await fetch(`${apiBase}/getProduct`)
      const data = await response.json()
      if (data?.is_successful) {
        setProducts(data.result || [])
        setMessage('')
      } else {
        setMessage(data?.message || 'Unable to load products')
      }
    } catch (error) {
      setMessage('Server error fetching products')
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!product.name || !product.price || !product.description) {
      setMessage('Please complete all fields')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(
        editingId ? `${apiBase}/updateProductbyID/${editingId}` : `${apiBase}/product`,
        {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: product.name,
          price: Number(product.price),
          description: product.description,
        }),
        }
      )
      const data = await response.json()
      if (data?.is_successful || data?.isSuccess) {
        showToast(editingId ? 'Product updated successfully' : 'Product added successfully', 'success')
        setProduct({ name: '', price: '', description: '' })
        setEditingId(null)
        fetchProducts()
      } else {
        setMessage(data?.message || `Failed to ${editingId ? 'update' : 'add'} product`)
      }
    } catch (error) {
      setMessage(`Server error ${editingId ? 'updating' : 'creating'} product`)
    } finally {
      setLoading(false)
    }
  }

  function handleEdit(item) {
    setEditingId(item.id)
    setProduct({
      name: item.name || '',
      price: item.price ?? '',
      description: item.description || '',
    })
    setMessage('')
  }

  function cancelEdit() {
    setEditingId(null)
    setProduct({ name: '', price: '', description: '' })
    setMessage('')
  }

  async function handleDelete(id) {
    setLoading(true)
    try {
      const response = await fetch(`${apiBase}/deleteProductbyID/${id}`, {
        method: 'DELETE',
      })
      const data = await response.json()
      if (data?.is_successful) {
        showToast('Product deleted successfully', 'success')
        fetchProducts()
      } else {
        setMessage(data?.message || 'Failed to delete product')
      }
    } catch (error) {
      setMessage('Server error deleting product')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell">
      <div className="page-frame">
        <header className="page-header">
          <h1>Product Administration</h1>
          <p className="page-lead">Add, view and remove products stored in MongoDB</p>
        </header>

        <div className="content-grid">
          <section className="panel panel-form" onMouseDown={createRipple} onTouchStart={createRipple}>
            <div className="panel-title">
              <h2>{editingId ? 'Update Product' : 'Add Product'}</h2>
              <p className="form-subtitle">{products.length} saved products</p>
            </div>

            <form className="product-form" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="name">Product name</label>
                <input
                  id="name"
                  type="text"
                  value={product.name}
                  onChange={(e) => setProduct({ ...product, name: e.target.value })}
                  placeholder="e.g. Premium T-shirt"
                />
              </div>

              <div className="form-field">
                <label htmlFor="price">Price (₹)</label>
                <input
                  id="price"
                  type="number"
                  value={product.price}
                  onChange={(e) => setProduct({ ...product, price: e.target.value })}
                  placeholder="e.g. 499"
                />
              </div>

              <div className="form-field">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  value={product.description}
                  onChange={(e) => setProduct({ ...product, description: e.target.value })}
                  placeholder="Describe the product in one sentence"
                />
              </div>

              <button type="submit" disabled={loading} className="submit-button">
                {loading ? 'Saving...' : editingId ? 'Update Product' : 'Save Product'}
              </button>
              {editingId && (
                <button type="button" disabled={loading} className="cancel-button" onClick={cancelEdit}>
                  Cancel
                </button>
              )}
            </form>

            {message && <div className="status-banner">{message}</div>}
          </section>

          <section className="panel panel-table" onMouseDown={createRipple} onTouchStart={createRipple}>
            <div className="panel-title panel-title-row">
              <div>
                <h2>Saved Products</h2>
                <p className="subtitle">Products currently stored in MongoDB.</p>
              </div>
              <span className="product-count">{products.length} items</span>
            </div>

            <div className="table-controls">
              <input
                type="search"
                className="search-input"
                placeholder="Search by name or description"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="table-card">
              <table className="product-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Description</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length > 0 ? (
                    (() => {
                      const q = search.trim().toLowerCase()
                      const filtered = q
                        ? products.filter(
                            (p) =>
                              (p.name || '').toLowerCase().includes(q) ||
                              (p.description || '').toLowerCase().includes(q)
                          )
                        : products
                      return filtered.length > 0 ? (
                        filtered.map((item) => (
                        <tr key={item.id} onMouseDown={flashRow} onTouchStart={flashRow}>
                        <td>{item.name}</td>
                        <td><span className="price-chip">₹{item.price}</span></td>
                        <td>{item.description}</td>
                        <td>
                          <div className="action-buttons">
                            <button
                              type="button"
                              className="update-button"
                              onClick={() => handleEdit(item)}
                              disabled={loading}
                            >
                              Update
                            </button>
                            <button
                              type="button"
                              className="delete-button"
                              onClick={() => handleDelete(item.id)}
                              disabled={loading}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="empty-row">
                            No products match your search.
                          </td>
                        </tr>
                      )
                    })()
                  ) : (
                    <tr>
                      <td colSpan="4" className="empty-row">
                        No products yet. Add one with the form.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
      
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          <span className="toast-icon">
            {toast.type === 'success' && '✓'}
            {toast.type === 'error' && '✕'}
            {toast.type === 'info' && 'ℹ'}
          </span>
          <span className="toast-text">{toast.msg}</span>
        </div>
      )}
    </div>
  )
}

export default App
