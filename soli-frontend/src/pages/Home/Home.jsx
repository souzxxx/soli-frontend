import { useState, useEffect } from 'react';
import { FiDroplet, FiHeart, FiGlobe } from 'react-icons/fi';
import ProductCard from '../../components/ProductCard';
import ProductDetailModal from '../../components/ProductDetailModal';
import { recipeService } from '../../services/api';
import './Home.css';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      // Usa endpoint público de recipes (produtos)
      const data = await recipeService.getPublic();
      setProducts(data);
      // Pega os 4 primeiros como destaques
      setFeaturedProducts(data.slice(0, 4));
    } catch (err) {
      setError('Não foi possível carregar os produtos. Tente novamente mais tarde.');
      console.error('Erro ao carregar produtos:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedProduct(null);
  };

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content container">
          <h1 className="hero-title">
            Cosméticos Sólidos
            <span className="hero-highlight">Naturais e Sustentáveis</span>
          </h1>
          <p className="hero-subtitle">
            Produtos artesanais feitos com amor, cuidando de você e do planeta
            enquanto transformamos vidas em nossa comunidade.
          </p>
          <div className="hero-badges">
            <div className="hero-badge">
              <FiDroplet size={24} />
              <span>100% Natural</span>
            </div>
            <div className="hero-badge">
              <FiHeart size={24} />
              <span>Projeto Social</span>
            </div>
            <div className="hero-badge">
              <FiGlobe size={24} />
              <span>Eco-friendly</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {!loading && featuredProducts.length > 0 && (
        <section className="featured-section">
          <div className="container">
            <h2 className="section-title">Destaques</h2>
            <p className="section-subtitle">
              Conheça nossos produtos mais especiais
            </p>

            <div className="products-grid grid grid-4">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  featured
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      <section className="about-section">
        <div className="container">
          <div className="about-content">
            <div className="about-text">
              <h2>Nossa Missão</h2>
              <p>
                A SOLI nasceu do desejo de criar cosméticos que fazem bem para você,
                para o planeta e para a comunidade. Cada produto que você adquire
                ajuda a gerar renda e capacitação para famílias em situação de
                vulnerabilidade social.
              </p>
              <p>
                Nossos produtos são cuidadosamente desenvolvidos com ingredientes
                naturais e sustentáveis. Sem plástico, sem crueldade animal,
                apenas o melhor da natureza.
              </p>
            </div>
            <div className="about-image">
              <div className="about-emoji">🌱</div>
            </div>
          </div>
        </div>
      </section>

      {/* All Products */}
      <section className="products-section">
        <div className="container">
          <h2 className="section-title">Nossos Produtos</h2>
          <p className="section-subtitle">
            Cosméticos sólidos artesanais feitos com ingredientes naturais
          </p>

          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Carregando...</p>
            </div>
          ) : error ? (
            <div className="alert alert-error">{error}</div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <span className="empty-emoji">🌿</span>
              <h3>Nenhum produto disponível</h3>
              <p>Em breve teremos novos produtos. Volte mais tarde!</p>
            </div>
          ) : (
            <div className="products-grid grid grid-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Faça Parte Dessa Mudança</h2>
            <p>
              Cada produto que você escolhe conta uma história de sustentabilidade
              e impacto social. Junte-se a nós nessa jornada por um mundo melhor.
            </p>
          </div>
        </div>
      </section>

      {/* Product Detail Modal */}
      <ProductDetailModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        product={selectedProduct}
      />
    </div>
  );
}
