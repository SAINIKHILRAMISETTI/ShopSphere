import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircleIcon } from '@heroicons/react/24/solid';
import api from '../services/api';
import { formatPrice } from '../utils/formatPrice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SEO from '../components/common/SEO';

const OrderConfirmation = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => {
      setOrder(data.order);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!order) return <div className="text-center py-16">Order not found</div>;

  return (
    <>
      <SEO title="Order Confirmed" />
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <CheckCircleIcon className="w-20 h-20 text-green-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
        <p className="text-gray-500 mb-8">Thank you for your purchase. Your order has been placed successfully.</p>

        <div className="card p-6 text-left mb-8">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">Order Number</span><p className="font-bold">{order.orderNumber}</p></div>
            <div><span className="text-gray-500">Total</span><p className="font-bold">{formatPrice(order.totalPrice)}</p></div>
            <div><span className="text-gray-500">Payment</span><p className="font-medium capitalize">{order.paymentMethod}</p></div>
            <div><span className="text-gray-500">Status</span><p className="font-medium capitalize">{order.status}</p></div>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <Link to={`/orders/${order._id}`} className="btn-primary">Track Order</Link>
          <Link to="/products" className="btn-secondary">Continue Shopping</Link>
        </div>
      </div>
    </>
  );
};

export default OrderConfirmation;
