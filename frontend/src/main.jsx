import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(26, 20, 16, 0.95)',
            color: '#FAF6EE',
            border: '1px solid rgba(245, 158, 11, 0.2)',
            borderRadius: '12px',
            backdropFilter: 'blur(12px)',
          },
          success: { iconTheme: { primary: '#F59E0B', secondary: '#0F0C09' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>,
)
