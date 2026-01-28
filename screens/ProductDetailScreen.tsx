
import React, { useState } from 'react';
import { Product } from '../types';
import { getBreadAdvice } from '../services/gemini';

interface ProductDetailScreenProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (p: Product) => void;
  onCheckout: () => void;
}

const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({ product, onBack, onAddToCart, onCheckout }) => {
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const fetchAiAdvice = async () => {
    setLoadingAi(true);
    try {
      const advice = await getBreadAdvice(`Tell me about ${product.nameEn}, what should I pair it with for breakfast?`);
      setAiAdvice(advice || "AI面包师正在烤炉旁忙碌，请稍后再试。");
    } catch (e) {
      setAiAdvice("AI面包师休息中...");
    }
    setLoadingAi(false);
  };

  return (
    <div className="pb-32 bg-white dark:bg-background-dark min-h-screen">
      <nav className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 flex items-center justify-between p-4 bg-white/40 dark:bg-background-dark/40 backdrop-blur-md">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full bg-white dark:bg-[#32281a] shadow-sm">
          <span className="material-symbols-outlined text-[#181511] dark:text-white">arrow_back_ios_new</span>
        </button>
        <div className="flex gap-2">
          <button className="flex items-center justify-center size-10 rounded-full bg-white dark:bg-[#32281a] shadow-sm">
            <span className="material-symbols-outlined text-[#181511] dark:text-white">share</span>
          </button>
          <button className="flex items-center justify-center size-10 rounded-full bg-white dark:bg-[#32281a] shadow-sm">
            <span className="material-symbols-outlined text-[#181511] dark:text-white">favorite</span>
          </button>
        </div>
      </nav>

      <div 
        className="w-full aspect-[4/5] bg-center bg-no-repeat bg-cover flex flex-col justify-end overflow-hidden" 
        style={{ backgroundImage: `url(${product.image})` }}
      />

      <section className="px-4 mt-6">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-[#181511] dark:text-white tracking-tight text-[32px] font-bold leading-tight">{product.name}</h1>
            <p className="text-sm text-[#181511]/60 dark:text-white/60 mt-1 uppercase tracking-wider">{product.nameEn}</p>
          </div>
          <div className="text-right">
            <span className="text-primary text-[28px] font-bold leading-tight tracking-[-0.015em]">¥{product.price.toFixed(2)}</span>
          </div>
        </div>
      </section>

      {product.poeticDescription && (
        <section className="px-4 mt-6">
          <div className="bg-primary/5 dark:bg-primary/10 p-6 rounded-xl border-l-4 border-primary">
            <p className="text-[#181511] dark:text-white/90 text-lg font-normal leading-relaxed italic">
              “{product.poeticDescription}”
            </p>
          </div>
        </section>
      )}

      <section className="px-4 mt-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-[#181511]/40 dark:text-white/40">AI 面包侍酒师</h3>
          <button 
            onClick={fetchAiAdvice}
            disabled={loadingAi}
            className="text-primary text-xs font-bold border border-primary px-3 py-1 rounded-full active:scale-95 transition-transform"
          >
            {loadingAi ? '思考中...' : '询问搭配建议'}
          </button>
        </div>
        {aiAdvice && (
          <div className="bg-orange-50 dark:bg-orange-950/20 p-4 rounded-xl border border-primary/20 text-sm leading-relaxed text-[#181511] dark:text-white/80">
            <p>{aiAdvice}</p>
          </div>
        )}
      </section>

      <section className="px-4 mt-8">
        <h3 className="text-sm font-bold uppercase tracking-widest text-[#181511]/40 dark:text-white/40 mb-4">营养成分 / Nutritional Info</h3>
        <div className="flex gap-3 overflow-x-auto no-scrollbar">
          {[
            { label: '热量', val: product.calories, unit: 'kcal' },
            { label: '碳水', val: product.carbs, unit: 'g' },
            { label: '蛋白质', val: product.protein, unit: 'g' },
            { label: '脂肪', val: product.fat, unit: 'g' },
          ].map(stat => (
            <div key={stat.label} className="min-w-[100px] bg-white dark:bg-[#32281a] p-4 rounded-xl shadow-sm border border-[#181511]/5">
              <p className="text-xs text-[#181511]/50 dark:text-white/50">{stat.label}</p>
              <p className="text-lg font-bold">{stat.val} <span className="text-xs font-normal">{stat.unit}</span></p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 mt-10">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">用户评价 ({product.reviewsCount})</h3>
          <button className="text-primary text-sm font-bold">查看全部</button>
        </div>
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#32281a] p-4 rounded-xl shadow-sm border border-[#181511]/5">
            <div className="flex items-center gap-2 mb-2">
              <div className="size-8 rounded-full bg-gray-200" />
              <div className="flex-1">
                <p className="text-sm font-bold">陈小姐</p>
                <div className="flex text-primary">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-xs fill-1">star</span>
                  ))}
                </div>
              </div>
              <span className="text-xs text-[#181511]/40 dark:text-white/40">昨天</span>
            </div>
            <p className="text-sm text-[#181511]/80 dark:text-white/80">外皮超级酥脆，海盐的味道点缀得恰到好处，配上一杯拿铁简直完美！</p>
          </div>
        </div>
      </section>

      <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/95 dark:bg-[#2a2115]/95 backdrop-blur-md border-t border-[#181511]/5 px-4 pt-4 pb-8 z-50">
        <div className="flex items-center gap-4">
          <button onClick={onCheckout} className="flex flex-col items-center justify-center text-[#181511] dark:text-white px-2">
            <span className="material-symbols-outlined">shopping_cart</span>
            <span className="text-[10px] font-bold mt-1">购物车</span>
          </button>
          <div className="flex-1 flex gap-3">
            <button 
              onClick={() => onAddToCart(product)}
              className="flex-1 h-12 rounded-xl border-2 border-primary text-primary font-bold text-sm tracking-wide"
            >
              加入购物车
            </button>
            <button 
              onClick={() => { onAddToCart(product); onCheckout(); }}
              className="flex-1 h-12 rounded-xl bg-primary text-white font-bold text-sm tracking-wide shadow-lg shadow-primary/30"
            >
              立即购买
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ProductDetailScreen;
