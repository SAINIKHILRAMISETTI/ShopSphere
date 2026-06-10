import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UserIcon, ShoppingBagIcon, HeartIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import SEO from '../components/common/SEO';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user, updateProfile } = useAuth();
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState({ name: '', phone: '', email: '' });
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({ fullName: '', phone: '', street: '', city: '', state: '', zipCode: '', country: 'India' });

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name, phone: user.phone || '', email: user.email });
      setAddresses(user.addresses || []);
    }
  }, [user]);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({ name: profile.name, phone: profile.phone });
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/users/addresses', newAddress);
      setAddresses(data.addresses);
      setNewAddress({ fullName: '', phone: '', street: '', city: '', state: '', zipCode: '', country: 'India' });
      toast.success('Address added');
    } catch {
      toast.error('Failed to add address');
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'orders', label: 'Orders', icon: ShoppingBagIcon, link: '/orders' },
    { id: 'wishlist', label: 'Wishlist', icon: HeartIcon, link: '/wishlist' },
    { id: 'addresses', label: 'Addresses', icon: MapPinIcon },
  ];

  return (
    <>
      <SEO title="Dashboard" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="section-title mb-8">My Account</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="space-y-1">
            {tabs.map((t) => {
              const Icon = t.icon;
              if (t.link) {
                return (
                  <Link key={t.id} to={t.link} className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <Icon className="w-5 h-5" /> {t.label}
                  </Link>
                );
              }
              return (
                <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-3 px-4 py-3 rounded-lg w-full text-left transition-colors ${tab === t.id ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/20' : 'text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                  <Icon className="w-5 h-5" /> {t.label}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-3">
            {tab === 'profile' && (
              <form onSubmit={saveProfile} className="card p-6 space-y-4">
                <h2 className="font-semibold text-lg">Profile Information</h2>
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input value={profile.email} disabled className="input-field bg-gray-50 dark:bg-gray-800" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="input-field" />
                </div>
                <button type="submit" className="btn-primary">Save Changes</button>
              </form>
            )}

            {tab === 'addresses' && (
              <div className="space-y-6">
                {addresses.map((addr) => (
                  <div key={addr._id} className="card p-4">
                    <p className="font-medium">{addr.fullName}</p>
                    <p className="text-sm text-gray-500">{addr.street}, {addr.city}, {addr.state} {addr.zipCode}</p>
                    <p className="text-sm text-gray-500">{addr.phone}</p>
                    {addr.isDefault && <span className="text-xs bg-primary-100 text-primary-600 px-2 py-0.5 rounded mt-2 inline-block">Default</span>}
                  </div>
                ))}
                <form onSubmit={addAddress} className="card p-6 space-y-4">
                  <h3 className="font-semibold">Add New Address</h3>
                  {['fullName', 'phone', 'street', 'city', 'state', 'zipCode'].map((f) => (
                    <input key={f} value={newAddress[f]} onChange={(e) => setNewAddress({ ...newAddress, [f]: e.target.value })} placeholder={f.replace(/([A-Z])/g, ' $1')} className="input-field" required />
                  ))}
                  <button type="submit" className="btn-primary">Add Address</button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
