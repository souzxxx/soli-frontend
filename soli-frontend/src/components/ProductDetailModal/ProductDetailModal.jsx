import { useState, useEffect } from 'react';
import { FiPackage, FiList } from 'react-icons/fi';
import Modal from '../Modal';
import { recipeService } from '../../services/api';
import './ProductDetailModal.css';

export default function ProductDetailModal({ isOpen, onClose, product }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && product) {
      loadProductDetails();
    }
  }, [isOpen, product]);

  const loadProductDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await recipeService.getPublicById(product.id);
      setDetails(data);
    } catch (err) {
      setError('Não foi possível carregar os detalhes do produto.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getProductImage = (name) => {
    const images = {
      'shampoo': '🧴',
      'sabonete': '🧼',
      'condicionador': '🧴',
      'desodorante': '🌿',
      'hidratante': '💧',
      'óleo': '🫒',
      'manteiga': '🧈',
      'cera': '🕯️',
      'argila': '🏺',
      'sal': '🧂',
      'esfoliante': '✨',
      'bálsamo': '💋',
      'protetor': '☀️',
      'creme': '🧴',
      'loção': '💧',
      'máscara': '🎭',
    };

    const nameLower = (name || '').toLowerCase();
    for (const [key, emoji] of Object.entries(images)) {
      if (nameLower.includes(key)) {
        return emoji;
      }
    }
    return '🌿';
  };

  const unitLabels = {
    g: 'gramas',
    ml: 'ml',
    un: 'unidades'
  };

  if (!product) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={product.name} size="md">
      <div className="product-detail">
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Carregando detalhes...</p>
          </div>
        ) : error ? (
          <div className="alert alert-error">{error}</div>
        ) : details ? (
          <>
            <div className="product-detail-header">
              <div className="product-detail-image">
                <span className="product-detail-emoji">
                  {getProductImage(details.name)}
                </span>
              </div>
              <div className="product-detail-info">
                <h2>{details.name}</h2>
                {details.notes && (
                  <p className="product-detail-notes">{details.notes}</p>
                )}
                <div className="product-detail-yield">
                  <FiPackage size={16} />
                  <span>
                    Rende: {Number(details.yield_quantity).toFixed(0)}{' '}
                    {unitLabels[details.yield_unit] || details.yield_unit}
                  </span>
                </div>
              </div>
            </div>

            <div className="product-detail-ingredients">
              <h3>
                <FiList size={18} />
                Ingredientes Utilizados
              </h3>
              {details.ingredients && details.ingredients.length > 0 ? (
                <ul className="ingredients-list">
                  {details.ingredients.map((ingredient, index) => (
                    <li key={index} className="ingredient-item">
                      <span className="ingredient-name">
                        {ingredient.ingredient_name}
                      </span>
                      <span className="ingredient-quantity">
                        {Number(ingredient.quantity).toFixed(2)} {ingredient.unit}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="no-ingredients">
                  Nenhum ingrediente cadastrado para este produto.
                </p>
              )}
            </div>

            <div className="product-detail-footer">
              <p className="eco-message">
                🌱 Todos os nossos ingredientes são naturais e sustentáveis
              </p>
            </div>
          </>
        ) : null}
      </div>
    </Modal>
  );
}
