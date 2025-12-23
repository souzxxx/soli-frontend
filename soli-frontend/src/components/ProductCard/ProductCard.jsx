import { FiPackage, FiEye } from 'react-icons/fi';
import './ProductCard.css';

export default function ProductCard({ product, featured = false, onViewDetails }) {
  const unitLabels = {
    g: 'gramas',
    ml: 'ml',
    un: 'unidades'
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

    const nameLower = name.toLowerCase();
    for (const [key, emoji] of Object.entries(images)) {
      if (nameLower.includes(key)) {
        return emoji;
      }
    }
    return '🌿';
  };

  return (
    <div className={`product-card ${featured ? 'featured' : ''}`}>
      {featured && <span className="product-badge">Destaque</span>}

      <div className="product-image">
        <span className="product-emoji">{getProductImage(product.name)}</span>
      </div>

      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>

        {product.notes && (
          <p className="product-description">{product.notes}</p>
        )}

        <div className="product-details">
          <div className="product-unit">
            <FiPackage size={14} />
            <span>
              Rende: {Number(product.yield_quantity).toFixed(0)} {unitLabels[product.yield_unit] || product.yield_unit}
            </span>
          </div>
        </div>

        <button
          className="btn btn-outline btn-sm product-btn"
          onClick={() => onViewDetails && onViewDetails(product)}
        >
          <FiEye size={16} />
          Ver Ingredientes
        </button>
      </div>
    </div>
  );
}
