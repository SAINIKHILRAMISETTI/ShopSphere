import { createContext, useContext, useState, useCallback } from 'react';
import toast from 'react-hot-toast';

const CompareContext = createContext();
const MAX_COMPARE = 4;

export const useCompare = () => useContext(CompareContext);

export const CompareProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('compare') || '[]');
    } catch {
      return [];
    }
  });

  const persist = useCallback((next) => {
    setItems(next);
    localStorage.setItem('compare', JSON.stringify(next));
  }, []);

  const addToCompare = useCallback((product) => {
    if (items.find((p) => p._id === product._id)) {
      toast.error('Already in compare list');
      return;
    }
    if (items.length >= MAX_COMPARE) {
      toast.error(`Maximum ${MAX_COMPARE} products can be compared`);
      return;
    }
    persist([...items, product]);
    toast.success('Added to compare');
  }, [items, persist]);

  const removeFromCompare = useCallback((productId) => {
    persist(items.filter((p) => p._id !== productId));
  }, [items, persist]);

  const clearCompare = useCallback(() => persist([]), [persist]);

  return (
    <CompareContext.Provider value={{ items, addToCompare, removeFromCompare, clearCompare, compareCount: items.length }}>
      {children}
    </CompareContext.Provider>
  );
};
