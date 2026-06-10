import { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatPrice } from '../../utils/formatPrice';
import AdminNav from '../../components/admin/AdminNav';
import SEO from '../../components/common/SEO';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const statuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchOrders = async () => {
    const params = filter ? `?status=${filter}` : '';
    const { data } = await api.get(`/orders/all${params}`);
    setOrders(data.orders);
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, [filter]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success('Order updated');
      fetchOrders();
    } catch {
      toast.error('Failed to update order');
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <>
      <SEO title="Manage Orders" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AdminNav />
        <div className="flex items-center justify-between mb-6">
          <h1 className="section-title">Orders</h1>
          <select className="input-field w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All Status</option>
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="p-4 text-left">Order</th>
                <th className="p-4 text-left">Customer</th>
                <th className="p-4 text-left">Total</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-left">Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-t border-gray-100 dark:border-gray-800">
                  <td className="p-4 font-medium">{order.orderNumber}</td>
                  <td className="p-4">{order.user?.name}<br /><span className="text-gray-500">{order.user?.email}</span></td>
                  <td className="p-4">{formatPrice(order.totalPrice)}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 rounded text-xs bg-gray-100 dark:bg-gray-800 capitalize">{order.status}</span>
                  </td>
                  <td className="p-4">{new Date(order.createdAt).toLocaleDateString()}</td>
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
        </div>
      </div>
    </>
  );
};

export default AdminOrders;
