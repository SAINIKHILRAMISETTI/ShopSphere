import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CubeIcon, ShoppingBagIcon, CurrencyRupeeIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import api from '../../services/api';
import { formatPrice } from '../../utils/formatPrice';
import VendorNav from '../../components/vendor/VendorNav';
import SEO from '../../components/common/SEO';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const VendorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/vendor/dashboard').then(({ data }) => {
      setStats(data.stats);
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  const cards = [
    { label: 'Products', value: stats.totalProducts, icon: CubeIcon, color: 'bg-blue-500' },
    { label: 'Orders', value: stats.totalOrders, icon: ShoppingBagIcon, color: 'bg-purple-500' },
    { label: 'Revenue', value: formatPrice(stats.totalRevenue), icon: CurrencyRupeeIcon, color: 'bg-green-500' },
    { label: 'Low Stock', value: stats.lowStock?.length || 0, icon: ExclamationTriangleIcon, color: 'bg-orange-500' },
  ];

  return (
    <>
      <SEO title="Vendor Dashboard" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <VendorNav />
        <h1 className="section-title mb-8">Vendor Dashboard</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{card.label}</p>
                    <p className="text-2xl font-bold mt-1">{card.value}</p>
                  </div>
                  <div className={`${card.color} p-3 rounded-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {stats.lowStock?.length > 0 && (
          <div className="card p-6 mb-8">
            <h2 className="font-semibold mb-4 text-orange-600">Low Stock Alert</h2>
            <div className="space-y-2">
              {stats.lowStock.map((p) => (
                <div key={p._id} className="flex justify-between text-sm">
                  <span>{p.name}</span>
                  <span className="text-red-500">{p.stock} left</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-4">
          <Link to="/vendor/products" className="btn-primary">Manage Products</Link>
          <Link to="/vendor/orders" className="btn-secondary">View Orders</Link>
        </div>
      </div>
    </>
  );
};

export default VendorDashboard;
