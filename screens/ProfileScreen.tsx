
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ScreenType } from '../types';
import { MOCK_USER, MOCK_PRODUCTS } from '../constants';
import { getBreadAdvice } from '../services/gemini';

type ProfileFeature = 'none' | 'coupons' | 'address' | 'support' | 'orders';
type OrderStatus = 'all' | 'payment' | 'pickup' | 'processing' | 'completed';

interface OrderItem {
  id: string;
  name: string;
  image: string;
  quantity: number;
  price: number;
}

interface LogisticsNode {
  time: string;
  desc: string;
  isCompleted?: boolean;
}

interface Order {
  id: string;
  orderNo: string;
  time: string;
  status: OrderStatus;
  items: OrderItem[];
  totalAmount: number;
  deliveryFee: number;
  discount: number;
  shopName: string;
  address?: string;
  consignee?: string;
  phone?: string;
  pickupCode?: string;
  deliveryType: 'delivery' | 'pickup';
  logistics?: LogisticsNode[];
  courier?: { name: string; phone: string; avatar: string };
}

interface ProfileScreenProps {
  onNavTo: (s: ScreenType) => void;
  initialFeature?: ProfileFeature;
}

interface Address {
  id: string;
  name: string;
  phone: string;
  tag: string;
  detail: string;
  isDefault: boolean;
}

