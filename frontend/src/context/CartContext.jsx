import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';
import { toast } from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);

  // Fetch cart details on auth state load
  useEffect(() => {
    const fetchCart = async () => {
      if (!isAuthenticated) {
        setCart({ items: [] });
        return;
      }

      setLoading(true);
      try {
        const { data } = await api.get('/cart');
        setCart(data.cart);
      } catch (error) {
        console.error('Failed to retrieve cart:', error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [isAuthenticated]);

  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      toast.error('Please log in to add products to your cart.');
      return false;
    }

    try {
      const { data } = await api.post('/cart/add', { productId, quantity });
      setCart(data.cart);
      toast.success(data.message || 'Added to cart.');
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to add item to cart.';
      toast.error(msg);
      return false;
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;
    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity });
      setCart(data.cart);
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to update item quantity.';
      toast.error(msg);
      return false;
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const { data } = await api.delete(`/cart/${productId}`);
      setCart(data.cart);
      toast.success('Removed product from cart.');
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to remove item.';
      toast.error(msg);
      return false;
    }
  };

  const clearCart = async () => {
    try {
      const { data } = await api.delete('/cart');
      setCart(data.cart);
      return true;
    } catch (error) {
      console.error('Failed to clear cart:', error.message);
      return false;
    }
  };

  // Derive counts
  const itemsCount = cart.items.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.items.reduce((acc, item) => {
    const product = item.product;
    if (!product) return acc;
    const price = product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price;
    return acc + price * item.quantity;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemsCount,
        cartTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
