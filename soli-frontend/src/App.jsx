import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Admin/Dashboard';
import { ProductsList, ProductForm } from './pages/Admin/Products';
import { IngredientsList, IngredientForm } from './pages/Admin/Ingredients';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />

            {/* Admin Routes - Protected */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* Products (Recipes) */}
            <Route
              path="/admin/products"
              element={
                <ProtectedRoute>
                  <ProductsList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/products/new"
              element={
                <ProtectedRoute>
                  <ProductForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/products/:id/edit"
              element={
                <ProtectedRoute>
                  <ProductForm />
                </ProtectedRoute>
              }
            />

            {/* Ingredients */}
            <Route
              path="/admin/ingredients"
              element={
                <ProtectedRoute>
                  <IngredientsList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/ingredients/new"
              element={
                <ProtectedRoute>
                  <IngredientForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/ingredients/:id/edit"
              element={
                <ProtectedRoute>
                  <IngredientForm />
                </ProtectedRoute>
              }
            />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  );
}

function NotFound() {
  return (
    <div className="container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
      <span style={{ fontSize: '4rem' }}>🌿</span>
      <h1>Página não encontrada</h1>
      <p style={{ color: 'var(--color-gray)' }}>
        A página que você está procurando não existe.
      </p>
      <a href="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
        Voltar ao Início
      </a>
    </div>
  );
}

export default App;
