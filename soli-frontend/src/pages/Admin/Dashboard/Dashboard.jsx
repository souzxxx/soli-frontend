import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiPackage,
  FiDollarSign,
  FiTrendingUp,
  FiAlertTriangle,
  FiPlus,
  FiList,
  FiRefreshCw
} from 'react-icons/fi';
import { dashboardService, ingredientService, inventoryService } from '../../../services/api';
import './Dashboard.css';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsData, alertsData, ingredientsData, inventoryData] = await Promise.all([
        dashboardService.getStats().catch(() => null),
        dashboardService.getLowStockAlerts(10).catch(() => []),
        ingredientService.getAll(true).catch(() => []),
        inventoryService.getBalance().catch(() => [])
      ]);

      setStats(statsData);
      setAlerts(alertsData);
      setIngredients(ingredientsData);
      setInventory(inventoryData);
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
            Gerencie seus ingredientes e acompanhe as estatísticas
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
            <span className="stat-label">Total de Ingredientes</span>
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
          <div className="stat-icon stat-icon-info">
            <FiTrendingUp size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Produção Mensal</span>
            <span className="stat-value">
              {stats?.total_products_produced || 0} un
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
            <span>Novo Ingrediente</span>
          </Link>
          <Link to="/admin/products" className="action-card">
            <FiList size={32} />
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

        {/* Recent Ingredients */}
        <div className="dashboard-section">
          <h2>
            <FiPackage size={20} />
            Ingredientes Recentes
          </h2>
          {ingredients.length === 0 ? (
            <div className="empty-section">
              <p>Nenhum ingrediente cadastrado</p>
              <Link to="/admin/products/new" className="btn btn-primary btn-sm">
                <FiPlus size={16} />
                Adicionar primeiro ingrediente
              </Link>
            </div>
          ) : (
            <div className="ingredients-list">
              {ingredients.slice(0, 5).map((ingredient) => (
                <div key={ingredient.id} className="ingredient-item">
                  <div className="ingredient-info">
                    <span className="ingredient-name">{ingredient.name}</span>
                    <span className="ingredient-price">
                      {formatCurrency(ingredient.cost_per_unit)}/{ingredient.unit}
                    </span>
                  </div>
                  <span className={`badge ${ingredient.active ? 'badge-success' : 'badge-error'}`}>
                    {ingredient.active ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
              ))}
              {ingredients.length > 5 && (
                <Link to="/admin/products" className="view-all-link">
                  Ver todos os ingredientes →
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Inventory Balance */}
        <div className="dashboard-section full-width">
          <h2>
            <FiDollarSign size={20} />
            Balanço de Inventário
          </h2>
          {inventory.length === 0 ? (
            <div className="empty-section">
              <p>Nenhum movimento de inventário registrado</p>
            </div>
          ) : (
            <div className="inventory-table-container">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Ingrediente</th>
                    <th>Balanço</th>
                    <th>Unidade</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.slice(0, 10).map((item) => (
                    <tr key={item.ingredient_id}>
                      <td>{item.ingredient_name}</td>
                      <td className={Number(item.balance) < 10 ? 'low-stock' : ''}>
                        {Number(item.balance).toFixed(2)}
                      </td>
                      <td>{item.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
