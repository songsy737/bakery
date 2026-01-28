
import React, { useState } from 'react';
import { CartItem, ScreenType } from '../types';

interface Address {
  id: string;
  name: string;
  phone: string;
  tag: string;
  detail: string;
}

interface CheckoutScreenProps {
  cart: CartItem[];
  total: number;
  onBack: () => void;
  onPay: () => void;
  onNavTo: (s: ScreenType) => void;
}

const CheckoutScreen: React.FC<CheckoutScreenProps> = ({ cart, total, onBack, onPay, onNavTo }) => {
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  
  // 模拟地址簿数据
  const [addresses] = useState<Address[]>([
    {
      id: '1',
      name: '烘焙爱好者',
      phone: '138****8888',
      tag: '家',
      detail: '上海市静安区南京西路1234号 恒隆广场 15楼',
    },
    {
      id: '2',
      name: '小王',
      phone: '139****0000',
      tag: '公司',
      detail: '上海市徐汇区安福路288号 3号楼 402室',
    }
  ]);

  const [selectedAddress, setSelectedAddress] = useState<Address>(addresses[0]);

  const deliveryFee = deliveryType === 'delivery' ? 5 : 0;
  
  // 简化的优惠判断
  const threshold = 50;
  const appliedDiscount = total >= threshold ? 10 : 0;
  const finalTotal = total + deliveryFee - appliedDiscount;

  const [paymentMethod, setPaymentMethod] = useState<'wechat' | 'alipay'>('wechat');

  const handleSelectAddress = (addr: Address) => {
    setSelectedAddress(addr);
    setIsAddressModalOpen(false);
  };

  return (
    <div className="bg-gray-50 dark:bg-background-dark min-h-screen pb-32">
      <header className="sticky top-0 z-50 bg-white dark:bg-zinc-900 border-b border-gray-100 dark:border-zinc-800 px-4 py-4 flex items-center gap-4">
        <button onClick={onBack} className="p-1 active:scale-90 transition-transform">
          <span className="material-symbols-outlined">arrow_back_ios</span>
        </button>
        <h2 className="text-lg font-bold flex-1 text-center pr-8">确认订单</h2>
      </header>

      <main className="p-4 space-y-4">
        {/* Delivery Toggle */}
        <div className="bg-white dark:bg-zinc-800 rounded-2xl p-1 flex shadow-sm border border-primary/5">
          <button 
            onClick={() => setDeliveryType('delivery')}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${deliveryType === 'delivery' ? 'bg-primary text-white shadow-md' : 'text-gray-400'}`}
          >
            送货上门
          </button>
          <button 
            onClick={() => setDeliveryType('pickup')}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${deliveryType === 'pickup' ? 'bg-primary text-white shadow-md' : 'text-gray-400'}`}
          >
            门店自提
          </button>
        </div>

        {/* Address Section */}
        {deliveryType === 'delivery' ? (
          <div 
            onClick={() => setIsAddressModalOpen(true)}
            className="bg-white dark:bg-zinc-800 rounded-2xl p-4 shadow-sm border border-primary/5 flex items-center justify-between gap-4 cursor-pointer active:bg-gray-50 dark:active:bg-zinc-700/50 transition-colors"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-primary/10 text-primary text-[10px] px-1.5 py-0.5 rounded font-bold">{selectedAddress.tag}</span>
                <p className="text-sm font-bold">{selectedAddress.name} {selectedAddress.phone}</p>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{selectedAddress.detail}</p>
            </div>
            <span className="material-symbols-outlined text-gray-300">arrow_forward_ios</span>
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-800 rounded-2xl p-4 shadow-sm border border-primary/5">
            <h4 className="text-sm font-bold mb-2">自提门店</h4>
            <div className="flex items-start gap-3">
              <div className="bg-primary/10 p-2 rounded-lg">
                <span className="material-symbols-outlined text-primary">storefront</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold">BakeMoment 焙刻美好 (静安店)</p>
                <p className="text-xs text-gray-500 mt-1">上海市静安区威海路66号</p>
                <p className="text-xs text-primary mt-2 flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">schedule</span>
                  预计 15:45 可取
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Order Items */}
        <div className="bg-white dark:bg-zinc-800 rounded-2xl p-4 shadow-sm border border-primary/5 space-y-4">
          <h4 className="text-sm font-bold border-b border-gray-50 dark:border-zinc-700 pb-2">商品明细</h4>
          {cart.map(item => (
            <div key={item.id} className="flex gap-3 items-center">
              <img src={item.image} alt="" className="size-16 rounded-lg object-cover bg-gray-100" />
              <div className="flex-1">
                <p className="text-sm font-bold">{item.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">x{item.quantity}</p>
              </div>
              <p className="text-sm font-bold">¥{(item.price * item.quantity).toFixed(2)}</p>
            </div>
          ))}
        </div>

        {/* Remark & Promo */}
        <div className="bg-white dark:bg-zinc-800 shadow-sm border border-primary/5 overflow-hidden rounded-2xl">
          <div className="flex items-center justify-between p-4 border-b border-gray-50 dark:border-zinc-700 cursor-pointer active:bg-gray-50 transition-colors">
            <span className="text-sm font-medium">备注留言</span>
            <div className="flex items-center gap-1 text-gray-300 text-sm">
              <span>无备注</span>
              <span className="material-symbols-outlined text-sm">edit</span>
            </div>
          </div>
          <div 
            onClick={() => onNavTo('coupons')}
            className="flex items-center justify-between p-4 cursor-pointer active:bg-gray-50 transition-colors group"
          >
            <span className="text-sm font-medium">优惠券</span>
            <div className="flex items-center gap-1">
              {appliedDiscount > 0 ? (
                <span className="text-primary text-sm font-bold">-¥{appliedDiscount.toFixed(2)}</span>
              ) : (
                <span className="text-gray-400 text-sm">暂无可用</span>
              )}
              <span className="material-symbols-outlined text-sm text-gray-300 group-hover:text-primary transition-colors">arrow_forward_ios</span>
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-white dark:bg-zinc-800 rounded-2xl p-4 shadow-sm border border-primary/5 space-y-4">
          <h4 className="text-sm font-bold">支付方式</h4>
          <div className="space-y-3">
            <button 
              onClick={() => setPaymentMethod('wechat')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${paymentMethod === 'wechat' ? 'border-primary bg-primary/5' : 'border-gray-100 dark:border-zinc-700'}`}
            >
              <div className="bg-green-500 text-white size-8 rounded flex items-center justify-center">
                <span className="material-symbols-outlined text-lg">payments</span>
              </div>
              <span className="text-sm font-medium flex-1 text-left">微信支付</span>
              {paymentMethod === 'wechat' && <span className="material-symbols-outlined text-primary">check_circle</span>}
            </button>
            <button 
              onClick={() => setPaymentMethod('alipay')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${paymentMethod === 'alipay' ? 'border-primary bg-primary/5' : 'border-gray-100 dark:border-zinc-700'}`}
            >
              <div className="bg-blue-500 text-white size-8 rounded flex items-center justify-center">
                <span className="material-symbols-outlined text-lg">credit_card</span>
              </div>
              <span className="text-sm font-medium flex-1 text-left">支付宝</span>
              {paymentMethod === 'alipay' && <span className="material-symbols-outlined text-primary">check_circle</span>}
            </button>
          </div>
        </div>

        {/* Breakdown */}
        <div className="bg-white dark:bg-zinc-800 rounded-2xl p-4 shadow-sm border border-primary/5 space-y-2">
          <div className="flex justify-between text-sm text-gray-500">
            <span>商品总额</span>
            <span>¥{total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-500">
            <span>包装配送费</span>
            <span>¥{deliveryFee.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-500">
            <span>活动优惠</span>
            <span className="text-red-500">-¥{appliedDiscount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-50 dark:border-zinc-700 mt-2">
            <span>合计</span>
            <span className="text-primary">¥{finalTotal.toFixed(2)}</span>
          </div>
        </div>
      </main>

      {/* Footer Payment Bar */}
      <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white dark:bg-zinc-900 border-t border-gray-100 dark:border-zinc-800 px-4 py-4 pb-8 z-50 flex items-center justify-between gap-4 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <div className="flex flex-col">
          <span className="text-xs text-gray-400">应付金额</span>
          <p className="text-primary text-2xl font-bold">¥{finalTotal.toFixed(2)}</p>
        </div>
        <button 
          onClick={onPay}
          className="flex-1 bg-primary text-white font-bold py-4 rounded-full shadow-lg shadow-primary/20 active:scale-95 transition-transform"
        >
          确认支付
        </button>
      </footer>

      {/* Address Selection Modal (Drawer) */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-full duration-300">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-xl font-bold">选择收货地址</h4>
              <button onClick={() => setIsAddressModalOpen(false)} className="text-gray-400 p-2">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="space-y-3 max-h-[60vh] overflow-y-auto no-scrollbar">
              {addresses.map((addr) => (
                <div 
                  key={addr.id}
                  onClick={() => handleSelectAddress(addr)}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${selectedAddress.id === addr.id ? 'border-primary bg-primary/5 shadow-sm' : 'border-gray-50 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-800/50'}`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${selectedAddress.id === addr.id ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'}`}>{addr.tag}</span>
                        <p className={`text-sm font-bold ${selectedAddress.id === addr.id ? 'text-primary' : ''}`}>{addr.name}</p>
                        <p className="text-sm text-gray-400">{addr.phone}</p>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mt-1">{addr.detail}</p>
                    </div>
                    {selectedAddress.id === addr.id && (
                      <span className="material-symbols-outlined text-primary fill-1">check_circle</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={() => { setIsAddressModalOpen(false); onNavTo('address_management'); }}
              className="w-full mt-6 py-4 rounded-2xl border-2 border-dashed border-gray-200 dark:border-zinc-700 text-gray-400 flex items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined">add_location_alt</span>
              <span className="text-sm font-bold">新增/管理地址</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutScreen;
