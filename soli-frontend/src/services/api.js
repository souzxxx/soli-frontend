import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token de autenticação
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratar erros de resposta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Só redireciona para login se houver um token inválido/expirado
    // e a requisição NÃO for para rotas públicas
    if (error.response?.status === 401) {
      const token = localStorage.getItem('token');
      // Só limpa e redireciona se tinha um token (sessão expirou)
      // e não está já na página de login
      if (token && !window.location.pathname.includes('/login')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Não redireciona automaticamente - deixa o componente decidir
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authService = {
  login: async (email, password) => {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    const response = await api.post('/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },
};

// Ingredientes (Produtos)
export const ingredientService = {
  // Endpoint público para a vitrine (não requer autenticação)
  getPublic: async () => {
    const response = await api.get('/ingredients/public', {
      params: { limit: 100 },
    });
    return response.data;
  },

  // Endpoint protegido para admin
  getAll: async (activeOnly = true) => {
    const response = await api.get('/ingredients', {
      params: { active_only: activeOnly, limit: 100 },
    });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/ingredients/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/ingredients', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.patch(`/ingredients/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/ingredients/${id}`);
    return response.data;
  },
};

// Inventário
export const inventoryService = {
  getBalance: async () => {
    const response = await api.get('/inventory/balance');
    return response.data;
  },

  getBalanceById: async (ingredientId) => {
    const response = await api.get(`/inventory/balance/${ingredientId}`);
    return response.data;
  },

  getMovements: async (params = {}) => {
    const response = await api.get('/inventory/movements', { params });
    return response.data;
  },

  createMovement: async (data) => {
    const response = await api.post('/inventory/movements', data);
    return response.data;
  },
};

// Dashboard
export const dashboardService = {
  getStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },

  getLowStockAlerts: async (threshold = 10) => {
    const response = await api.get('/dashboard/alerts', {
      params: { threshold },
    });
    return response.data;
  },
};

// Receitas (Produtos)
export const recipeService = {
  // Endpoint público para a vitrine (não requer autenticação)
  getPublic: async () => {
    const response = await api.get('/recipes/public', { params: { limit: 100 } });
    return response.data;
  },

  // Endpoint público para detalhes com ingredientes
  getPublicById: async (id) => {
    const response = await api.get(`/recipes/public/${id}`);
    return response.data;
  },

  // Endpoints protegidos para admin
  getAll: async () => {
    const response = await api.get('/recipes', { params: { limit: 100 } });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/recipes/${id}`);
    return response.data;
  },

  getCost: async (id) => {
    const response = await api.get(`/recipes/${id}/cost`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/recipes', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.patch(`/recipes/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/recipes/${id}`);
    return response.data;
  },

  // Gerenciar ingredientes da receita
  addItem: async (recipeId, data) => {
    const response = await api.post(`/recipes/${recipeId}/items`, data);
    return response.data;
  },

  removeItem: async (recipeId, ingredientId) => {
    const response = await api.delete(`/recipes/${recipeId}/items/${ingredientId}`);
    return response.data;
  },
};

// Lotes
export const batchService = {
  getAll: async () => {
    const response = await api.get('/batches', { params: { limit: 100 } });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/batches/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/batches', data);
    return response.data;
  },

  produce: async (id, data) => {
    const response = await api.post(`/batches/${id}/produce`, data);
    return response.data;
  },
};

export default api;
