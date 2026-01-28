
import React from 'react';
import { Product, ScreenType } from '../types';
import { CATEGORIES } from '../constants';

interface HomeScreenProps {
  products: Product[];
  onProductClick: (p: Product) => void;
  onAddToCart: (p: Product) => void;
  onNavTo: (s: ScreenType) => void;
  cartCount: number;
  currentLocation: string;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ products, onProductClick, onAddToCart, onNavTo, cartCount, currentLocation }) => {
  return (
    <div className="pb-28">
      <header className="flex items-center bg-background-light dark:bg-background-dark p-4 pb-2 justify-between sticky top-0 z-50 backdrop-blur-md">
        <button 
          onClick={() => onNavTo('address_selection')}
          className="flex items-center gap-1.5 active:scale-95 transition-transform group"
        >
          <span className="material-symbols-outlined text-primary fill-1 group-hover:scale-110 transition-transform">location_on</span>
          <h2 className="text-[#181511] dark:text-white text-base font-bold leading-tight">{currentLocation}</h2>
          <span className="material-symbols-outlined text-[#181511] dark:text-white text-sm">expand_more</span>
        </button>
        <div className="flex items-center justify-end">
          <button onClick={() => onNavTo('cart')} className="flex items-center justify-center rounded-lg h-10 w-10 text-[#181511] dark:text-white relative">
            <span className="material-symbols-outlined">shopping_bag</span>
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 bg-primary text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full border-2 border-white dark:border-background-dark">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className="px-4 py-2">
        <div className="flex w-full h-12 items-stretch rounded-xl shadow-sm bg-white dark:bg-[#32281e] overflow-hidden">
          <div className="text-[#897961] flex items-center justify-center pl-4">
            <span className="material-symbols-outlined text-xl">search</span>
          </div>
          <input className="w-full border-none bg-transparent h-full placeholder:text-[#897961] px-4 pl-2 text-base font-normal focus:ring-0 focus:outline-none" placeholder="搜索新鲜面包、点心" />
        </div>
      </div>

      <div className="px-4 py-3">
        <div className="w-full bg-center bg-no-repeat bg-cover flex flex-col justify-end overflow-hidden rounded-xl min-h-[180px] relative" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCz5nVVOBUK-Z_sCeIx-H81Dr8g1vS4Uzuc4To2qE0pjz4Db10_64BAw9Pg6VqhX9X9TBU8UnP07LL6LXugv__jEm4dUNAUZg228rZs11u73Y6VrGKPESYRcZE7DvwkNo6EyopUnnjLRW9IDBknsKt5Ds80zO0SszSLUxlo73_kEAT2vFc31_kzuhbnoJfaMVs99QgCyhBFMF99ZvOkYv72nAduWsJjY6u23NKbPZZYZzMjAWuP1YPq_xYP66XXRPDtX0gUW4VUK0A")' }}>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
          <div className="relative p-5">
            <span className="bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">今日上新</span>
            <h3 className="text-white text-xl font-bold mt-1">晨间现烤，麦香满溢</h3>
            <p className="text-white/90 text-sm">全店欧包限时 8.5 折</p>
          </div>
        </div>
      </div>

      <div className="flex w-full overflow-x-auto no-scrollbar px-4 py-4">
        <div className="flex flex-row items-start justify-between w-full gap-2">
          {CATEGORIES.slice(1).map(cat => (
            <div key={cat.id} className="flex flex-col items-center gap-2 min-w-[72px]" onClick={() => onNavTo('menu')}>
              <div className="w-14 h-14 bg-primary/10 dark:bg-primary/20 flex items-center justify-center rounded-2xl">
                <span className="material-symbols-outlined text-primary text-3xl">{cat.icon}</span>
              </div>
              <p className="text-[#181511] dark:text-[#f8f7f6] text-[13px] font-medium">{cat.name}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="py-4">
        <div className="flex justify-between items-end px-4 mb-3">
          <h2 className="text-[#181511] dark:text-white text-xl font-bold tracking-tight">人气热销</h2>
          <span className="text-primary text-sm font-medium cursor-pointer" onClick={() => onNavTo('menu')}>查看全部</span>
        </div>
        <div className="flex overflow-x-auto no-scrollbar gap-4 px-4">
          {products.slice(0, 3).map(p => (
            <div key={p.id} className="flex-shrink-0 w-40 bg-white dark:bg-[#32281e] rounded-xl overflow-hidden shadow-sm">
              <div 
                className="w-full h-32 bg-cover bg-center cursor-pointer" 
                style={{ backgroundImage: `url(${p.image})` }}
                onClick={() => onProductClick(p)}
              ></div>
              <div className="p-3">
                <h4 className="font-bold text-sm truncate">{p.name}</h4>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-primary font-bold">¥{p.price}</span>
                  <button 
                    onClick={() => onAddToCart(p)}
                    className="bg-primary text-white rounded-full w-7 h-7 flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-base">add</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 py-4">
        <h2 className="text-[#181511] dark:text-white text-xl font-bold tracking-tight mb-4">今日推荐</h2>
        <div className="flex flex-col gap-4">
          {products.slice(3, 5).map(p => (
            <div key={p.id} className="bg-white dark:bg-[#32281e] rounded-xl overflow-hidden shadow-sm flex flex-col">
              <div 
                className="w-full h-48 bg-cover bg-center cursor-pointer" 
                style={{ backgroundImage: `url(${p.image})` }}
                onClick={() => onProductClick(p)}
              ></div>
              <div className="p-4 flex justify-between items-center">
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{p.name}</h3>
                  <p className="text-sm text-[#897961] dark:text-gray-400 mt-1">{p.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-primary text-xl font-bold">¥{p.price}</span>
                    {p.originalPrice && <span className="text-xs text-[#897961] line-through">¥{p.originalPrice}</span>}
                  </div>
                </div>
                <button 
                  onClick={() => onAddToCart(p)}
                  className="bg-primary text-white rounded-xl w-14 h-12 flex items-center justify-center shadow-lg shadow-primary/20 ml-4 flex-shrink-0"
                >
                  <span className="material-symbols-outlined">add_shopping_cart</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/95 dark:bg-[#221a10]/95 backdrop-blur-md border-t border-gray-100 dark:border-gray-800 flex justify-around items-center pt-2 pb-5 z-50">
        <div className="flex flex-col items-center text-primary cursor-pointer" onClick={() => onNavTo('home')}>
          <span className="material-symbols-outlined fill-1">home</span>
          <span className="text-[10px] font-bold mt-0.5">首页</span>
        </div>
        <div className="flex flex-col items-center text-[#897961] dark:text-gray-400 cursor-pointer" onClick={() => onNavTo('menu')}>
          <span className="material-symbols-outlined">restaurant_menu</span>
          <span className="text-[10px] font-medium mt-0.5">菜单</span>
        </div>
        <div className="flex flex-col items-center text-[#897961] dark:text-gray-400 relative cursor-pointer" onClick={() => onNavTo('cart')}>
          <span className="material-symbols-outlined">shopping_cart</span>
          <span className="text-[10px] font-medium mt-0.5">购物车</span>
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1.5 bg-primary text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full border-2 border-white dark:border-background-dark">
              {cartCount}
            </span>
          )}
        </div>
        <div className="flex flex-col items-center text-[#897961] dark:text-gray-400 cursor-pointer" onClick={() => onNavTo('profile')}>
          <span className="material-symbols-outlined">person</span>
          <span className="text-[10px] font-medium mt-0.5">我的</span>
        </div>
      </nav>
    </div>
  );
};

export default HomeScreen;
