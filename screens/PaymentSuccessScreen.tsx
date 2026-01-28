
import React from 'react';

interface PaymentSuccessScreenProps {
  onHome: () => void;
  onOrder: () => void;
}

const PaymentSuccessScreen: React.FC<PaymentSuccessScreenProps> = ({ onHome, onOrder }) => {
  return (
    <div className="min-h-screen bg-white dark:bg-background-dark flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-green-50 dark:bg-green-900/20 size-24 rounded-full flex items-center justify-center mb-8 animate-in zoom-in duration-500">
        <span className="material-symbols-outlined text-green-500 text-6xl font-bold">check</span>
      </div>
      
      <h2 className="text-2xl font-bold mb-2">支付成功</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-12">
        美食正在火速为您准备中，请耐心等待
      </p>

      <div className="w-full space-y-4 max-w-[280px]">
        <button 
          onClick={onOrder}
          className="w-full py-4 rounded-xl bg-primary text-white font-bold shadow-lg shadow-primary/20 active:scale-95 transition-transform"
        >
          查看订单状态
        </button>
        <button 
          onClick={onHome}
          className="w-full py-4 rounded-xl border-2 border-primary/20 text-primary font-bold active:scale-95 transition-transform"
        >
          返回首页
        </button>
      </div>

      <div className="mt-16 flex items-center gap-2 text-primary/40 text-sm">
        <span className="material-symbols-outlined text-sm">verified</span>
        <span>支付安全受保障</span>
      </div>
    </div>
  );
};

export default PaymentSuccessScreen;
