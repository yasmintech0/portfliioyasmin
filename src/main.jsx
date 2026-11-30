import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/app.css'
import App from './App.jsx'
import { PortfolioProvider } from './lib/contexto.jsx'

// A raiz do React fica fora do documento; App desenha header.nav, main e footer.closing direto no
// <body> por portais, como a skill pede (nada de div em volta das seções).
const raiz = document.createElement('div')
ReactDOM.createRoot(raiz).render(
  <React.StrictMode>
    <BrowserRouter>
      <PortfolioProvider>
        <App />
      </PortfolioProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
