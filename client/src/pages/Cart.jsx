import { Link } from 'react-router-dom';
import { TrashIcon, BookmarkIcon } from '@heroicons/react/24/outline';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatPrice';
import SEO from '../components/common/SEO';

const Cart = () => {
  const { activeItems, savedItems, updateQuantity, removeItem, saveForLater, cartTotal } = useCart();

  const shipping = cartTotal > 500 ? 0 : 49;
  const tax = Math.round(cartTotal * 0.18);
  const total = cartTotal + shipping + tax;

  const CartItem = ({ item, isSaved = false }) => (
    <div className="flex gap-4 p-4 card">
      <Link to={`/products/${item.product?.slug}`} className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
        <img src={item.product?.images?.[0]} alt={item.product?.name} className="w-full h-full object-cover" />
      </Link>
      <div className="flex-1">
        <Link to={`/products/${item.product?.slug}`} className="font-medium hover:text-primary-600">{item.product?.name}</Link>
        {item.variant?.size && <p className="text-sm text-gray-500">Size: {item.variant.size}</p>}
        {item.variant?.color && <p className="text-sm text-gray-500">Color: {item.variant.color}</p>}
        <p className="font-bold mt-1">{formatPrice(item.product?.price)}</p>
      </div>
      <div className="flex flex-col items-end justify-between">
        <div className="flex items-center border border-gray-300 dark:border-gray-700 rounded-lg">
          <button onClick={() => updateQuantity(item._id, Math.max(1, item.quantity - 1))} className="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800">-</button>
          <span className="px-3 py-1 text-sm">{item.quantity}</span>
          <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800">+</button>
        </div>
        <div className="flex gap-2">
          <button onClick={() => saveForLater(item._id, !isSaved)} className="p-1 text-gray-500 hover:text-primary-600" title={isSaved ? 'Move to cart' : 'Save for later'}>
            <BookmarkIcon className="w-5 h-5" />
          </button>
          <button onClick={() => removeItem(item._id)} className="p-1 text-gray-500 hover:text-red-600">
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );

  if (activeItems.length === 0 && savedItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <SEO title="Cart" />
        <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
        <p className="text-gray-500 mb-8">Looks like you haven&apos;t added anything yet.</p>
        <Link to="/products" className="btn-primary">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <>
      <SEO title="Shopping Cart" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="section-title mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {activeItems.map((item) => <CartItem key={item._id} item={item} />)}

            {savedItems.length > 0 && (
              <div className="mt-8">
                <h2 className="font-semibold text-lg mb-4">Saved for Later ({savedItems.length})</h2>
                {savedItems.map((item) => <CartItem key={item._id} item={item} isSaved />)}
              </div>
            )}
          </div>

          <div className="card p-6 h-fit sticky top-24">
            <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(cartTotal)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
              <div className="flex justify-between"><span>Tax (18% GST)</span><span>{formatPrice(tax)}</span></div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between font-bold text-lg">
                <span>Total</span><span>{formatPrice(total)}</span>
              </div>
            </div>
            <Link to="/checkout" className="btn-primary w-full mt-6 py-3 text-center block">Proceed to Checkout</Link>
            <Link to="/products" className="block text-center text-sm text-primary-600 mt-3 hover:underline">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default Cart;
