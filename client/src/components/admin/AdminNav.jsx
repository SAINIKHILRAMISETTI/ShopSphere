import { Link, useLocation } from 'react-router-dom';

const links = [
  { to: '/admin', label: 'Dashboard', exact: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/vendors', label: 'Vendors' },
  { to: '/admin/coupons', label: 'Coupons' },
];

const AdminNav = () => {
  const { pathname } = useLocation();

  return (
    <div className="flex gap-2 flex-wrap mb-8">
      {links.map((link) => {
        const active = link.exact ? pathname === link.to : pathname.startsWith(link.to);
        return (
          <Link
            key={link.to}
            to={link.to}
            className={`text-sm py-2 px-4 rounded-lg font-medium transition-colors ${
              active ? 'bg-primary-600 text-white' : 'btn-secondary'
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
};

export default AdminNav;
