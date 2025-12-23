import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { FiSave, FiArrowLeft, FiPlus, FiTrash2 } from 'react-icons/fi';
import { recipeService, ingredientService } from '../../../services/api';
import './Products.css';

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    yield_quantity: '',
    yield_unit: 'un',
    notes: '',
    items: []
  });

  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(isEditing);
  const [loadingIngredients, setLoadingIngredients] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Novo ingrediente para adicionar
  const [newItem, setNewItem] = useState({
    ingredient_id: '',
    quantity: '',
    waste_factor: '0'
  });

  useEffect(() => {
    loadIngredients();
    if (isEditing) {
      loadProduct();
    }
  }, [id]);

  const loadIngredients = async () => {
    try {
      setLoadingIngredients(true);
      const data = await ingredientService.getAll(true);
      setIngredients(data);
    } catch (err) {
      console.error('Erro ao carregar ingredientes:', err);
    } finally {
      setLoadingIngredients(false);
    }
  };

  const loadProduct = async () => {
    try {
      setLoadingProduct(true);
      const data = await recipeService.getById(id);
      setFormData({
        name: data.name,
        yield_quantity: data.yield_quantity,
        yield_unit: data.yield_unit,
        notes: data.notes || '',
        items: data.items || []
      });
    } catch (err) {
      setError('Erro ao carregar produto');
      console.error(err);
    } finally {
      setLoadingProduct(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNewItemChange = (e) => {
    const { name, value } = e.target;
    setNewItem((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddItem = () => {
    if (!newItem.ingredient_id || !newItem.quantity) {
      return;
    }

    const ingredientId = parseInt(newItem.ingredient_id);

    // Verifica se já existe
    if (formData.items.some(item => item.ingredient_id === ingredientId)) {
      setError('Este ingrediente já foi adicionado');
      return;
    }

    const ingredient = ingredients.find(i => i.id === ingredientId);

    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          ingredient_id: ingredientId,
          ingredient_name: ingredient?.name,
          quantity: parseFloat(newItem.quantity),
          waste_factor: parseFloat(newItem.waste_factor) || 0
        }
      ]
    }));

    setNewItem({
      ingredient_id: '',
      quantity: '',
      waste_factor: '0'
    });
    setError(null);
  };

  const handleRemoveItem = (ingredientId) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter(item => item.ingredient_id !== ingredientId)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Validação básica
    if (!formData.name.trim()) {
      setError('Nome é obrigatório');
      return;
    }

    if (!formData.yield_quantity || Number(formData.yield_quantity) <= 0) {
      setError('Quantidade de rendimento deve ser maior que zero');
      return;
    }

    if (formData.items.length === 0) {
      setError('Adicione pelo menos um ingrediente ao produto');
      return;
    }

    try {
      setLoading(true);

      const payload = {
        name: formData.name,
        yield_quantity: Number(formData.yield_quantity),
        yield_unit: formData.yield_unit,
        notes: formData.notes || null,
        items: formData.items.map(item => ({
          ingredient_id: item.ingredient_id,
          quantity: Number(item.quantity),
          waste_factor: Number(item.waste_factor) || 0
        }))
      };

      if (isEditing) {
        // Atualiza dados básicos
        await recipeService.update(id, {
          name: payload.name,
          yield_quantity: payload.yield_quantity,
          yield_unit: payload.yield_unit,
          notes: payload.notes
        });

        // Atualiza ingredientes (adiciona/atualiza cada um)
        for (const item of payload.items) {
          await recipeService.addItem(id, item);
        }
      } else {
        await recipeService.create(payload);
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/admin/products');
      }, 1000);
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail || 'Erro ao salvar produto';
      setError(errorMessage);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getIngredientName = (ingredientId) => {
    const ingredient = ingredients.find(i => i.id === ingredientId);
    return ingredient?.name || 'Ingrediente não encontrado';
  };

  const getIngredientUnit = (ingredientId) => {
    const ingredient = ingredients.find(i => i.id === ingredientId);
    return ingredient?.unit || '';
  };

  if (loadingProduct || loadingIngredients) {
    return (
      <div className="product-form-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="product-form-page">
      <div className="form-header">
        <Link to="/admin/products" className="back-link">
          <FiArrowLeft size={20} />
          Voltar
        </Link>
        <h1>{isEditing ? 'Editar Produto' : 'Novo Produto'}</h1>
        <p className="form-subtitle">
          {isEditing
            ? 'Atualize as informações do produto'
            : 'Preencha os dados para cadastrar um novo produto'}
        </p>
      </div>

      <div className="form-container">
        {error && <div className="alert alert-error">{error}</div>}
        {success && (
          <div className="alert alert-success">
            Produto {isEditing ? 'atualizado' : 'cadastrado'} com sucesso!
          </div>
        )}

        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-group">
            <label className="form-label" htmlFor="name">
              Nome do Produto *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              className="form-input"
              placeholder="Ex: Shampoo Sólido de Lavanda"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="yield_quantity">
                Quantidade de Rendimento *
              </label>
              <input
                type="number"
                id="yield_quantity"
                name="yield_quantity"
                className="form-input"
                placeholder="Ex: 10"
                step="1"
                min="1"
                value={formData.yield_quantity}
                onChange={handleChange}
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="yield_unit">
                Unidade de Medida *
              </label>
              <select
                id="yield_unit"
                name="yield_unit"
                className="form-select"
                value={formData.yield_unit}
                onChange={handleChange}
                disabled={loading}
              >
                <option value="un">Unidades</option>
                <option value="g">Gramas</option>
                <option value="ml">Mililitros</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="notes">
              Descrição
            </label>
            <textarea
              id="notes"
              name="notes"
              className="form-textarea"
              placeholder="Descreva o produto..."
              value={formData.notes}
              onChange={handleChange}
              disabled={loading}
              rows={3}
            />
          </div>

          {/* Ingredientes */}
          <div className="form-section">
            <h3>Ingredientes do Produto</h3>

            {/* Lista de ingredientes adicionados */}
            {formData.items.length > 0 && (
              <div className="items-list">
                {formData.items.map((item) => (
                  <div key={item.ingredient_id} className="item-row">
                    <span className="item-name">
                      {item.ingredient_name || getIngredientName(item.ingredient_id)}
                    </span>
                    <span className="item-quantity">
                      {Number(item.quantity).toFixed(2)} {getIngredientUnit(item.ingredient_id)}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => handleRemoveItem(item.ingredient_id)}
                      disabled={loading}
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Adicionar novo ingrediente */}
            <div className="add-item-form">
              <div className="add-item-row">
                <select
                  name="ingredient_id"
                  className="form-select"
                  value={newItem.ingredient_id}
                  onChange={handleNewItemChange}
                  disabled={loading}
                >
                  <option value="">Selecione um ingrediente</option>
                  {ingredients
                    .filter(i => !formData.items.some(item => item.ingredient_id === i.id))
                    .map((ingredient) => (
                      <option key={ingredient.id} value={ingredient.id}>
                        {ingredient.name} ({ingredient.unit})
                      </option>
                    ))}
                </select>

                <input
                  type="number"
                  name="quantity"
                  className="form-input"
                  placeholder="Quantidade"
                  step="0.01"
                  min="0"
                  value={newItem.quantity}
                  onChange={handleNewItemChange}
                  disabled={loading}
                />

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAddItem}
                  disabled={loading || !newItem.ingredient_id || !newItem.quantity}
                >
                  <FiPlus size={16} />
                  Adicionar
                </button>
              </div>
            </div>

            {formData.items.length === 0 && (
              <p className="items-empty">
                Nenhum ingrediente adicionado. Adicione pelo menos um ingrediente ao produto.
              </p>
            )}
          </div>

          <div className="form-actions">
            <Link to="/admin/products" className="btn btn-outline">
              Cancelar
            </Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <span
                    className="spinner"
                    style={{ width: 18, height: 18 }}
                  ></span>
                  Salvando...
                </>
              ) : (
                <>
                  <FiSave size={18} />
                  {isEditing ? 'Atualizar' : 'Cadastrar'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
