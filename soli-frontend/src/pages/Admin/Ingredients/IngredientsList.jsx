import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiRefreshCw,
  FiCheck,
  FiX,
  FiArrowLeft
} from 'react-icons/fi';
import { ingredientService } from '../../../services/api';
import Modal from '../../../components/Modal';
import '../Products/Products.css';

export default function IngredientsList() {
  const [ingredients, setIngredients] = useState([]);
  const [filteredIngredients, setFilteredIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, ingredient: null });
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadIngredients();
  }, [showInactive]);

  useEffect(() => {
    filterIngredients();
  }, [searchTerm, ingredients]);

  const loadIngredients = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await ingredientService.getAll(!showInactive);
      setIngredients(data);
    } catch (err) {
      setError('Erro ao carregar ingredientes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterIngredients = () => {
    if (!searchTerm) {
      setFilteredIngredients(ingredients);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = ingredients.filter(
      (i) =>
        i.name.toLowerCase().includes(term) ||
        i.supplier_name?.toLowerCase().includes(term)
    );
    setFilteredIngredients(filtered);
  };

  const handleDelete = async () => {
    if (!deleteModal.ingredient) return;

    try {
      setDeleting(true);
      await ingredientService.delete(deleteModal.ingredient.id);
      setDeleteModal({ open: false, ingredient: null });
      loadIngredients();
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
          <Link to="/admin" className="back-link" style={{ marginBottom: '0.5rem', display: 'inline-flex' }}>
            <FiArrowLeft size={16} />
            Voltar ao Dashboard
          </Link>
          <h1>Gerenciar Ingredientes</h1>
          <p className="products-subtitle">
            Ingredientes disponíveis para usar nos produtos
          </p>
        </div>
        <Link to="/admin/ingredients/new" className="btn btn-primary">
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

          <button className="btn btn-outline btn-sm" onClick={loadIngredients}>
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
      ) : filteredIngredients.length === 0 ? (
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
              <Link to="/admin/ingredients/new" className="btn btn-primary">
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
              {filteredIngredients.map((ingredient) => (
                <tr key={ingredient.id} className={!ingredient.active ? 'inactive' : ''}>
                  <td>
                    <span className="product-name">{ingredient.name}</span>
                  </td>
                  <td>{unitLabels[ingredient.unit] || ingredient.unit}</td>
                  <td>{formatCurrency(ingredient.cost_per_unit)}</td>
                  <td>{ingredient.supplier_name || '-'}</td>
                  <td>
                    <span className={`badge ${ingredient.active ? 'badge-success' : 'badge-error'}`}>
                      {ingredient.active ? (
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
                        to={`/admin/ingredients/${ingredient.id}/edit`}
                        className="btn btn-sm btn-outline"
                        title="Editar"
                      >
                        <FiEdit2 size={16} />
                      </Link>
                      <button
                        className="btn btn-sm btn-danger"
                        title="Remover"
                        onClick={() => setDeleteModal({ open: true, ingredient })}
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
        onClose={() => setDeleteModal({ open: false, ingredient: null })}
        title="Confirmar Remoção"
        size="sm"
      >
        <div className="delete-modal-content">
          <p>
            Tem certeza que deseja remover o ingrediente{' '}
            <strong>{deleteModal.ingredient?.name}</strong>?
          </p>
          <p className="delete-warning">
            Esta ação irá desativar o ingrediente. Ele não poderá ser usado em novos produtos.
          </p>
          <div className="delete-modal-actions">
            <button
              className="btn btn-outline"
              onClick={() => setDeleteModal({ open: false, ingredient: null })}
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
