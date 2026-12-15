import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useUserAuth } from './UserAuthContext';

const CartContext = createContext(null);
const CART_KEY = 'nfi_cart_items';
const WISHLIST_KEY = 'nfi_wishlist_slugs';

export function CartProvider({ children }) {
  const { user, openAuthModal } = useUserAuth();
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  const performAddToCart = (product, finish = '', quantity = 1) => {
    const selectedFinish = finish || product.finishOptions?.[0] || 'Standard Finish';
    const key = `${product.slug}__${selectedFinish}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + quantity } : i));
      }
      const primaryImg = product.images?.find((img) => img.isPrimary) || product.images?.[0] || {};
      return [
        ...prev,
        {
          key,
          _id: product._id,
          slug: product.slug,
          sku: product.sku,
          name: product.name,
          price: product.price ?? 0,
          compareAtPrice: product.compareAtPrice || null,
          currency: product.currency || 'INR',
          image: primaryImg.url || '',
          finish: selectedFinish,
          quantity,
        },
      ];
    });
  };

  const addToCart = (product, finish = '', quantity = 1) => {
    if (!user) {
      openAuthModal('login', () => performAddToCart(product, finish, quantity));
      return false;
    }
    performAddToCart(product, finish, quantity);
    return true;
  };

  const updateQuantity = (key, delta) => {
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => setItems([]);

  const toggleWishlist = (slug) => {
    setWishlist((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        wishlist,
        totalCount,
        subtotal,
        quickViewProduct,
        setQuickViewProduct,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
