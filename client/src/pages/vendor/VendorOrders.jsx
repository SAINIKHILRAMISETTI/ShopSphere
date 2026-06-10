import { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatPrice } from '../../utils/formatPrice';
import VendorNav from '../../components/vendor/VendorNav';
import SEO from '../../components/common/SEO';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const statuses = ['confirmed', 'processing', 'shipped', 'delivered'];

const VendorOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    const { data } = await api.get('/orders/all');
    setOrders(data.orders);
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success('Order updated');
      fetchOrders();
    } catch {
      toast.error('Failed to update');
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <>
      <SEO title="Vendor Orders" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <VendorNav />
        <h1 className="section-title mb-6">Orders</h1>

        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="p-4 text-left">Order</th>
                <th className="p-4 text-left">Customer</th>
                <th className="p-4 text-left">Items</th>
                <th className="p-4 text-left">Total</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-right">Update</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-t border-gray-100 dark:border-gray-800">
                  <td className="p-4 font-medium">{order.orderNumber}</td>
                  <td className="p-4">{order.user?.name}</td>
                  <td className="p-4">{order.items.length} item(s)</td>
                  <td className="p-4">{formatPrice(order.totalPrice)}</td>
                  <td className="p-4 capitalize">{order.status}</td>
                  <td className="p-4 text-right">
                    <select
                      className="input-field text-xs py-1 w-auto"
                      value={order.status}
                      onChange={(e) => updateStatus(order._id, e.target.value)}
                    >
                      {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && <p className="p-8 text-center text-gray-500">No orders yet</p>}
        </div>
      </div>
    </>
  );
};

export default VendorOrders;
