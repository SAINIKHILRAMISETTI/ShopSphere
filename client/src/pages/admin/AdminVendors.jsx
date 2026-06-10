import { useEffect, useState } from 'react';
import { CheckIcon } from '@heroicons/react/24/outline';
import api from '../../services/api';
import AdminNav from '../../components/admin/AdminNav';
import SEO from '../../components/common/SEO';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminVendors = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVendors = async () => {
    const { data } = await api.get('/users?role=vendor');
    setVendors(data.users);
    setLoading(false);
  };

  useEffect(() => { fetchVendors(); }, []);

  const approveVendor = async (id) => {
    try {
      await api.put(`/admin/vendors/${id}/approve`);
      toast.success('Vendor approved');
      fetchVendors();
    } catch {
      toast.error('Failed to approve vendor');
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <>
      <SEO title="Manage Vendors" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AdminNav />
        <h1 className="section-title mb-6">Vendors ({vendors.length})</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vendors.map((vendor) => (
            <div key={vendor._id} className="card p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{vendor.vendorProfile?.storeName || vendor.name}</h3>
                  <p className="text-sm text-gray-500">{vendor.email}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{vendor.vendorProfile?.storeDescription || 'No description'}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${vendor.vendorProfile?.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {vendor.vendorProfile?.isApproved ? 'Approved' : 'Pending'}
                </span>
              </div>
              {!vendor.vendorProfile?.isApproved && (
                <button onClick={() => approveVendor(vendor._id)} className="btn-primary text-sm mt-4 flex items-center gap-2">
                  <CheckIcon className="w-4 h-4" /> Approve Vendor
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default AdminVendors;
