import { useEffect, useState } from 'react'
import { fetchProducts } from '../services/menuService'

function AddItemsModal({ orderId, onAdd, onClose }) {
  const [menuData, setMenuData] = useState({})
  const [category, setCategory] = useState('')
  const [cart, setCart] = useState([])
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    fetchProducts()
      .then((products) => {
        const grouped = {}
        products.forEach((p) => {
          const c = p.category || 'Other'
          grouped[c] = [...(grouped[c] || []), p]
        })
        setMenuData(grouped)
      })
      .catch(() => setError('Unable to load menu.'))
  }, [])

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.menuItemId === product.id)
      if (existing) {
        return prev.map((i) =>
          i.menuItemId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      }
      return [...prev, { menuItemId: product.id, name: product.name, price: product.price, quantity: 1, note: '' }]
    })
  }

  const changeQuantity = (menuItemId, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.menuItemId === menuItemId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    )
  }

  const updateNote = (menuItemId, note) => {
    setCart((prev) => prev.map((i) => (i.menuItemId === menuItemId ? { ...i, note } : i)))
  }

  const confirm = async () => {
    setError('')
    setIsSaving(true)
    try {
      await onAdd(orderId, cart)
      onClose()
    } catch (e) {
      console.error('Error adding items:', e)
      const status = e?.message?.match(/HTTP \d{3}/)?.[0]
      setError(`Failed to add items. ${status ? `Server responded with ${status}.` : 'Please try again.'}`)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
      style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1050 }}
    >
      <div className="bg-white rounded p-4" style={{ width: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="mb-0">Add items to order #{orderId}</h4>
          <button type="button" className="btn-close" onClick={onClose} />
        </div>

        <div className="d-flex gap-2 flex-wrap mb-3">
          {Object.keys(menuData).map((c) => (
            <button
              key={c}
              type="button"
              className={`btn btn-sm ${category === c ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {category && (
          <div className="list-group mb-3">
            {menuData[category].map((p) => (
              <button
                key={p.id}
                type="button"
                className="list-group-item list-group-item-action d-flex justify-content-between"
                onClick={() => addToCart(p)}
              >
                <span>{p.name}</span>
                <span>{p.price.toFixed(2)} €</span>
              </button>
            ))}
          </div>
        )}

        <h6>New items</h6>
        {cart.length === 0 ? (
          <p className="text-muted">Nothing selected.</p>
        ) : (
          <ul className="list-group mb-3">
            {cart.map((i) => (
              <li key={i.menuItemId} className="list-group-item d-flex align-items-center gap-2">
                <div className="flex-grow-1">
                  <strong>{i.name}</strong>
                  <input
                    type="text"
                    className="form-control form-control-sm mt-1"
                    placeholder="Add note"
                    value={i.note}
                    onChange={(e) => updateNote(i.menuItemId, e.target.value)}
                  />
                </div>
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => changeQuantity(i.menuItemId, -1)}>-</button>
                <span>{i.quantity}</span>
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => changeQuantity(i.menuItemId, 1)}>+</button>
              </li>
            ))}
          </ul>
        )}

        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-success" disabled={cart.length === 0 || isSaving} onClick={confirm}>
            {isSaving ? 'Adding...' : 'Add to order'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default AddItemsModal