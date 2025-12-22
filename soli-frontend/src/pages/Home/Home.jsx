import { useState, useEffect } from 'react';
import { FiDroplet, FiHeart, FiGlobe } from 'react-icons/fi';
import ProductCard from '../../components/ProductCard';
import { ingredientService } from '../../services/api';
import './Home.css';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      // Usa endpoint público (não requer autenticação)
      const data = await ingredientService.getPublic();
      setProducts(data);
      // Pega os 4 primeiros como destaques (pode ser configurado no backend futuramente)
      setFeaturedProducts(data.slice(0, 4));
    } catch (err) {
      setError('Não foi possível carregar os produtos. Tente novamente mais tarde.');
      console.error('Erro ao carregar produtos:', err);
    } finally {
      setLoading(false);
    }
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
      {featuredProducts.length > 0 && (
        <section className="featured-section">
          <div className="container">
            <h2 className="section-title">Destaques</h2>
            <p className="section-subtitle">
              Conheça nossos ingredientes mais especiais
            </p>

            {loading ? (
              <div className="loading-container">
                <div className="spinner"></div>
                <p>Carregando produtos...</p>
              </div>
            ) : error ? (
              <div className="alert alert-error">{error}</div>
            ) : (
              <div className="products-grid grid grid-4">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} featured />
                ))}
              </div>
            )}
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
                Nossos ingredientes são cuidadosamente selecionados, priorizando
                fornecedores locais e práticas sustentáveis. Sem plástico, sem
                crueldade animal, apenas ingredientes puros e naturais.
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
          <h2 className="section-title">Nossos Ingredientes</h2>
          <p className="section-subtitle">
            Ingredientes naturais e de qualidade para cosméticos sólidos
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
                <ProductCard key={product.id} product={product} />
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
              Cada ingrediente que utilizamos conta uma história de sustentabilidade
              e impacto social. Junte-se a nós nessa jornada.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
