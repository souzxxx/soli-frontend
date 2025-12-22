import { FiHeart, FiMail, FiMapPin } from 'react-icons/fi';
import './Footer.css';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <div className="footer-brand">
            <span className="footer-icon">🌿</span>
            <h3>SOLI</h3>
          </div>
          <p className="footer-description">
            Cosméticos sólidos artesanais produzidos com amor e consciência ambiental,
            apoiando uma comunidade carente.
          </p>
        </div>

        <div className="footer-section">
          <h4>Contato</h4>
          <div className="footer-contact">
            <p>
              <FiMail size={16} />
              <span>contato@soli.com.br</span>
            </p>
            <p>
              <FiMapPin size={16} />
              <span>São Paulo, Brasil</span>
            </p>
          </div>
        </div>

        <div className="footer-section">
          <h4>Sobre Nós</h4>
          <p className="footer-about">
            Projeto social que capacita e gera renda para comunidades carentes através
            da produção de cosméticos sólidos sustentáveis.
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {currentYear} SOLI - Cosméticos Sólidos.
          Feito com <FiHeart className="footer-heart" /> para o planeta.
        </p>
      </div>
    </footer>
  );
}
