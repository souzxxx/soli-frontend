import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import { ingredientService } from '../../../services/api';
import '../Products/Products.css';

export default function IngredientForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    unit: 'g',
    cost_per_unit: '',
    supplier_name: '',
    active: true
  });

  const [loading, setLoading] = useState(false);
  const [loadingIngredient, setLoadingIngredient] = useState(isEditing);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isEditing) {
      loadIngredient();
    }
  }, [id]);

  const loadIngredient = async () => {
    try {
      setLoadingIngredient(true);
      const data = await ingredientService.getById(id);
      setFormData({
        name: data.name,
        unit: data.unit,
        cost_per_unit: data.cost_per_unit,
        supplier_name: data.supplier_name || '',
        active: data.active
      });
    } catch (err) {
      setError('Erro ao carregar ingrediente');
      console.error(err);
    } finally {
      setLoadingIngredient(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!formData.name.trim()) {
      setError('Nome é obrigatório');
      return;
    }

    if (!formData.cost_per_unit || Number(formData.cost_per_unit) <= 0) {
      setError('Custo por unidade deve ser maior que zero');
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...formData,
        cost_per_unit: Number(formData.cost_per_unit),
        supplier_name: formData.supplier_name || null
      };

      if (isEditing) {
        await ingredientService.update(id, payload);
      } else {
        await ingredientService.create(payload);
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/admin/ingredients');
      }, 1000);
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail || 'Erro ao salvar ingrediente';
      setError(errorMessage);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loadingIngredient) {
    return (
      <div className="product-form-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Carregando ingrediente...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="product-form-page">
      <div className="form-header">
        <Link to="/admin/ingredients" className="back-link">
          <FiArrowLeft size={20} />
          Voltar
        </Link>
        <h1>{isEditing ? 'Editar Ingrediente' : 'Novo Ingrediente'}</h1>
        <p className="form-subtitle">
          {isEditing
            ? 'Atualize as informações do ingrediente'
            : 'Preencha os dados para cadastrar um novo ingrediente'}
        </p>
      </div>

      <div className="form-container">
        {error && <div className="alert alert-error">{error}</div>}
        {success && (
          <div className="alert alert-success">
            Ingrediente {isEditing ? 'atualizado' : 'cadastrado'} com sucesso!
          </div>
        )}

        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-group">
            <label className="form-label" htmlFor="name">
              Nome do Ingrediente *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              className="form-input"
              placeholder="Ex: Óleo de Coco"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="unit">
                Unidade de Medida *
              </label>
              <select
                id="unit"
                name="unit"
                className="form-select"
                value={formData.unit}
                onChange={handleChange}
                disabled={loading}
              >
                <option value="g">Gramas (g)</option>
                <option value="ml">Mililitros (ml)</option>
                <option value="un">Unidades (un)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="cost_per_unit">
                Custo por Unidade (R$) *
              </label>
              <input
                type="number"
                id="cost_per_unit"
                name="cost_per_unit"
                className="form-input"
                placeholder="0.00"
                step="0.01"
                min="0"
                value={formData.cost_per_unit}
                onChange={handleChange}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="supplier_name">
              Nome do Fornecedor
            </label>
            <input
              type="text"
              id="supplier_name"
              name="supplier_name"
              className="form-input"
              placeholder="Ex: Fornecedor Natural LTDA"
              value={formData.supplier_name}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          {isEditing && (
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="active"
                  checked={formData.active}
                  onChange={handleChange}
                  disabled={loading}
                />
                Ingrediente ativo (disponível para uso)
              </label>
            </div>
          )}

          <div className="form-actions">
            <Link to="/admin/ingredients" className="btn btn-outline">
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