const MOCK_ORDERS: Order[] = [
  {
    id: 'ord_1',
    orderNo: 'BM202410240001',
    time: '2024-10-24 10:30',
    status: 'processing',
    deliveryType: 'delivery',
    shopName: 'BakeMoment 焙刻美好 (静安店)',
    totalAmount: 41.00,
    deliveryFee: 5.00,
    discount: 0,
    items: [{ id: '1', name: '海盐羊角面包', image: MOCK_PRODUCTS[0].image, quantity: 2, price: 18.00 }],
    address: '上海市静安区南京西路1234号 恒隆广场 15楼',
    consignee: '烘焙爱好者',
    phone: '138****8888',
    logistics: [
      { time: '10:45', desc: '烘焙师正在将面包打包装箱' },
      { time: '10:35', desc: '商家已接单，新鲜面团已入炉' },
      { time: '10:30', desc: '支付成功，订单已下达' }
    ]
  },
  {
    id: 'ord_2',
    orderNo: 'BM202410230042',
    time: '2024-10-23 15:20',
    status: 'payment',
    deliveryType: 'pickup',
    shopName: 'BakeMoment 焙刻美好 (静安店)',
    totalAmount: 45.00,
    deliveryFee: 0,
    discount: 0,
    items: [{ id: '2', name: '招牌酸面团面包', image: MOCK_PRODUCTS[1].image, quantity: 1, price: 45.00 }]
  },
  {
    id: 'ord_3',
    orderNo: 'BM202410220015',
    time: '2024-10-22 09:00',
    status: 'completed',
    deliveryType: 'delivery',
    shopName: 'BakeMoment 焙刻美好 (徐汇店)',
    totalAmount: 48.00,
    deliveryFee: 5.00,
    discount: 5.00,
    items: [
      { id: '1', name: '海盐羊角面包', image: MOCK_PRODUCTS[0].image, quantity: 1, price: 18.00 },
      { id: '4', name: '草莓奶油蛋糕', image: MOCK_PRODUCTS[3].image, quantity: 1, price: 35.00 }
    ],
    address: '上海市徐汇区安福路288号 3号楼 402室',
    consignee: '小王',
    phone: '139****0000',
    logistics: [
      { time: '10:15', desc: '订单已送达，美味已开启', isCompleted: true },
      { time: '09:55', desc: '骑手正在为您全速派送中' },
      { time: '09:40', desc: '骑手已到店取货' },
      { time: '09:00', desc: '订单支付成功' }
    ],
    courier: { name: '张师傅', phone: '188****6688', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix' }
  },
  {
    id: 'ord_4',
    orderNo: 'BM202410210088',
    time: '2024-10-21 17:45',
    status: 'pickup',
    deliveryType: 'pickup',
    shopName: 'BakeMoment 焙刻美好 (浦东店)',
    totalAmount: 18.00,
    deliveryFee: 0,
    discount: 0,
    pickupCode: '886-214',
    items: [{ id: '5', name: '熔岩黑巧马芬', image: MOCK_PRODUCTS[4].image, quantity: 1, price: 18.00 }]
  }
];

const ProfileScreen: React.FC<ProfileScreenProps> = ({ onNavTo, initialFeature = 'none' }) => {
  const [activeFeature, setActiveFeature] = useState<ProfileFeature>(initialFeature);
  const [activeOrderStatus, setActiveOrderStatus] = useState<OrderStatus>('all');
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [viewingLogistics, setViewingLogistics] = useState<Order | null>(null);
  const [viewingPickupCode, setViewingPickupCode] = useState<string | null>(null);

  const [addresses, setAddresses] = useState<Address[]>([
    { id: '1', name: '烘焙爱好者', phone: '138****8888', tag: '公司', detail: '上海市静安区南京西路1234号 恒隆广场 15楼', isDefault: true },
    { id: '2', name: '小王', phone: '139****0000', tag: '家', detail: '上海市徐汇区安福路288号 3号楼 402室', isDefault: false }
  ]);

  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [currentAddress, setCurrentAddress] = useState<Partial<Address>>({});
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: '您好！我是焙刻美好的AI客服，有什么可以帮您？' }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (initialFeature) setActiveFeature(initialFeature);
  }, [initialFeature]);

  const getStatusInfo = (status: OrderStatus) => {
    switch (status) {
      case 'payment': return { text: '待支付', color: 'text-orange-500', bg: 'bg-orange-50', icon: 'payments' };
      case 'pickup': return { text: '待取货', color: 'text-primary', bg: 'bg-primary/10', icon: 'qr_code_2' };
      case 'processing': return { text: '制作中', color: 'text-blue-500', bg: 'bg-blue-50', icon: 'bakery_dining' };
      case 'completed': return { text: '已完成', color: 'text-gray-400', bg: 'bg-gray-100', icon: 'check_circle' };
      default: return { text: '订单状态', color: 'text-gray-400', bg: 'bg-gray-100', icon: 'list_alt' };
    }
  };

  const filteredOrders = useMemo(() => {
    if (activeOrderStatus === 'all') return MOCK_ORDERS;
    return MOCK_ORDERS.filter(o => o.status === activeOrderStatus);
  }, [activeOrderStatus]);

  // --- 弹窗渲染 (带移动端容器限制) ---
  const renderPickupModal = () => (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-zinc-900 w-full max-w-[320px] rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-8 flex flex-col items-center">
          <div className="flex justify-between w-full mb-6 items-center">
            <h4 className="text-lg font-bold">自提凭证</h4>
            <button onClick={() => setViewingPickupCode(null)} className="text-gray-300"><span className="material-symbols-outlined">close</span></button>
          </div>
          <div className="bg-gray-50 p-4 rounded-3xl mb-6 shadow-inner">
            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${viewingPickupCode}`} className="size-44 mix-blend-multiply" alt="QR" />
          </div>
          <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-1">取货码</p>
          <h2 className="text-3xl font-serif font-bold text-primary tracking-tighter mb-4">{viewingPickupCode}</h2>
          <p className="text-[11px] text-gray-400 text-center leading-relaxed">请向店员出示此核销码<br/>有效期 24 小时</p>
        </div>
        <button onClick={() => setViewingPickupCode(null)} className="w-full bg-primary text-white py-5 font-bold text-sm active:opacity-90">我知道了</button>
      </div>
    </div>
  );

  const renderLogisticsDetail = (order: Order) => (
    <div className="fixed inset-0 z-[100] left-1/2 -translate-x-1/2 w-full max-w-md bg-gray-50 dark:bg-zinc-950 flex flex-col animate-in slide-in-from-right duration-300 shadow-2xl">
      <header className="bg-white dark:bg-zinc-900 sticky top-0 px-4 py-4 flex items-center border-b border-gray-100 dark:border-zinc-800 z-10">
        <button onClick={() => setViewingLogistics(null)} className="size-10 flex items-center justify-center active:scale-90 transition-transform"><span className="material-symbols-outlined">arrow_back_ios</span></button>
        <h3 className="text-lg font-bold flex-1 text-center pr-10">物流追踪</h3>
      </header>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm flex items-center gap-4">
          <div className="size-16 rounded-xl bg-primary/10 flex items-center justify-center">
             <span className="material-symbols-outlined text-3xl text-primary">local_shipping</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold">{order.courier?.name || '配送员'} 正在配送</p>
            <p className="text-xs text-gray-400 mt-1">运单号：{order.orderNo.replace('BM', 'EXP')}</p>
          </div>
          {order.courier && (
             <a href={`tel:${order.courier.phone}`} className="size-10 bg-primary rounded-full flex items-center justify-center text-white shadow-lg shadow-primary/20">
               <span className="material-symbols-outlined text-xl">call</span>
             </a>
          )}
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm">
          <div className="space-y-8 relative">
            <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-gray-100 dark:bg-zinc-800" />
            {(order.logistics || []).map((log, i) => (
              <div key={i} className="flex gap-6 relative">
                <div className={`size-4 rounded-full z-10 -ml-[1px] border-4 border-white dark:border-zinc-900 ${i === 0 ? 'bg-primary scale-125 shadow-lg shadow-primary/20' : 'bg-gray-200'}`} />
                <div className="flex-1 -mt-0.5">
                  <p className={`text-[14px] leading-tight ${i === 0 ? 'font-bold text-gray-900 dark:text-gray-100' : 'text-gray-400'}`}>{log.desc}</p>
                  <p className="text-[11px] text-gray-400 mt-1.5">{log.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderOrderDetail = (order: Order) => (
    <div className="fixed inset-0 z-[90] left-1/2 -translate-x-1/2 w-full max-w-md bg-gray-50 dark:bg-zinc-950 flex flex-col animate-in slide-in-from-right duration-300 shadow-2xl">
      <header className="bg-white dark:bg-zinc-900 sticky top-0 px-4 py-4 flex items-center border-b border-gray-100 dark:border-zinc-800 z-10">
        <button onClick={() => setViewingOrder(null)} className="size-10 flex items-center justify-center active:scale-90 transition-transform"><span className="material-symbols-outlined">arrow_back_ios</span></button>
        <h3 className="text-lg font-bold flex-1 text-center pr-10">订单详情</h3>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-32">
        <div className="bg-primary/95 p-8 text-white relative">
          <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-1">{getStatusInfo(order.status).text}</h2>
            <p className="text-white/80 text-xs">{order.status === 'processing' ? '美味正在加急赶制，请耐心等待' : '新鲜手作，美味值得期待'}</p>
          </div>
          <span className="material-symbols-outlined text-white/10 text-[100px] absolute -right-2 -bottom-2">bakery_dining</span>
        </div>

        <div className="m-4 bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-sm border border-primary/5">
          <div className="flex items-start gap-4">
            <div className="bg-primary/10 size-10 rounded-xl flex items-center justify-center text-primary shrink-0"><span className="material-symbols-outlined">{order.deliveryType === 'delivery' ? 'location_on' : 'storefront'}</span></div>
            <div className="flex-1">
              <p className="text-sm font-bold mb-1">{order.deliveryType === 'delivery' ? `${order.consignee} ${order.phone}` : order.shopName}</p>
              <p className="text-[12px] text-gray-500 leading-relaxed">{order.deliveryType === 'delivery' ? order.address : '上海市静安区威海路66号 远洋大厦1层'}</p>
            </div>
          </div>
        </div>

        <div className="m-4 bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-sm border border-primary/5">
          <h4 className="text-[11px] font-bold text-gray-400 mb-4 tracking-widest uppercase">商品详情</h4>
          <div className="space-y-4">
            {order.items.map(item => (
              <div key={item.id} className="flex gap-4">
                <img src={item.image} className="size-14 rounded-xl object-cover bg-gray-50" alt={item.name} />
                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex justify-between items-start">
                    <p className="text-sm font-bold">{item.name}</p>
                    <p className="text-sm font-bold">¥{item.price.toFixed(2)}</p>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">x{item.quantity}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-50 dark:border-zinc-800 space-y-2">
            <div className="flex justify-between text-xs text-gray-500"><span>商品总额</span><span>¥{(order.totalAmount + order.discount - order.deliveryFee).toFixed(2)}</span></div>
            <div className="flex justify-between text-xs text-gray-500"><span>配送费用</span><span>¥{order.deliveryFee.toFixed(2)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-xs text-red-500"><span>优惠扣减</span><span>-¥{order.discount.toFixed(2)}</span></div>}
            <div className="flex justify-between text-lg font-bold text-primary pt-2"><span>应付总计</span><span>¥{order.totalAmount.toFixed(2)}</span></div>
          </div>
        </div>

        <div className="m-4 bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-sm border border-primary/5 space-y-2">
          <div className="flex justify-between text-[11px] text-gray-400"><span>订单编号</span><span>{order.orderNo}</span></div>
          <div className="flex justify-between text-[11px] text-gray-400"><span>下单时间</span><span>{order.time}</span></div>
          <div className="flex justify-between text-[11px] text-gray-400"><span>支付方式</span><span>在线支付</span></div>
        </div>
      </div>

      <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white dark:bg-zinc-900 border-t border-gray-100 dark:border-zinc-800 p-4 pb-8 flex justify-end gap-3 z-20 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        {order.status === 'payment' && (
           <button onClick={() => onNavTo('checkout')} className="flex-1 py-3.5 rounded-full bg-primary text-white font-bold text-sm shadow-lg shadow-primary/20">立即支付</button>
        )}
        <button onClick={() => setViewingOrder(null)} className={`px-8 py-3.5 rounded-full border border-gray-200 text-gray-500 font-bold text-sm ${order.status === 'payment' ? 'flex-none' : 'flex-1 bg-primary text-white border-none'}`}>关闭</button>
      </footer>
    </div>
  );

  const renderOrders = () => (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50 dark:bg-zinc-950 animate-in fade-in duration-300">
      <header className="bg-white dark:bg-zinc-900 sticky top-0 z-10 border-b border-gray-50 dark:border-zinc-800">
        <div className="flex items-center p-4">
          <button onClick={() => setActiveFeature('none')} className="size-10 flex items-center justify-center active:scale-90 transition-transform"><span className="material-symbols-outlined">arrow_back_ios</span></button>
          <h3 className="text-lg font-bold flex-1 text-center pr-10">我的订单</h3>
        </div>
        <div className="flex px-2 pb-1 overflow-x-auto no-scrollbar">
          {(['all', 'payment', 'pickup', 'processing', 'completed'] as OrderStatus[]).map((status) => (
            <button
              key={status}
              onClick={() => setActiveOrderStatus(status)}
              className={`flex-1 min-w-[70px] py-3 text-[13px] font-bold transition-all relative ${activeOrderStatus === status ? 'text-primary' : 'text-gray-400'}`}
            >
              {status === 'all' ? '全部' : getStatusInfo(status).text}
              {activeOrderStatus === status && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary rounded-full" />}
            </button>
          ))}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar pb-32">
        {filteredOrders.length > 0 ? (
          filteredOrders.map(order => {
            const info = getStatusInfo(order.status);
            return (
              <div key={order.id} className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-primary/5 active:bg-gray-50/50 dark:active:bg-zinc-800 transition-colors">
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-50 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-lg">storefront</span>
                    <span className="text-[13px] font-bold truncate max-w-[180px]">{order.shopName}</span>
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${info.bg} ${info.color}`}>{info.text}</span>
                </div>
                
                <div className="flex gap-3 mb-4 overflow-x-auto no-scrollbar" onClick={() => setViewingOrder(order)}>
                  {order.items.map(item => (
                    <div key={item.id} className="shrink-0 flex gap-2">
                      <img src={item.image} className="size-16 rounded-xl object-cover bg-gray-50" alt={item.name} />
                      <div className="flex flex-col justify-center">
                        <p className="text-[12px] font-bold text-gray-800 dark:text-gray-200">{item.name}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">x{item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-end mt-4">
                  <div className="text-[10px] text-gray-400 space-y-0.5">
                    <p>{order.time}</p>
                    <p className="font-mono">NO.{order.orderNo}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-primary tracking-tighter">¥{order.totalAmount.toFixed(2)}</p>
                  </div>
                </div>

                <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-50 dark:border-zinc-800">
                  {order.status === 'payment' && (
                    <button onClick={() => onNavTo('checkout')} className="px-5 py-2.5 rounded-full border border-primary bg-primary/5 text-primary text-xs font-bold active:scale-95 transition-transform">立即支付</button>
                  )}
                  {order.status === 'pickup' && (
                    <button onClick={() => setViewingPickupCode(order.pickupCode || 'BM-QR')} className="px-5 py-2.5 rounded-full bg-primary text-white text-xs font-bold shadow-md shadow-primary/20 active:scale-95 transition-transform">查看取货码</button>
                  )}
                  {order.status === 'completed' && (
                    <button onClick={() => setViewingLogistics(order)} className="px-5 py-2.5 rounded-full border border-primary/30 text-primary text-xs font-bold active:scale-95 transition-transform">查看物流</button>
                  )}
                  <button onClick={() => setViewingOrder(order)} className="px-5 py-2.5 rounded-full border border-gray-100 dark:border-zinc-800 text-gray-400 text-xs font-bold active:scale-95 transition-transform">详情</button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-24 opacity-30">
            <span className="material-symbols-outlined text-7xl mb-4 text-gray-400">receipt_long</span>
            <p className="text-sm font-bold">暂无相关订单记录</p>
          </div>
        )}
      </div>

      {viewingPickupCode && renderPickupModal()}
      {viewingOrder && renderOrderDetail(viewingOrder)}
      {viewingLogistics && renderLogisticsDetail(viewingLogistics)}
    </div>
  );

  const handleDetailChange = (val: string) => {
    setCurrentAddress(prev => ({ ...prev, detail: val }));
    if (val.trim().length > 0) {
      const suggestions = ['上海市静安区南京西路1266号 恒隆广场', '上海市静安区威海路66号 远洋大厦', '上海市徐汇区安福路288号'].filter(s => s.includes(val));
      setSearchSuggestions(suggestions);
      setShowSuggestions(suggestions.length > 0);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setCurrentAddress(prev => ({ ...prev, detail: suggestion }));
    setShowSuggestions(false);
  };

  const startLocating = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setTimeout(() => {
            setCurrentAddress(prev => ({ ...prev, detail: "上海市静安区威海路66号 远洋大厦 (GPS定位)" }));
            setIsLocating(false);
          }, 1500);
        },
        (error) => {
          console.error("Locating failed", error);
          setIsLocating(false);
        }
      );
    } else {
      setIsLocating(false);
    }
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      setIsListening(false);
    } else {
      setIsListening(true);
      // Simulate voice recognizing
      setTimeout(() => {
        if (isListening) {
          setCurrentAddress(prev => ({ ...prev, detail: (prev.detail || "") + " 语音识别录入中..." }));
          setIsListening(false);
        }
      }, 3000);
    }
  };

  const handleSaveAddress = () => {
    if (!currentAddress.detail || !currentAddress.name || !currentAddress.phone) return;
    if (currentAddress.id) {
      setAddresses(prev => prev.map(a => a.id === currentAddress.id ? { ...a, ...currentAddress } as Address : a));
    } else {
      const newAddr: Address = { id: Math.random().toString(36).substr(2, 9), name: currentAddress.name || '', phone: currentAddress.phone || '', tag: currentAddress.tag || '其他', detail: currentAddress.detail || '', isDefault: addresses.length === 0 };
      setAddresses(prev => [...prev, newAddr]);
    }
    setIsEditingAddress(false);
  };

  const handleSendSupport = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);
    try {
      const response = await getBreadAdvice(userMsg);
      setChatHistory(prev => [...prev, { role: 'ai', text: response || "抱歉，我现在无法回答您的问题。" }]);
    } catch (error) {
      setChatHistory(prev => [...prev, { role: 'ai', text: "客服网络有点拥挤，请稍后再试。" }]);
    } finally {
      setIsTyping(false);
    }
  };

  const renderAddress = () => (
    <div className="flex flex-col gap-4 p-4 animate-in fade-in duration-300 bg-gray-50 dark:bg-zinc-950 min-h-screen">
      <div className="flex items-center gap-2 mb-2">
        <button onClick={() => setActiveFeature('none')} className="size-10 flex items-center justify-center active:scale-90"><span className="material-symbols-outlined">arrow_back_ios</span></button>
        <h3 className="text-xl font-bold">收货地址</h3>
      </div>
      {addresses.map(addr => (
        <div key={addr.id} className="bg-white dark:bg-zinc-900 p-5 rounded-3xl shadow-sm border border-primary/5 mb-3">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-base font-bold">{addr.name}</span>
                <span className="text-xs text-gray-400">{addr.phone}</span>
                {addr.isDefault && <span className="bg-primary/10 text-primary text-[9px] px-1.5 py-0.5 rounded font-bold">默认</span>}
              </div>
              <p className="text-[13px] text-gray-500 leading-relaxed mt-2">{addr.detail}</p>
            </div>
            <button onClick={() => { setCurrentAddress(addr); setIsEditingAddress(true); }} className="text-gray-300"><span className="material-symbols-outlined">edit_note</span></button>
          </div>
        </div>
      ))}
      <button onClick={() => { setCurrentAddress({}); setIsEditingAddress(true); }} className="w-full h-16 mt-4 border-2 border-dashed border-gray-200 dark:border-zinc-800 rounded-3xl text-gray-400 flex items-center justify-center gap-2 active:opacity-70"><span className="material-symbols-outlined">add_location_alt</span><span className="text-sm font-bold">添加新地址</span></button>
      
      {isEditingAddress && (
        <div className="fixed inset-0 z-[120] left-1/2 -translate-x-1/2 w-full max-w-md flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 w-full rounded-t-[40px] sm:rounded-[40px] p-8 shadow-2xl animate-in slide-in-from-bottom-full duration-300">
            <div className="flex justify-between items-center mb-8">
              <h4 className="text-2xl font-bold">{currentAddress.id ? '编辑地址' : '新增地址'}</h4>
              <button onClick={() => setIsEditingAddress(false)} className="size-10 flex items-center justify-center text-gray-300 hover:text-gray-500">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="text" 
                  value={currentAddress.name || ''} 
                  onChange={e => setCurrentAddress({...currentAddress, name: e.target.value})} 
                  placeholder="收货人" 
                  className="w-full bg-gray-50 dark:bg-zinc-800 border-none rounded-2xl px-5 h-14 text-sm font-medium focus:ring-1 focus:ring-primary/20 transition-all" 
                />
                <input 
                  type="tel" 
                  value={currentAddress.phone || ''} 
                  onChange={e => setCurrentAddress({...currentAddress, phone: e.target.value})} 
                  placeholder="手机号" 
                  className="w-full bg-gray-50 dark:bg-zinc-800 border-none rounded-2xl px-5 h-14 text-sm font-medium focus:ring-1 focus:ring-primary/20 transition-all" 
                />
              </div>

              <div className="relative">
                <div className="flex flex-col bg-gray-50 dark:bg-zinc-800 rounded-2xl overflow-hidden focus-within:ring-1 focus-within:ring-primary/20 transition-all">
                  <div className="flex items-start">
                    <textarea 
                      rows={3} 
                      value={currentAddress.detail || ''} 
                      onChange={e => handleDetailChange(e.target.value)} 
                      placeholder="详细地址：街道、楼牌号、小区等" 
                      className="flex-1 bg-transparent border-none rounded-none px-5 py-4 text-sm font-medium focus:ring-0 resize-none placeholder:text-gray-400" 
                    />
                    <div className="flex flex-col gap-2 p-2 pt-3 shrink-0">
                      <button 
                        onClick={startLocating}
                        className={`size-10 rounded-xl flex items-center justify-center transition-all ${isLocating ? 'bg-primary text-white animate-pulse' : 'bg-white dark:bg-zinc-700 text-primary shadow-sm active:scale-90'}`}
                        title="地图定位"
                      >
                        <span className="material-symbols-outlined text-xl">{isLocating ? 'my_location' : 'location_on'}</span>
                      </button>
                      <button 
                        onClick={toggleVoiceInput}
                        className={`size-10 rounded-xl flex items-center justify-center transition-all ${isListening ? 'bg-red-500 text-white animate-bounce' : 'bg-white dark:bg-zinc-700 text-primary shadow-sm active:scale-90'}`}
                        title="语音录入"
                      >
                        <span className="material-symbols-outlined text-xl">{isListening ? 'mic' : 'mic_none'}</span>
                      </button>
                    </div>
                  </div>
                  
                  {/* Suggestions Dropdown */}
                  {showSuggestions && (
                    <div className="bg-white dark:bg-zinc-900 border-t border-gray-100 dark:border-zinc-700 max-h-40 overflow-y-auto no-scrollbar animate-in fade-in slide-in-from-top-1 duration-200">
                      {searchSuggestions.map((s, i) => (
                        <div 
                          key={i} 
                          onClick={() => handleSelectSuggestion(s)}
                          className="px-5 py-3 text-sm text-gray-600 dark:text-gray-300 hover:bg-primary/5 active:bg-primary/10 flex items-center gap-3 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-gray-300 text-lg">search</span>
                          <span className="flex-1 truncate">{s}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                {['家', '公司', '其他'].map(tag => (
                  <button 
                    key={tag} 
                    onClick={() => setCurrentAddress({...currentAddress, tag})} 
                    className={`px-8 h-12 rounded-full text-xs font-bold border transition-all ${currentAddress.tag === tag ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-transparent text-gray-400 border-gray-100 dark:border-zinc-800'}`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-12">
              <button 
                onClick={handleSaveAddress} 
                className="w-full h-16 rounded-3xl bg-primary text-white font-bold text-lg shadow-2xl shadow-primary/30 active:scale-[0.98] active:opacity-90 transition-all flex items-center justify-center gap-2"
              >
                <span>保存地址</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen">
      {activeFeature === 'none' && (
        <div className="sticky top-0 z-50 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md">
          <div className="flex items-center p-4 pb-2 justify-between">
            <button onClick={() => onNavTo('home')} className="size-12 flex items-center justify-center active:opacity-60"><span className="material-symbols-outlined">arrow_back_ios</span></button>
            <h2 className="text-lg font-bold flex-1 text-center pr-12">个人中心</h2>
          </div>
        </div>
      )}

      <div className="max-w-md mx-auto pb-32">
        {activeFeature === 'none' ? (
          <>
            <div className="flex p-4 mt-2">
              <div className="flex w-full items-center gap-5">
                <div className="size-20 rounded-full bg-cover border-4 border-white shadow-lg" style={{ backgroundImage: `url(${MOCK_USER.avatar})` }} />
                <div className="flex-1">
                  <h3 className="text-2xl font-bold tracking-tight">{MOCK_USER.name}</h3>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="bg-primary/10 text-primary px-3 py-0.5 rounded-full text-[10px] font-bold border border-primary/20">{MOCK_USER.rank}</span>
                    <p className="text-gray-400 text-[12px] flex items-center gap-1 font-medium"><span className="material-symbols-outlined text-sm">stars</span>积分: {MOCK_USER.points}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-end px-5 pt-8 pb-3">
              <h3 className="text-lg font-bold tracking-tight">我的订单</h3>
              <p onClick={() => { setActiveFeature('orders'); setActiveOrderStatus('all'); }} className="text-primary text-[13px] font-bold cursor-pointer">全部订单 <span className="text-[10px]">▶</span></p>
            </div>

            <div className="grid grid-cols-4 gap-4 p-4">
              {[
                { label: '待付款', icon: 'payments', status: 'payment' as OrderStatus },
                { label: '待取货', icon: 'qr_code_2', status: 'pickup' as OrderStatus },
                { label: '制作中', icon: 'bakery_dining', status: 'processing' as OrderStatus },
                { label: '已完成', icon: 'task_alt', status: 'completed' as OrderStatus },
              ].map(item => (
                <div key={item.label} onClick={() => { setActiveFeature('orders'); setActiveOrderStatus(item.status); }} className="flex flex-col items-center gap-2 rounded-3xl bg-white dark:bg-zinc-900 p-4 shadow-sm border border-primary/5 active:scale-95 transition-transform group">
                  <span className="material-symbols-outlined text-3xl text-gray-400 group-hover:text-primary transition-colors">{item.icon}</span>
                  <span className="text-[11px] font-bold text-gray-700 dark:text-gray-300">{item.label}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 px-4 space-y-4">
              <div className="bg-white dark:bg-zinc-900 rounded-[32px] shadow-sm border border-primary/5 overflow-hidden">
                {[
                  { label: '我的优惠券', icon: 'confirmation_number', extra: '3张可用', id: 'coupons' },
                  { label: '收货地址管理', icon: 'location_on', id: 'address' },
                  { label: '在线客服(AI)', icon: 'support_agent', id: 'support' },
                ].map((item, idx, arr) => (
                  <div key={item.label} onClick={() => { if (item.id === 'coupons') onNavTo('coupons'); else if (['address', 'support'].includes(item.id)) setActiveFeature(item.id as ProfileFeature); }} className={`flex items-center gap-4 px-6 h-[72px] justify-between cursor-pointer active:bg-gray-50 dark:active:bg-zinc-800 transition-colors ${idx !== arr.length - 1 ? 'border-b border-gray-50 dark:border-zinc-800' : ''}`}>
                    <div className="flex items-center gap-4">
                      <div className="size-11 rounded-2xl bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined">{item.icon}</span></div>
                      <span className="font-bold text-sm">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.extra && <span className="text-xs text-primary font-bold">{item.extra}</span>}
                      <span className="material-symbols-outlined text-gray-300 text-lg">arrow_forward_ios</span>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full h-16 bg-white dark:bg-zinc-900 text-red-500 font-bold rounded-[32px] shadow-sm border border-red-50 dark:border-red-900/10 active:opacity-60">退出登录</button>
            </div>
          </>
        ) : (
          <>
            {activeFeature === 'address' && renderAddress()}
            {activeFeature === 'orders' && renderOrders()}
            {activeFeature === 'support' && (
              <div className="p-4 flex flex-col h-[85vh]">
                <div className="flex items-center gap-2 mb-6">
                  <button onClick={() => setActiveFeature('none')} className="size-10 flex items-center justify-center"><span className="material-symbols-outlined">arrow_back_ios</span></button>
                  <h3 className="text-xl font-bold">店长在线</h3>
                </div>
                <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar mb-6 bg-gray-50 dark:bg-zinc-900 p-4 rounded-3xl">
                  {chatHistory.map((c, i) => (
                    <div key={i} className={`flex ${c.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] p-4 rounded-[24px] text-sm ${c.role === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-white dark:bg-zinc-800 shadow-sm rounded-tl-none'}`}>{c.text}</div>
                    </div>
                  ))}
                  {isTyping && <div className="animate-pulse text-xs text-primary font-bold">店长正在写回信...</div>}
                </div>
                <div className="flex gap-2 items-center bg-white dark:bg-zinc-800 p-2 rounded-full shadow-xl border border-gray-100 dark:border-zinc-800">
                  <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendSupport()} placeholder="咨询关于面包的任何事..." className="flex-1 border-none bg-transparent px-5 py-3 text-sm focus:ring-0" />
                  <button onClick={handleSendSupport} className="bg-primary text-white size-12 rounded-full flex items-center justify-center active:scale-90 transition-transform"><span className="material-symbols-outlined">send</span></button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/95 dark:bg-[#221a10]/95 backdrop-blur-md border-t border-gray-100 dark:border-gray-800 flex justify-around items-center pt-2 pb-5 z-[45]">
        <div className="flex flex-col items-center text-[#897961] dark:text-gray-400 cursor-pointer" onClick={() => onNavTo('home')}><span className="material-symbols-outlined">home</span><span className="text-[10px] font-medium mt-0.5">首页</span></div>
        <div className="flex flex-col items-center text-[#897961] dark:text-gray-400 cursor-pointer" onClick={() => onNavTo('menu')}><span className="material-symbols-outlined">restaurant_menu</span><span className="text-[10px] font-medium mt-0.5">菜单</span></div>
        <div className="flex flex-col items-center text-[#897961] dark:text-gray-400 relative cursor-pointer" onClick={() => onNavTo('cart')}><span className="material-symbols-outlined">shopping_cart</span><span className="text-[10px] font-medium mt-0.5">购物车</span></div>
        <div className="flex flex-col items-center text-primary cursor-pointer" onClick={() => { setActiveFeature('none'); onNavTo('profile'); }}><span className="material-symbols-outlined fill-1">person</span><span className="text-[10px] font-bold mt-0.5">我的</span></div>
      </nav>
    </div>
  );
};

export default ProfileScreen;
