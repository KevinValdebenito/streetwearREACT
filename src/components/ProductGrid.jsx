import { ProductCard } from './ProductCard'

export function ProductGrid({ products, onAdd }) {
  if (!products.length) return <p className="empty-state">No encontramos productos con esos filtros.</p>
  return (
    <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
      {products.map((product) => (
        <div className="col" key={product.id}>
          <ProductCard product={product} onAdd={onAdd} />
        </div>
      ))}
    </div>
  )
}
