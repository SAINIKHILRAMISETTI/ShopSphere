import { Link } from 'react-router-dom';
import { XMarkIcon, ScaleIcon } from '@heroicons/react/24/outline';
import { useCompare } from '../context/CompareContext';
import { formatPrice } from '../utils/formatPrice';
import SEO from '../components/common/SEO';

const Compare = () => {
  const { items, removeFromCompare, clearCompare } = useCompare();

  if (items.length === 0) {
    return (
      <>
        <SEO title="Compare Products" />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <ScaleIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h1 className="section-title mb-4">No Products to Compare</h1>
          <p className="text-gray-500 mb-6">Add up to 4 products to compare features side by side.</p>
          <Link to="/products" className="btn-primary">Browse Products</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO title="Compare Products" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="section-title">Compare Products ({items.length})</h1>
          <button onClick={clearCompare} className="btn-secondary text-sm">Clear All</button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr>
                <th className="p-4 text-left text-sm font-medium text-gray-500 w-32">Feature</th>
                {items.map((product) => (
                  <th key={product._id} className="p-4 text-center w-48">
                    <div className="card p-4 relative">
                      <button
                        onClick={() => removeFromCompare(product._id)}
                        className="absolute top-2 right-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                      <img src={product.images?.[0]} alt={product.name} className="w-24 h-24 object-cover mx-auto rounded-lg mb-3" />
                      <Link to={`/products/${product.slug}`} className="font-medium text-sm hover:text-primary-600 line-clamp-2">
                        {product.name}
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-gray-100 dark:border-gray-800">
                <td className="p-4 font-medium">Price</td>
                {items.map((p) => (
                  <td key={p._id} className="p-4 text-center font-bold">{formatPrice(p.price)}</td>
                ))}
              </tr>
              <tr className="border-t border-gray-100 dark:border-gray-800">
                <td className="p-4 font-medium">Brand</td>
                {items.map((p) => (
                  <td key={p._id} className="p-4 text-center">{p.brand || '—'}</td>
                ))}
              </tr>
              <tr className="border-t border-gray-100 dark:border-gray-800">
                <td className="p-4 font-medium">Rating</td>
                {items.map((p) => (
                  <td key={p._id} className="p-4 text-center">{p.ratings?.toFixed(1) || '—'} ({p.numReviews || 0})</td>
                ))}
              </tr>
              <tr className="border-t border-gray-100 dark:border-gray-800">
                <td className="p-4 font-medium">Stock</td>
                {items.map((p) => (
                  <td key={p._id} className="p-4 text-center">{p.stock > 0 ? `${p.stock} available` : 'Out of stock'}</td>
                ))}
              </tr>
              <tr className="border-t border-gray-100 dark:border-gray-800">
                <td className="p-4 font-medium">Category</td>
                {items.map((p) => (
                  <td key={p._id} className="p-4 text-center">{p.category?.name || '—'}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default Compare;
