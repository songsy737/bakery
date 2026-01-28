
import React, { useState, useMemo } from 'react';
import { Product, ScreenType } from '../types';
import { MOCK_PRODUCTS, CATEGORIES } from '../constants';

interface MenuScreenProps {
  onProductClick: (p: Product) => void;
  onAddToCart: (p: Product) => void;
  onNavTo: (s: ScreenType) => void;
  cartCount: number;
  cartTotal: number;
}

const MenuScreen: React.FC<MenuScreenProps> = ({ onProductClick, onAddToCart, onNavTo, cartCount, cartTotal }) => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // 映射分类 ID 到 Mock 数据中的分类名称
  const categoryMap: Record<string, string[]> = {
    'hard': ['硬欧'],
    'soft': ['软欧'],
    'toast': ['吐司', '经典吐司'],
    'snack': ['点心', '精致甜品'],
    'drink': ['醇香饮品'],
  };

  const filteredProducts = useMemo(() => {
    return MOCK_PRODUCTS.filter(product => {
      // 分类筛选
      const matchesCategory = activeCategory === 'all' || 
        (categoryMap[activeCategory] && categoryMap[activeCategory].includes(product.category));
      
      // 搜索筛选
      const matchesSearch = searchQuery.trim() === '' || 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.nameEn.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white dark:bg-background-dark relative">
      <header className="bg-white dark:bg-background-dark pt-4 px-4 sticky top-0 z-30">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => onNavTo('home')} className="p-2 -ml-2 text-[#181311] dark:text-white active:scale-90 transition-transform">
            <span className="material-symbols-outlined">arrow_back_ios</span>
          </button>
          <h1 className="text-lg font-bold">在线菜单</h1>
          <div className="p-2 -mr-2 text-[#181311] dark:text-white">
            <span className="material-symbols-outlined">more_horiz</span>
          </div>
        </div>
        <div className="pb-4">
          <div className="flex w-full h-11 items-center rounded-xl overflow-hidden bg-[#f4f2f0] dark:bg-white/10 border border-transparent focus-within:border-primary/30 transition-all">
            <div className="text-[#896f61] flex items-center justify-center pl-4 shrink-0">
              <span className="material-symbols-outlined text-xl">search</span>
            </div>
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex w-full min-w-0 border-none bg-transparent placeholder:text-[#896f61]/60 px-3 text-sm font-medium focus:outline-0 focus:ring-0" 
              placeholder="寻找你心仪的麦香..." 
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="pr-4 text-[#896f61] active:scale-75 transition-transform"
              >
                <span className="material-symbols-outlined text-lg">cancel</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-24 bg-[#f8f6f6] dark:bg-white/5 flex flex-col overflow-y-auto no-scrollbar border-r border-gray-100 dark:border-white/10">
          <nav className="flex flex-col">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  // 切换分类时如果列表太长，可以考虑重置滚动，但通常保留体验更好
                }}
                className={`relative flex flex-col items-center justify-center py-6 px-2 transition-all duration-200 ${
                  activeCategory === cat.id 
                    ? 'bg-white dark:bg-background-dark text-primary font-bold shadow-[inset_-2px_0_0_0_#ee9d2b]' 
                    : 'text-[#896f61] dark:text-gray-400 opacity-70'
                }`}
              >
                <span className={`material-symbols-outlined text-xl mb-1 ${activeCategory === cat.id ? 'fill-1' : ''}`}>
                  {cat.icon}
                </span>
                <span className="text-[11px] text-center leading-tight">{cat.name}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto no-scrollbar bg-white dark:bg-background-dark px-4 pb-32">
          <div className="sticky top-0 bg-white/95 dark:bg-background-dark/95 backdrop-blur-sm py-3 z-10 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#181311] dark:text-white flex items-center gap-2">
              {CATEGORIES.find(c => c.id === activeCategory)?.name}
              {filteredProducts.length > 0 && (
                <span className="text-primary text-[10px] px-1.5 py-0.5 bg-primary/10 rounded-full font-bold">
                  {filteredProducts.length} 款
                </span>
              )}
            </h2>
            {searchQuery && (
              <p className="text-[10px] text-gray-400 italic">搜索 "{searchQuery}"</p>
            )}
          </div>

          <div className="flex flex-col gap-6 mt-2">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product, idx) => (
                <div 
                  key={product.id} 
                  className="flex items-start gap-3 py-1 group animate-in fade-in slide-in-from-bottom-2 duration-300"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="relative shrink-0 cursor-pointer active:scale-95 transition-transform" onClick={() => onProductClick(product)}>
                    <div 
                      className="bg-center bg-no-repeat aspect-square bg-cover rounded-2xl size-24 bg-gray-50 dark:bg-zinc-800 shadow-sm"
                      style={{ backgroundImage: `url(${product.image})` }}
                    />
                    {activeCategory === 'all' && idx < 3 && !searchQuery && (
                      <div className="absolute top-0 left-0 bg-primary text-white text-[10px] px-2 py-0.5 rounded-tl-2xl rounded-br-lg font-bold shadow-sm">
                        TOP {idx + 1}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col flex-1 justify-between h-24 py-1">
                    <div className="cursor-pointer" onClick={() => onProductClick(product)}>
                      <p className="text-[#181311] dark:text-white text-sm font-bold leading-tight mb-1 group-hover:text-primary transition-colors">{product.name}</p>
                      <p className="text-[#896f61] dark:text-gray-400 text-[11px] leading-snug line-clamp-2">{product.description}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-baseline gap-0.5 text-primary">
                          <span className="text-[10px] font-bold">¥</span>
                          <span className="text-lg font-bold leading-none">{product.price.toFixed(2)}</span>
                        </div>
                        {product.originalPrice && (
                          <p className="text-[10px] text-gray-400 line-through mt-0.5">¥{product.originalPrice.toFixed(2)}</p>
                        )}
                      </div>
                      <button 
                        onClick={() => onAddToCart(product)}
                        className="bg-primary hover:bg-orange-500 text-white rounded-full size-8 flex items-center justify-center shadow-lg shadow-primary/20 active:scale-90 transition-all"
                      >
                        <span className="material-symbols-outlined text-xl">add</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center animate-in zoom-in-95 duration-300">
                <div className="bg-gray-50 dark:bg-zinc-800/50 size-20 rounded-full flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-4xl text-gray-300">bakery_dining</span>
                </div>
                <h3 className="text-[#181311] dark:text-white font-bold text-base">未找到相关美味</h3>
                <p className="text-gray-400 text-xs mt-1 px-8">换个关键词试试，或者看看其他分类吧</p>
                <button 
                  onClick={() => { setSearchQuery(''); setActiveCategory('all'); }}
                  className="mt-6 text-primary text-xs font-bold px-4 py-2 border border-primary/30 rounded-full active:bg-primary/5"
                >
                  重置筛选
                </button>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Frame-Constrained Floating Cart Bar */}
      {cartCount > 0 && (
        <div className="absolute bottom-[72px] left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-40 animate-in slide-in-from-bottom-4 duration-500">
          <div className="bg-[#181311] dark:bg-zinc-800 text-white rounded-full p-2 flex items-center justify-between shadow-2xl backdrop-blur-md border border-white/5">
            <div className="flex items-center gap-3 pl-3">
              <div className="relative cursor-pointer active:scale-95 transition-transform" onClick={() => onNavTo('cart')}>
                <div className="bg-primary size-10 rounded-full flex items-center justify-center shadow-inner">
                  <span className="material-symbols-outlined text-xl">shopping_basket</span>
                </div>
                <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full size-5 flex items-center justify-center border-2 border-[#181311]">
                  {cartCount}
                </div>
              </div>
              <div onClick={() => onNavTo('cart')} className="cursor-pointer">
                <div className="flex items-baseline gap-0.5">
                  <span className="text-[10px] font-bold text-primary">¥</span>
                  <p className="text-lg font-bold leading-none">{cartTotal.toFixed(2)}</p>
                </div>
                <p className="text-[10px] text-gray-400">配送费 ¥5 (满¥88免邮)</p>
              </div>
            </div>
            <button 
              onClick={() => onNavTo('cart')}
              className="bg-primary hover:bg-orange-500 px-8 py-3 rounded-full text-sm font-bold active:scale-95 transition-all"
            >
              去结算
            </button>
          </div>
        </div>
      )}

      {/* Constrained Navigation Bar */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/95 dark:bg-[#221a10]/95 backdrop-blur-md border-t border-gray-100 dark:border-gray-800 flex justify-around items-center pt-2 pb-5 z-50 shadow-[0_-1px_10px_rgba(0,0,0,0.02)]">
        <div className="flex flex-col items-center text-[#897961] dark:text-gray-400 cursor-pointer group" onClick={() => onNavTo('home')}>
          <span className="material-symbols-outlined group-active:scale-110 transition-transform">home</span>
          <span className="text-[10px] font-medium mt-0.5">首页</span>
        </div>
        <div className="flex flex-col items-center text-primary cursor-pointer group" onClick={() => onNavTo('menu')}>
          <span className="material-symbols-outlined fill-1 group-active:scale-110 transition-transform">restaurant_menu</span>
          <span className="text-[10px] font-bold mt-0.5">菜单</span>
        </div>
        <div className="flex flex-col items-center text-[#897961] dark:text-gray-400 relative cursor-pointer group" onClick={() => onNavTo('cart')}>
          <span className="material-symbols-outlined group-active:scale-110 transition-transform">shopping_cart</span>
          <span className="text-[10px] font-medium mt-0.5">购物车</span>
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1.5 bg-primary text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full border-2 border-white dark:border-background-dark font-bold">
              {cartCount}
            </span>
          )}
        </div>
        <div className="flex flex-col items-center text-[#897961] dark:text-gray-400 cursor-pointer group" onClick={() => onNavTo('profile')}>
          <span className="material-symbols-outlined group-active:scale-110 transition-transform">person</span>
          <span className="text-[10px] font-medium mt-0.5">我的</span>
        </div>
      </nav>
    </div>
  );
};

export default MenuScreen;
