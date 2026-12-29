import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();
export const GST_RATE = 0.05;

const money = (value) => Number(Number(value || 0).toFixed(2));

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('caffeine_club_cart');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutData, setCheckoutData] = useState(null);

  useEffect(() => {
    try { localStorage.setItem('caffeine_club_cart', JSON.stringify(cartItems)); }
    catch (e) { console.warn('Could not save cart to localStorage', e); }
  }, [cartItems]);

  const addToCart = (item, quantity = 1) => setCartItems((prev) => {
    const idx = prev.findIndex((i) => i.id === item.id);
    if (idx > -1) {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
      return updated;
    }
    return [...prev, { ...item, quantity }];
  });
  const removeFromCart = (id) => setCartItems((prev) => prev.filter((i) => i.id !== id));
  const updateQuantity = (id, qty) => qty <= 0 ? removeFromCart(id) : setCartItems((prev) => prev.map((i) => i.id === id ? { ...i, quantity: qty } : i));
  const clearCart = () => setCartItems([]);
  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const totalItemCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = money(cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0));
  const gst = money(subtotal * GST_RATE);
  const grandTotal = money(subtotal + gst);

  const processDemoCheckout = (customer) => {
    if (!cartItems.length) return null;
    const now = new Date();
    const datePart = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
    const orderId = `CC-${datePart}-${Math.floor(1000 + Math.random() * 9000)}`;
    const receipt = {
      orderId,
      items: cartItems.map((i) => ({ ...i })),
      subtotal, gst, grandTotal,
      gstRate: GST_RATE,
      customer: { name: customer.name.trim(), tableNo: customer.tableNo.trim(), phone: customer.phone.trim(), paymentMode: customer.paymentMode },
      createdAt: now.toISOString(),
      displayDate: now.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }),
      displayTime: now.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })
    };
    setCheckoutData(receipt);
    setCartItems([]);
    try { localStorage.removeItem('caffeine_club_cart'); } catch {}
    return receipt;
  };

  const closeCheckoutModal = () => setCheckoutData(null);

  return <CartContext.Provider value={{ cartItems,isCartOpen,openCart,closeCart,addToCart,removeFromCart,updateQuantity,clearCart,totalItemCount,subtotal,gst,grandTotal,processDemoCheckout,checkoutData,closeCheckoutModal }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
