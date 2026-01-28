
import React, { useState } from 'react';

interface Coupon {
  id: string;
  title: string;
  value: string;
  desc: string;
  expiry: string;
  threshold: number;
}

interface CouponsScreenProps {
  orderTotal: number;
  onBack: () => void;
  onUse: () => void;
}

const CouponsScreen: React.FC<CouponsScreenProps> = ({ orderTotal, onBack, onUse }) => {
  const [activeTab, setActiveTab] = useState<'available' | 'unavailable'>('available');

  const allCoupons: Coupon[] = [
    { id: '1', title: '新人专享券', value: '¥10', desc: '全场通用', threshold: 50, expiry: '2024.12.31' },
    { id: '2', title: '限时午后券', value: '8.5折', desc: '限点心类使用', threshold: 0, expiry: '2024.11.15' },
    { id: '3', title: '免配送费券', value: '免邮', desc: '全场满30可用', threshold: 30, expiry: '2024.10.30' },
  ];

  const availableCoupons = allCoupons.filter(c => orderTotal >= c.threshold);
  const unavailableCoupons = allCoupons.filter(c => orderTotal < c.threshold);

  const renderCouponCard = (coupon: Coupon, isAvailable: boolean) => (
    <div 
      key={coupon.id} 
      className={`bg-white dark:bg-zinc-800 rounded-xl overflow-hidden shadow-sm flex border-l-4 mb-4 transition-all ${isAvailable ? 'border-primary' : 'border-gray-200 grayscale opacity-80'}`}
    >
      <div className={`p-4 flex flex-col justify-center items-center min-w-[80px] ${isAvailable ? 'bg-primary/5' : 'bg-gray-50 dark:bg-zinc-900/50'}`}>
        <span className={`${isAvailable ? 'text-primary' : 'text-gray-400'} font-bold text-lg`}>{coupon.value}</span>
      </div>
      <div className="p-4 flex-1">
        <h4 className={`font-bold text-sm ${isAvailable ? 'text-gray-900 dark:text-gray-100' : 'text-gray-400'}`}>{coupon.title}</h4>
        <p className="text-xs text-gray-400 mt-1">{coupon.desc}</p>
        <p className="text-[10px] text-gray-300 mt-2">有效期至：{coupon.expiry}</p>
        {!isAvailable && (
          <p className="text-[10px] text-red-400 font-bold mt-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">info</span>
            不可用原因：订单满 ¥{coupon.threshold} 即可使用
          </p>
        )}
      </div>
      <div className="p-4 flex items-center">
        {isAvailable ? (
          <button 
            onClick={onUse}
            className="bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-md active:scale-90 transition-transform"
          >
            立即使用
          </button>
        ) : (
          <span className="text-gray-300 text-[10px] font-bold px-3 py-1 border border-gray-100 rounded-full">未满足</span>
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-gray-50 dark:bg-background-dark min-h-screen pb-20">
      <header className="sticky top-0 z-50 bg-white dark:bg-zinc-900 border-b border-gray-100 dark:border-zinc-800 px-4 py-4 flex items-center gap-4">
        <button onClick={onBack} className="p-1">
          <span className="material-symbols-outlined">arrow_back_ios</span>
        </button>
        <h2 className="text-lg font-bold flex-1 text-center pr-8">我的优惠券</h2>
      </header>

      <div className="flex border-b border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 sticky top-[61px] z-40">
        <button 
          onClick={() => setActiveTab('available')}
          className={`flex-1 py-3 text-sm font-bold relative transition-colors ${activeTab === 'available' ? 'text-primary' : 'text-gray-400'}`}
        >
          可用 ({availableCoupons.length})
          {activeTab === 'available' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-0.5 bg-primary rounded-full" />}
        </button>
        <button 
          onClick={() => setActiveTab('unavailable')}
          className={`flex-1 py-3 text-sm font-bold relative transition-colors ${activeTab === 'unavailable' ? 'text-primary' : 'text-gray-400'}`}
        >
          不可用 ({unavailableCoupons.length})
          {activeTab === 'unavailable' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-0.5 bg-primary rounded-full" />}
        </button>
      </div>

      <main className="p-4">
        {activeTab === 'available' ? (
          availableCoupons.length > 0 ? (
            availableCoupons.map(c => renderCouponCard(c, true))
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <span className="material-symbols-outlined text-gray-200 text-6xl">empty_dashboard</span>
              <p className="text-gray-400 text-sm mt-4">当前订单暂无可用优惠券</p>
            </div>
          )
        ) : (
          unavailableCoupons.length > 0 ? (
            unavailableCoupons.map(c => renderCouponCard(c, false))
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <span className="material-symbols-outlined text-gray-200 text-6xl">check_circle</span>
              <p className="text-gray-400 text-sm mt-4">暂无不可用优惠券</p>
            </div>
          )
        )}
      </main>
    </div>
  );
};

export default CouponsScreen;
