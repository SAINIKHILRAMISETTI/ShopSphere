import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      nav: { home: 'Home', products: 'Products', categories: 'Categories', cart: 'Cart', login: 'Login', register: 'Register' },
      hero: { title: 'Discover Premium Products', subtitle: 'Shop the latest trends with exclusive deals' },
      common: { search: 'Search products...', addToCart: 'Add to Cart', buyNow: 'Buy Now', viewAll: 'View All' },
    },
  },
  hi: {
    translation: {
      nav: { home: 'होम', products: 'उत्पाद', categories: 'श्रेणियाँ', cart: 'कार्ट', login: 'लॉगिन', register: 'रजिस्टर' },
      hero: { title: 'प्रीमियम उत्पाद खोजें', subtitle: 'विशेष ऑफ़र के साथ नवीनतम ट्रेंड खरीदें' },
      common: { search: 'उत्पाद खोजें...', addToCart: 'कार्ट में डालें', buyNow: 'अभी खरीदें', viewAll: 'सभी देखें' },
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem('language') || 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
