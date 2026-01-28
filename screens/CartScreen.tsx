
import React from 'react';
import { CartItem, ScreenType } from '../types';
import { MOCK_PRODUCTS } from '../constants';

interface CartScreenProps {
  cart: CartItem[];
  onUpdateQty: (id: string, delta: number) => void;
  onBack: () => void;
  onNavTo: (s: ScreenType) => void;
}

const CartScreen: React.FC<CartScreenProps> = ({ cart, onUpdateQty, onBack, onNavTo }) => {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  // 满减逻辑模拟：满50减10
  const threshold = 50;
  const discountAmount = 10;
  const diff = threshold - total;

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col relative">
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center p-4 justify-between w-full">
          <button onClick={onBack} className="w-12 flex justify-start">
            <span className="material-symbols-outlined cursor-pointer">arrow_back_ios</span>
          </button>
          <h2 className="text-[#181511] dark:text-white text-lg font-bold leading-tight tracking-[-0.015em] flex-1 text-center">购物车</h2>
          <div className="flex w-12 items-center justify-end">
            <p className="text-primary text-sm font-bold shrink-0 cursor-pointer">编辑</p>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-40 w-full">
        {/* 优惠满减提示信息 */}
        {cart.length > 0 && (
          <div className="mx-4 mt-4 bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/20 px-4 py-3 rounded-xl flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-xl">redeem</span>
              <p className="text-[13px] text-gray-700 dark:text-gray-200">
                {diff > 0 ? (
                  <>再买 <span className="font-bold text-primary">¥{diff.toFixed(2)}</span> 即可享受满{threshold}减{discountAmount}</>
                ) : (
                  <>已满足 <span className="font-bold text-primary">满{threshold}减{discountAmount}</span> 优惠条件</>
                )}
              </p>
            </div>
            {diff > 0 && (
              <button 
                onClick={() => onNavTo('menu')}
                className="text-primary text-[11px] font-bold underline"
              >
                去凑单
              </button>
            )}
          </div>
        )}

        <div className="mt-2 space-y-1">
          {cart.length === 0 ? (
            <div className="text-center py-24 px-6">
              <div className="bg-gray-100 dark:bg-zinc-800 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="material-symbols-outlined text-5xl text-gray-300">shopping_cart</span>
              </div>
              <p className="text-gray-500 font-medium text-lg">购物车是空的</p>
              <p className="text-gray-400 text-sm mt-1">麦香在召唤，快去选购吧</p>
              <button 
                onClick={() => onNavTo('menu')}
                className="mt-8 bg-primary text-white font-bold px-8 py-3 rounded-full shadow-lg shadow-primary/20 active:scale-95 transition-transform"
              >
                去逛逛
              </button>
            </div>
          ) : cart.map(item => (
            <div key={item.id} className="bg-white dark:bg-[#2d241a] mx-4 my-3 rounded-xl shadow-sm overflow-hidden border border-gray-50 dark:border-gray-700">
              <div className="flex gap-4 p-4 items-center">
                <div 
                  className="bg-center bg-no-repeat aspect-square bg-cover rounded-lg size-[80px] shrink-0 shadow-sm"
                  style={{ backgroundImage: `url(${item.image})` }}
                />
                <div className="flex flex-1 flex-col justify-between h-[80px]">
                  <div>
                    <p className="text-[#181511] dark:text-white text-base font-bold leading-tight">{item.name}</p>
                    <p className="text-[#897961] dark:text-gray-400 text-xs mt-1">1份</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-primary text-base font-bold">¥{item.price.toFixed(2)}</p>
                    <div className="flex items-center gap-3 bg-background-light dark:bg-background-dark rounded-full px-2 py-1">
                      <button 
                        onClick={() => onUpdateQty(item.id, -1)}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white dark:bg-gray-700 shadow-sm active:scale-95 transition-transform"
                      >
                        <span className="material-symbols-outlined text-sm">remove</span>
                      </button>
                      <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => onUpdateQty(item.id, 1)}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white shadow-sm active:scale-95 transition-transform"
                      >
                        <span className="material-symbols-outlined text-sm">add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {cart.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between px-4 mb-4">
              <h3 className="text-[#181511] dark:text-white text-lg font-bold tracking-tight">经常一起购买</h3>
              <span className="text-xs text-primary font-medium" onClick={() => onNavTo('menu')}>查看更多</span>
            </div>
            <div className="grid grid-cols-2 gap-4 px-4">
              {MOCK_PRODUCTS.slice(4, 6).map(p => (
                <div key={p.id} className="bg-white dark:bg-[#2d241a] p-3 rounded-xl shadow-sm border border-gray-50 dark:border-gray-700">
                  <div 
                    className="w-full bg-center bg-no-repeat aspect-square bg-cover rounded-lg mb-3"
                    style={{ backgroundImage: `url(${p.image})` }}
                  />
                  <div>
                    <p className="text-[#181511] dark:text-white text-sm font-bold truncate">{p.name}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-primary text-sm font-bold">¥{p.price}</p>
                      <button onClick={() => onNavTo('menu')} className="bg-primary/10 text-primary rounded-full p-1 flex items-center justify-center">
                        <span className="material-symbols-outlined text-base">add_shopping_cart</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* 适配小程序尺寸的固定结算栏 */}
      <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/95 dark:bg-[#2d241a]/95 backdrop-blur-md border-t border-gray-100 dark:border-gray-800 px-4 py-4 pb-8 z-50 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <p className="text-[#897961] dark:text-gray-400 text-[10px] font-medium uppercase tracking-wider">
              {diff <= 0 ? (
                <span className="text-primary font-bold">已减 ¥{discountAmount}</span>
              ) : (
                `合计商品 ${count} 件`
              )}
            </p>
            <div className="flex items-baseline gap-1">
              <span className="text-primary text-xs font-bold">¥</span>
              <span className="text-primary text-2xl font-bold">{(diff <= 0 ? total - discountAmount : total).toFixed(2)}</span>
            </div>
          </div>
          <button 
            disabled={cart.length === 0}
            onClick={() => onNavTo('checkout')}
            className="flex-1 bg-primary hover:bg-orange-500 text-white font-bold py-3.5 px-8 rounded-full shadow-lg shadow-primary/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:shadow-none"
          >
            <span className="text-sm">立即结算</span>
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </button>
        </div>
      </footer>
    </div>
  );
};

export default CartScreen;
