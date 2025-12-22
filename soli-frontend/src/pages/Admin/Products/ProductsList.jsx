import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiRefreshCw,
  FiCheck,
  FiX
} from 'react-icons/fi';
import { ingredientService } from '../../../services/api';
import Modal from '../../../components/Modal';
import './Products.css';

export default function ProductsList() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, product: null });
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadProducts();
  }, [showInactive]);

  useEffect(() => {
    filterProducts();
  }, [searchTerm, products]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await ingredientService.getAll(!showInactive);
      setProducts(data);
    } catch (err) {
      setError('Erro ao carregar ingredientes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    if (!searchTerm) {
      setFilteredProducts(products);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.supplier_name?.toLowerCase().includes(term)
    );
    setFilteredProducts(filtered);
  };

  const handleDelete = async () => {
    if (!deleteModal.product) return;

    try {
      setDeleting(true);
      await ingredientService.delete(deleteModal.product.id);
      setDeleteModal({ open: false, product: null });
      loadProducts();
    } catch (err) {
      setError('Erro ao remover ingrediente');
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0);
  };

  const unitLabels = {
    g: 'gramas',
    ml: 'ml',
    un: 'unidades'
  };

  return (
    <div className="products-page">
      <div className="products-header">
        <div>
          <h1>Gerenciar Ingredientes</h1>
          <p className="products-subtitle">
            Adicione, edite ou remova ingredientes da vitrine
          </p>
        </div>
        <Link to="/admin/products/new" className="btn btn-primary">
          <FiPlus size={18} />
          Novo Ingrediente
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="products-filters">
        <div className="search-box">
          <FiSearch size={18} />
          <input
            type="text"
            placeholder="Buscar por nome ou fornecedor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
          />
        </div>

        <div className="filter-options">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
            />
            Mostrar inativos
          </label>

          <button className="btn btn-outline btn-sm" onClick={loadProducts}>
            <FiRefreshCw size={16} />
            Atualizar
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Carregando ingredientes...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="empty-products">
          {searchTerm ? (
            <>
              <span className="empty-emoji">🔍</span>
              <h3>Nenhum resultado encontrado</h3>
              <p>Tente buscar por outro termo</p>
            </>
          ) : (
            <>
              <span className="empty-emoji">🌿</span>
              <h3>Nenhum ingrediente cadastrado</h3>
              <p>Comece adicionando seu primeiro ingrediente</p>
              <Link to="/admin/products/new" className="btn btn-primary">
                <FiPlus size={18} />
                Adicionar Ingrediente
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="products-table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Unidade</th>
                <th>Custo/Unidade</th>
                <th>Fornecedor</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id} className={!product.active ? 'inactive' : ''}>
                  <td>
                    <span className="product-name">{product.name}</span>
                  </td>
                  <td>{unitLabels[product.unit] || product.unit}</td>
                  <td>{formatCurrency(product.cost_per_unit)}</td>
                  <td>{product.supplier_name || '-'}</td>
                  <td>
                    <span className={`badge ${product.active ? 'badge-success' : 'badge-error'}`}>
                      {product.active ? (
                        <>
                          <FiCheck size={12} /> Ativo
                        </>
                      ) : (
                        <>
                          <FiX size={12} /> Inativo
                        </>
                      )}
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <Link
                        to={`/admin/products/${product.id}/edit`}
                        className="btn btn-sm btn-outline"
                        title="Editar"
                      >
                        <FiEdit2 size={16} />
                      </Link>
                      <button
                        className="btn btn-sm btn-danger"
                        title="Remover"
                        onClick={() => setDeleteModal({ open: true, product })}
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, product: null })}
        title="Confirmar Remoção"
        size="sm"
      >
        <div className="delete-modal-content">
          <p>
            Tem certeza que deseja remover o ingrediente{' '}
            <strong>{deleteModal.product?.name}</strong>?
          </p>
          <p className="delete-warning">
            Esta ação irá desativar o ingrediente. Ele não aparecerá mais na vitrine.
          </p>
          <div className="delete-modal-actions">
            <button
              className="btn btn-outline"
              onClick={() => setDeleteModal({ open: false, product: null })}
              disabled={deleting}
            >
              Cancelar
            </button>
            <button
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Removendo...' : 'Remover'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
