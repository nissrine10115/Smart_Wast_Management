
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// AJOUT : importation du fournisseur d'authentification
import { AuthProvider } from './contexts/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* AJOUT : partage des informations utilisateur avec toute l'application */}
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
)
