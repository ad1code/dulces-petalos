import { Route, Routes } from 'react-router'
import { NotFoundPage } from './components/NotFoundPage'
import { HomePage } from './features/catalog/HomePage'
import { ProductDetailPage } from './features/catalog/ProductDetailPage'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/product/:id" element={<ProductDetailPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
