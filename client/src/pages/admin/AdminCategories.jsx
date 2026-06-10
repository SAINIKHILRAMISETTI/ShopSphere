import { useEffect, useState } from 'react';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import api from '../../services/api';
import AdminNav from '../../components/admin/AdminNav';
import SEO from '../../components/common/SEO';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', image: '', order: 0 });
  const [showForm, setShowForm] = useState(false);

  const fetchCategories = async () => {
    const { data } = await api.get('/categories');
    setCategories(data.categories);
    setLoading(false);
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', { ...form, order: Number(form.order) });
      toast.success('Category created');
      setShowForm(false);
      setForm({ name: '', image: '', order: 0 });
      fetchCategories();
    } catch {
      toast.error('Failed to create category');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted');
      fetchCategories();
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <>
      <SEO title="Manage Categories" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AdminNav />
        <div className="flex items-center justify-between mb-6">
          <h1 className="section-title">Categories</h1>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm flex items-center gap-2">
            <PlusIcon className="w-4 h-4" /> Add Category
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="card p-6 mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <input className="input-field" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input className="input-field" placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} required />
            <input className="input-field" type="number" placeholder="Order" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
            <div className="md:col-span-3 flex gap-3">
              <button type="submit" className="btn-primary">Save</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div key={cat._id} className="card p-4 flex items-center gap-4">
              <img src={cat.image} alt={cat.name} className="w-16 h-16 rounded-lg object-cover" />
              <div className="flex-1">
                <h3 className="font-medium">{cat.name}</h3>
                <p className="text-sm text-gray-500">Order: {cat.order}</p>
              </div>
              <button onClick={() => handleDelete(cat._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                <TrashIcon className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default AdminCategories;
