import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { StarIcon, MinusIcon, PlusIcon, TruckIcon, ShieldCheckIcon } from '@heroicons/react/24/solid';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import api from '../services/api';
import { formatPrice, calculateDiscount } from '../utils/formatPrice';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/products/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SEO from '../components/common/SEO';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState({});
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const [prodRes, relRes] = await Promise.all([
          api.get(`/products/${slug}`),
          api.get(`/products/${slug}/related`),
        ]);
        setProduct(prodRes.data.product);
        setRelated(relRes.data.products);
        if (prodRes.data.product.variants?.length) {
          setSelectedVariant({
            size: prodRes.data.product.variants[0].size,
            color: prodRes.data.product.variants[0].color,
          });
        }
      } catch {
        toast.error('Product not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  const handleAddToCart = () => {
    addToCart(product._id, quantity, selectedVariant);
  };

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/products/${slug}/reviews`, reviewForm);
      toast.success('Review submitted!');
      const { data } = await api.get(`/products/${slug}`);
      setProduct(data.product);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;
  if (!product) return <div className="text-center py-16">Product not found</div>;

  const discount = calculateDiscount(product.price, product.comparePrice);
  const sizes = [...new Set(product.variants?.map((v) => v.size).filter(Boolean))];
  const colors = [...new Set(product.variants?.map((v) => v.color).filter(Boolean))];

  return (
    <>
      <SEO title={product.name} description={product.shortDescription || product.description?.slice(0, 160)} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="aspect-square rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 mb-4">
              <LazyLoadImage src={product.images[selectedImage]} alt={product.name} className="w-full h-full object-cover" effect="blur" />
            </motion.div>
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)} className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${selectedImage === i ? 'border-primary-600' : 'border-transparent'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <Link to="/products" className="hover:text-primary-600">Products</Link>
              <span>/</span>
              <span>{product.category?.name}</span>
            </div>

            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>

            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <StarIcon key={i} className={`w-5 h-5 ${i < Math.round(product.ratings) ? 'text-yellow-400' : 'text-gray-300'}`} />
                ))}
              </div>
              <span className="text-sm text-gray-500">({product.numReviews} reviews)</span>
            </div>

            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl font-bold">{formatPrice(product.price)}</span>
              {discount > 0 && (
                <>
                  <span className="text-lg text-gray-400 line-through">{formatPrice(product.comparePrice)}</span>
                  <span className="bg-red-100 text-red-600 text-sm font-bold px-2 py-1 rounded">-{discount}%</span>
                </>
              )}
            </div>

            <p className="text-gray-600 dark:text-gray-400 mb-6">{product.description}</p>

            {sizes.length > 0 && (
              <div className="mb-4">
                <h3 className="font-medium mb-2">Size</h3>
                <div className="flex gap-2">
                  {sizes.map((size) => (
                    <button key={size} onClick={() => setSelectedVariant((v) => ({ ...v, size }))} className={`px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${selectedVariant.size === size ? 'border-primary-600 bg-primary-50 text-primary-600' : 'border-gray-300 hover:border-gray-400'}`}>
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {colors.length > 0 && (
              <div className="mb-6">
                <h3 className="font-medium mb-2">Color</h3>
                <div className="flex gap-2">
                  {colors.map((color) => (
                    <button key={color} onClick={() => setSelectedVariant((v) => ({ ...v, color }))} className={`px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${selectedVariant.color === color ? 'border-primary-600 bg-primary-50 text-primary-600' : 'border-gray-300 hover:border-gray-400'}`}>
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-gray-300 dark:border-gray-700 rounded-lg">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-l-lg"><MinusIcon className="w-5 h-5" /></button>
                <span className="px-4 py-2 font-medium">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-r-lg"><PlusIcon className="w-5 h-5" /></button>
              </div>
              <span className="text-sm text-gray-500">{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span>
            </div>

            <div className="flex gap-3 mb-8">
              <button onClick={handleAddToCart} disabled={product.stock === 0} className="btn-primary flex-1 py-3">Add to Cart</button>
              <button onClick={handleAddToCart} disabled={product.stock === 0} className="btn-outline flex-1 py-3">Buy Now</button>
            </div>

            <div className="flex gap-6 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-2"><TruckIcon className="w-5 h-5 text-primary-600" /> Free delivery over ₹500</div>
              <div className="flex items-center gap-2"><ShieldCheckIcon className="w-5 h-5 text-primary-600" /> Secure payment</div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-16">
          <h2 className="section-title mb-6">Customer Reviews</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <form onSubmit={handleReview} className="card p-6">
              <h3 className="font-semibold mb-4">Write a Review</h3>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Rating</label>
                <select value={reviewForm.rating} onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })} className="input-field">
                  {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} Stars</option>)}
                </select>
              </div>
              <textarea value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} placeholder="Share your experience..." className="input-field mb-4" rows={4} required />
              <button type="submit" className="btn-primary w-full">Submit Review</button>
            </form>

            <div className="lg:col-span-2 space-y-4">
              {product.reviews?.length === 0 ? (
                <p className="text-gray-500">No reviews yet. Be the first!</p>
              ) : (
                product.reviews?.map((review) => (
                  <div key={review._id} className="card p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-sm">
                        {review.name?.[0]}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{review.name}</p>
                        <div className="flex">
                          {[...Array(review.rating)].map((_, i) => <StarIcon key={i} className="w-3 h-3 text-yellow-400" />)}
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="section-title mb-6">Related Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
            </div>
          </section>
        )}
      </div>
    </>
  );
};

export default ProductDetail;
