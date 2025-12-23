import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiPackage,
  FiDollarSign,
  FiTrendingUp,
  FiAlertTriangle,
  FiPlus,
  FiList,
  FiRefreshCw,
  FiLayers
} from 'react-icons/fi';
import { dashboardService, recipeService, ingredientService } from '../../../services/api';
import './Dashboard.css';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsData, alertsData, recipesData, ingredientsData] = await Promise.all([
        dashboardService.getStats().catch(() => null),
        dashboardService.getLowStockAlerts(10).catch(() => []),
        recipeService.getAll().catch(() => []),
        ingredientService.getAll(true).catch(() => [])
      ]);

      setStats(statsData);
      setAlerts(alertsData);
      setRecipes(recipesData);
      setIngredients(ingredientsData);
    } catch (err) {
      setError('Erro ao carregar dados do dashboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0);
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Painel Administrativo</h1>
          <p className="dashboard-subtitle">
            Gerencie seus produtos e acompanhe as estatísticas
          </p>
        </div>
        <button className="btn btn-outline" onClick={loadDashboardData}>
          <FiRefreshCw size={18} />
          Atualizar
        </button>
      </div>

      {error && (
        <div className="alert alert-warning">{error}</div>
      )}

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon-primary">
            <FiPackage size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Produtos Cadastrados</span>
            <span className="stat-value">{recipes.length}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-secondary">
            <FiLayers size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Ingredientes Ativos</span>
            <span className="stat-value">{ingredients.length}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-success">
            <FiDollarSign size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Valor do Inventário</span>
            <span className="stat-value">
              {formatCurrency(stats?.total_inventory_value)}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-warning">
            <FiAlertTriangle size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Estoque Baixo</span>
            <span className="stat-value">{alerts.length}</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Ações Rápidas</h2>
        <div className="actions-grid">
          <Link to="/admin/products/new" className="action-card">
            <FiPlus size={32} />
            <span>Novo Produto</span>
          </Link>
          <Link to="/admin/products" className="action-card">
            <FiList size={32} />
            <span>Gerenciar Produtos</span>
          </Link>
          <Link to="/admin/ingredients" className="action-card">
            <FiLayers size={32} />
            <span>Gerenciar Ingredientes</span>
          </Link>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Low Stock Alerts */}
        <div className="dashboard-section">
          <h2>
            <FiAlertTriangle size={20} />
            Alertas de Estoque Baixo
          </h2>
          {alerts.length === 0 ? (
            <div className="empty-section">
              <p>Nenhum alerta de estoque baixo</p>
            </div>
          ) : (
            <div className="alerts-list">
              {alerts.map((alert) => (
                <div key={alert.ingredient_id} className="alert-item">
                  <div className="alert-info">
                    <span className="alert-name">{alert.name}</span>
                    <span className="alert-balance">
                      {Number(alert.current_balance).toFixed(2)} {alert.unit}
                    </span>
                  </div>
                  <span className="badge badge-warning">Baixo</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Products (Recipes) */}
        <div className="dashboard-section">
          <h2>
            <FiPackage size={20} />
            Produtos Recentes
          </h2>
          {recipes.length === 0 ? (
            <div className="empty-section">
              <p>Nenhum produto cadastrado</p>
              <Link to="/admin/products/new" className="btn btn-primary btn-sm">
                <FiPlus size={16} />
                Adicionar primeiro produto
              </Link>
            </div>
          ) : (
            <div className="ingredients-list">
              {recipes.slice(0, 5).map((recipe) => (
                <div key={recipe.id} className="ingredient-item">
                  <div className="ingredient-info">
                    <span className="ingredient-name">{recipe.name}</span>
                    <span className="ingredient-price">
                      Rende: {Number(recipe.yield_quantity).toFixed(0)} {recipe.yield_unit}
                    </span>
                  </div>
                  <span className="badge badge-primary">
                    {recipe.items?.length || 0} ingredientes
                  </span>
                </div>
              ))}
              {recipes.length > 5 && (
                <Link to="/admin/products" className="view-all-link">
                  Ver todos os produtos →
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Production Stats */}
        <div className="dashboard-section full-width">
          <h2>
            <FiTrendingUp size={20} />
            Estatísticas de Produção
          </h2>
          <div className="production-stats">
            <div className="production-stat">
              <span className="production-label">Produção Mensal</span>
              <span className="production-value">
                {stats?.total_products_produced || 0} unidades
              </span>
            </div>
            <div className="production-stat">
              <span className="production-label">Custo Mensal de Produção</span>
              <span className="production-value">
                {formatCurrency(stats?.monthly_production_cost)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
