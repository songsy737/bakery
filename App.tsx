
import React, { useState, useEffect, useCallback } from 'react';
import { ScreenType, Product, CartItem } from './types';
import { useAuth } from './hooks/useAuth';
import { useProducts } from './hooks/useProducts';
import { MOCK_PRODUCTS } from './constants';
import WelcomeScreen from './screens/WelcomeScreen';
import HomeScreen from './screens/HomeScreen';
import MenuScreen from './screens/MenuScreen';
import ProductDetailScreen from './screens/ProductDetailScreen';
import CartScreen from './screens/CartScreen';
import ProfileScreen from './screens/ProfileScreen';
import CheckoutScreen from './screens/CheckoutScreen';
import PaymentSuccessScreen from './screens/PaymentSuccessScreen';
import CouponsScreen from './screens/CouponsScreen';
import AddressSelectionScreen from './screens/AddressSelectionScreen';
import LoginScreen from './screens/LoginScreen';

const App: React.FC = () => {
  const { user, loading: authLoading, signIn, signUp, signOut } = useAuth();
  const { products: dbProducts, loading: productsLoading } = useProducts();

  const [currentScreen, setCurrentScreen] = useState<ScreenType>('welcome');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentLocation, setCurrentLocation] = useState<string>("静安区, 上海");
  const [showLogin, setShowLogin] = useState(false);

  // 使用数据库产品或mock数据作为fallback
  const products = dbProducts.length > 0 ? dbProducts : MOCK_PRODUCTS;

  // Navigation Handlers
  const navigateTo = useCallback((screen: ScreenType, product?: Product) => {
    if (product) setSelectedProduct(product);
    setCurrentScreen(screen);
    window.scrollTo(0, 0);
  }, []);

  // Cart Logic
  const addToCart = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // 需要登录才能进行的操作
  const requireAuth = useCallback((action: () => void) => {
    if (!user) {
      setShowLogin(true);
      return;
    }
    action();
  }, [user]);

  const handleCheckout = useCallback(() => {
    requireAuth(() => navigateTo('checkout'));
  }, [requireAuth, navigateTo]);

  const handleViewProfile = useCallback(() => {
    requireAuth(() => navigateTo('profile'));
  }, [requireAuth, navigateTo]);

  // 登录成功回调
  const handleLoginSuccess = useCallback(() => {
    setShowLogin(false);
    // 如果之前想去结算，登录后继续
    if (cart.length > 0) {
      navigateTo('checkout');
    }
  }, [cart.length, navigateTo]);

  // 显示加载状态
  if (authLoading) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center animate-pulse">
            <span className="material-symbols-outlined text-white text-3xl">bakery_dining</span>
          </div>
          <p className="text-gray-400 text-sm">加载中...</p>
        </div>
      </div>
    );
  }

  // 显示登录页面
  if (showLogin) {
    return (
      <div className="max-w-md mx-auto min-h-screen shadow-2xl overflow-x-hidden">
        <LoginScreen
          onLogin={handleLoginSuccess}
          onSignIn={signIn}
          onSignUp={signUp}
        />
      </div>
    );
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'welcome':
        return <WelcomeScreen onStart={() => navigateTo('home')} />;
      case 'home':
        return (
          <HomeScreen
            products={products}
            onProductClick={(p) => navigateTo('detail', p)}
            onAddToCart={addToCart}
            onNavTo={navigateTo}
            cartCount={cartCount}
            currentLocation={currentLocation}
          />
        );
      case 'menu':
        return (
          <MenuScreen
            onProductClick={(p) => navigateTo('detail', p)}
            onAddToCart={addToCart}
            onNavTo={navigateTo}
            cartCount={cartCount}
            cartTotal={cartTotal}
          />
        );
      case 'detail':
        return (
          <ProductDetailScreen
            product={selectedProduct!}
            onBack={() => navigateTo('menu')}
            onAddToCart={addToCart}
            onCheckout={() => navigateTo('cart')}
          />
        );
      case 'cart':
        return (
          <CartScreen
            cart={cart}
            onUpdateQty={updateQuantity}
            onBack={() => navigateTo('home')}
            onNavTo={(screen) => {
              if (screen === 'checkout') {
                handleCheckout();
              } else {
                navigateTo(screen);
              }
            }}
          />
        );
      case 'checkout':
        return (
          <CheckoutScreen
            cart={cart}
            total={cartTotal}
            onBack={() => navigateTo('cart')}
            onNavTo={navigateTo}
            onPay={() => {
              clearCart();
              navigateTo('paymentSuccess');
            }}
          />
        );
      case 'coupons':
        return (
          <CouponsScreen
            orderTotal={cartTotal}
            onBack={() => navigateTo('checkout')}
            onUse={() => navigateTo('menu')}
          />
        );
      case 'paymentSuccess':
        return (
          <PaymentSuccessScreen
            onHome={() => navigateTo('home')}
            onOrder={() => handleViewProfile()}
          />
        );
      case 'profile':
      case 'address_management':
        return (
          <ProfileScreen
            onNavTo={navigateTo}
            initialFeature={currentScreen === 'address_management' ? 'address' : 'none'}
          />
        );
      case 'address_selection':
        return (
          <AddressSelectionScreen
            onBack={() => navigateTo('home')}
            onSelect={(loc) => {
              setCurrentLocation(loc);
              navigateTo('home');
            }}
            onAddNew={() => navigateTo('address_management')}
          />
        );
      default:
        return <HomeScreen products={products} onProductClick={(p) => navigateTo('detail', p)} onAddToCart={addToCart} onNavTo={navigateTo} cartCount={cartCount} currentLocation={currentLocation} />;
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-background-light dark:bg-background-dark shadow-2xl overflow-x-hidden relative">
      {renderScreen()}
    </div>
  );
};

export default App;
