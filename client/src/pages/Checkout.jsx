import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/formatPrice';
import SEO from '../components/common/SEO';
import toast from 'react-hot-toast';

const Checkout = () => {
  const navigate = useNavigate();
  const { activeItems, cartTotal, fetchCart } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
  });
  const [paymentMethod, setPaymentMethod] = useState('razorpay');

  useEffect(() => {
    if (activeItems.length === 0) navigate('/cart');
  }, [activeItems, navigate]);

  const shipping = cartTotal > 500 ? 0 : 49;
  const tax = Math.round(cartTotal * 0.18);
  const total = cartTotal + shipping + tax - discount;

  const applyCoupon = async () => {
    try {
      const { data } = await api.post('/coupons/validate', { code: couponCode, orderAmount: cartTotal });
      const coupon = data.coupon;
      let disc = coupon.discountType === 'percentage'
        ? (cartTotal * coupon.discountValue) / 100
        : coupon.discountValue;
      if (coupon.maxDiscount > 0) disc = Math.min(disc, coupon.maxDiscount);
      setDiscount(disc);
      toast.success('Coupon applied!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    }
  };

  const placeOrder = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        shippingAddress: address,
        paymentMethod,
        couponCode: discount > 0 ? couponCode : undefined,
      });

      const order = data.order;

      if (paymentMethod === 'razorpay') {
        const payRes = await api.post(`/payments/razorpay/${order._id}`);
        const options = {
          key: payRes.data.keyId,
          amount: payRes.data.amount,
          currency: payRes.data.currency,
          name: 'ShopSphere',
          description: `Order ${order.orderNumber}`,
          order_id: payRes.data.razorpayOrderId,
          handler: async (response) => {
            await api.post('/payments/razorpay/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: order._id,
            });
            await fetchCart();
            navigate(`/order-confirmation/${order._id}`);
          },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else if (paymentMethod === 'cod') {
        await fetchCart();
        navigate(`/order-confirmation/${order._id}`);
      } else {
        navigate(`/order-confirmation/${order._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Checkout" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="section-title mb-8">Checkout</h1>

        {/* Steps */}
        <div className="flex items-center gap-4 mb-8">
          {['Address', 'Payment', 'Review'].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step > i ? 'bg-primary-600 text-white' : step === i + 1 ? 'bg-primary-100 text-primary-600 border-2 border-primary-600' : 'bg-gray-200 text-gray-500'}`}>
                {i + 1}
              </div>
              <span className={`text-sm hidden sm:block ${step === i + 1 ? 'font-medium' : 'text-gray-500'}`}>{s}</span>
              {i < 2 && <div className="w-8 h-0.5 bg-gray-300" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {step === 1 && (
              <div className="card p-6 space-y-4">
                <h2 className="font-semibold text-lg">Shipping Address</h2>
                {['fullName', 'phone', 'street', 'city', 'state', 'zipCode'].map((field) => (
                  <div key={field}>
                    <label className="block text-sm font-medium mb-1 capitalize">{field.replace(/([A-Z])/g, ' $1')}</label>
                    <input value={address[field]} onChange={(e) => setAddress({ ...address, [field]: e.target.value })} className="input-field" required />
                  </div>
                ))}
                <button onClick={() => setStep(2)} className="btn-primary mt-4">Continue to Payment</button>
              </div>
            )}

            {step === 2 && (
              <div className="card p-6 space-y-4">
                <h2 className="font-semibold text-lg">Payment Method</h2>
                {[
                  { id: 'razorpay', label: 'Razorpay (UPI, Cards, Net Banking)', },
                  { id: 'stripe', label: 'Stripe (International Cards)' },
                  { id: 'cod', label: 'Cash on Delivery' },
                ].map((method) => (
                  <label key={method.id} className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${paymentMethod === method.id ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-300'}`}>
                    <input type="radio" name="payment" value={method.id} checked={paymentMethod === method.id} onChange={() => setPaymentMethod(method.id)} />
                    <span className="font-medium">{method.label}</span>
                  </label>
                ))}
                <div className="flex gap-3 mt-4">
                  <button onClick={() => setStep(1)} className="btn-secondary">Back</button>
                  <button onClick={() => setStep(3)} className="btn-primary">Review Order</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="card p-6 space-y-4">
                <h2 className="font-semibold text-lg">Review Your Order</h2>
                {activeItems.map((item) => (
                  <div key={item._id} className="flex gap-3 py-3 border-b border-gray-100 dark:border-gray-800">
                    <img src={item.product?.images?.[0]} alt="" className="w-16 h-16 rounded-lg object-cover" />
                    <div className="flex-1">
                      <p className="font-medium">{item.product?.name}</p>
                      <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-medium">{formatPrice(item.product?.price * item.quantity)}</p>
                  </div>
                ))}
                <div className="flex gap-3 mt-4">
                  <button onClick={() => setStep(2)} className="btn-secondary">Back</button>
                  <button onClick={placeOrder} disabled={loading} className="btn-primary flex-1">
                    {loading ? 'Processing...' : `Place Order - ${formatPrice(total)}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="card p-6 h-fit sticky top-24">
            <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm mb-4">
              <div className="flex justify-between"><span>Subtotal ({activeItems.length} items)</span><span>{formatPrice(cartTotal)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{formatPrice(tax)}</span></div>
              {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
              <div className="border-t pt-3 flex justify-between font-bold text-lg"><span>Total</span><span>{formatPrice(total)}</span></div>
            </div>
            <div className="flex gap-2">
              <input value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} placeholder="Coupon code" className="input-field text-sm py-2 flex-1" />
              <button onClick={applyCoupon} className="btn-secondary text-sm py-2 px-4">Apply</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Checkout;
