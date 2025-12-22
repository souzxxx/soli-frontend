import { FiPackage } from 'react-icons/fi';
import './ProductCard.css';

export default function ProductCard({ product, featured = false }) {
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

        <div className="product-details">
          <div className="product-unit">
            <FiPackage size={14} />
            <span>Unidade: {unitLabels[product.unit] || product.unit}</span>
          </div>

          {product.supplier_name && (
            <p className="product-supplier">
              Fornecedor: {product.supplier_name}
            </p>
          )}
        </div>

        <div className="product-price">
          <span className="price-label">Custo por unidade:</span>
          <span className="price-value">
            R$ {Number(product.cost_per_unit).toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
