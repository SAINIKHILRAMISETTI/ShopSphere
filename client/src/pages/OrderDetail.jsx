import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { formatPrice } from '../utils/formatPrice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SEO from '../components/common/SEO';

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => {
      setOrder(data.order);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!order) return <div className="text-center py-16">Order not found</div>;

  return (
    <>
      <SEO title={`Order ${order.orderNumber}`} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="section-title mb-2">Order {order.orderNumber}</h1>
        <p className="text-gray-500 mb-8">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>

        {/* Tracking */}
        {order.trackingHistory?.length > 0 && (
          <div className="card p-6 mb-6">
            <h2 className="font-semibold mb-4">Order Tracking</h2>
            <div className="space-y-4">
              {order.trackingHistory.map((track, i) => (
                <div key={i} className="flex gap-4">
                  <div className={`w-3 h-3 rounded-full mt-1.5 ${i === 0 ? 'bg-primary-600' : 'bg-gray-300'}`} />
                  <div>
                    <p className="font-medium capitalize">{track.status}</p>
                    <p className="text-sm text-gray-500">{track.message}</p>
                    <p className="text-xs text-gray-400">{new Date(track.date).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="card p-6 mb-6">
          <h2 className="font-semibold mb-4">Items</h2>
          {order.items.map((item, i) => (
            <div key={i} className="flex gap-4 py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
              <img src={item.image} alt="" className="w-16 h-16 rounded-lg object-cover" />
              <div className="flex-1">
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
              </div>
              <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card p-6">
            <h2 className="font-semibold mb-3">Shipping Address</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {order.shippingAddress.fullName}<br />
              {order.shippingAddress.street}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
            </p>
          </div>
          <div className="card p-6">
            <h2 className="font-semibold mb-3">Payment Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(order.itemsPrice)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{formatPrice(order.shippingPrice)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{formatPrice(order.taxPrice)}</span></div>
              {order.discountPrice > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(order.discountPrice)}</span></div>}
              <div className="flex justify-between font-bold text-lg border-t pt-2"><span>Total</span><span>{formatPrice(order.totalPrice)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderDetail;
