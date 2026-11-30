import { useState } from 'react'
import groceryData from './data/grocery_dataset_all_categories.json'
import './App.css'

function App() {
  const [searchTerm, setSearchTerm] = useState('')

  // Grab the product list and categories from your JSON dataset
  const categories = groceryData.categories || []
  const products = groceryData.products || []

  // Filter products based on what the user types in the search bar
  const filteredProducts = products.filter((item) =>
    item.name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="shopkart-app">
      {/* Top Navigation Bar */}
      <header className="navbar" style={{ background: '#0f172a', padding: '15px 30px', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="logo-section" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <h2 style={{ color: '#fbbf24', margin: 0, fontWeight: 'bold' }}>SHOPKART</h2>
          <span style={{ background: '#2563eb', padding: '2px 8px', borderRadius: '4px', fontSize: '12px' }}>MEGA STORE</span>
        </div>
        
        {/* Search Bar */}
        <div style={{ flex: 1, maxWidth: '500px', margin: '0 20px' }}>
          <input
            type="text"
            placeholder="Search groceries, mobile, apple, samsung..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '10px 15px', borderRadius: '4px', border: 'none', outline: 'none' }}
          />
        </div>

        <div className="nav-links" style={{ display: 'flex', gap: '20px', fontSize: '14px' }}>
          <div>Hello, Sign in<br/><b>Account & Lists</b></div>
          <div>Manage<br/><b>Admin Panel</b></div>
          <div>Saved<br/><b>Wishlist (0)</b></div>
          <div style={{ background: '#fbbf24', color: '#000', padding: '8px 15px', borderRadius: '4px', fontWeight: 'bold' }}>
            Cart (0)
          </div>
        </div>
      </header>

      {/* Categories Bar */}
      <div className="categories-bar" style={{ display: 'flex', gap: '15px', overflowX: 'auto', padding: '15px 30px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
        {categories.map((cat, index) => (
          <button 
            key={index} 
            onClick={() => setSearchTerm(cat)}
            style={{ padding: '8px 16px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '20px', cursor: 'pointer', whiteSpace: 'nowrap' }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Hero Banner */}
      <section style={{ margin: '20px 30px', background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', padding: '30px', borderRadius: '8px' }}>
        <h1 style={{ fontSize: '28px', margin: '0 0 10px 0' }}>Deals You'll Love</h1>
        <p style={{ margin: 0, opacity: 0.9 }}>Explore {groceryData.total_products}+ products across quick groceries and everyday essentials.</p>
      </section>

      {/* Product Feed */}
      <main style={{ padding: '0 30px 40px 30px' }}>
        <h3>Endless Superstore Feed ({filteredProducts.length} items available)</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px', marginTop: '20px' }}>
          {filteredProducts.map((item, index) => (
            <div key={index} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '15px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <img 
                  src={item.image || 'https://via.placeholder.com/150'} 
                  alt={item.name} 
                  style={{ width: '100%', height: '140px', objectFit: 'contain', marginBottom: '10px' }} 
                />
                <h4 style={{ fontSize: '15px', margin: '0 0 10px 0', height: '40px', overflow: 'hidden' }}>{item.name}</h4>
              </div>
              <div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#0f172a', marginBottom: '10px' }}>
                  ₹{item.price}
                </div>
                <button 
                  onClick={() => alert(`Added ${item.name} to cart!`)}
                  style={{ width: '100%', background: '#fbbf24', border: 'none', padding: '10px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}

export default App