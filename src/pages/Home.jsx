import { ProductGrid } from '../components/ProductGrid'
import { UrbanCarousel } from '../components/UrbanCarousel'
import { Link } from 'react-router-dom'

export function Home({ products, onAdd, renderFeatured = (grid) => grid }) {
  return (
    <>
      <UrbanCarousel />
      <section className="hero">
        <div>
          <span>01 / SKATE CO.</span>
          <h1>El caos<br /><em>es nuestro.</em></h1>
          <p>Skate, diseño y actitud urbana desde Chile.</p>
          <Link className="button-link" to="/productos">Explorar productos →</Link>
        </div>
        <img src="/img/branding/nyc-skyline.jpg" alt="Silueta urbana de Nueva York" />
      </section>
      <section className="content-section">
        <div className="section-heading"><span>02 / DESTACADOS</span><h2>Lo que está rodando.</h2></div>
        {renderFeatured(<ProductGrid products={products.filter((product) => product.featured)} onAdd={onAdd} />)}
      </section>
      <section className="editorial">
        <h2>Camina lento<br /><em>pero con paso firme </em></h2>
        <p>Descubre videos, cultura y productos seleccionados para quienes convierten cada calle en una pista.</p>
      </section>
      <section className="content-section video-section">
        <div className="section-heading">
          <span>03 / CULTURA EN MOVIMIENTO</span>
          <h2>Así se rueda en CAOS.</h2>
        </div>
        <div className="ratio ratio-16x9">
          <video controls preload="metadata" poster="/img/branding/nyc-skyline.jpg">
            <source src="/media/video-caos.mp4" type="video/mp4" />
            Tu navegador no soporta video HTML5.
          </video>
        </div>
        <p className="video-caption">
          Un recorrido por la ciudad, la cultura skate y las piezas que dan forma a nuestra colección.
        </p>
      </section>
    </>
  )
}
