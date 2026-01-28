
import React from 'react';

interface WelcomeScreenProps {
  onStart: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF5] dark:bg-[#221610]">
      <header className="flex h-auto w-full flex-col bg-transparent z-10">
        <div className="flex items-center p-4 pb-2 justify-between">
          <div className="text-[#181311] dark:text-white flex size-12 shrink-0 items-center justify-start">
            <span className="material-symbols-outlined text-2xl">close</span>
          </div>
          <h2 className="text-[#181311] dark:text-white text-lg font-bold leading-tight tracking-[-0.015em] flex-1 text-center pr-12 font-serif">欢迎进入面包店</h2>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col justify-center px-6">
        <div className="flex w-full py-8">
          <div className="w-full gap-1 overflow-hidden bg-transparent aspect-square rounded-full flex items-center justify-center relative">
            <div className="absolute inset-0 bg-primary/5 rounded-full blur-3xl"></div>
            <div 
              className="w-full h-full bg-center bg-no-repeat bg-contain relative z-10" 
              style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAK1dn28AM4uok6Vop5Hbn2uqBqAlEjowUkk9zCVZ5b4uEw3Vm-Rrhbjw_9ng8E82dSNoSHCZ26uZcijd0Nl3jlwkV53rzIZNw6bNZYJl6wLmsPF1dPy5BKDg2huO2RplPPQxrDv7MhZNK7kxoRmuwKZsm_dMF7kdyw7am0BDSFnwdk32ungTba6gmYuWHfurK9mq2gBmWR8MPEongSAXLSM4MhlqIt5_X4ioTRs7aw9p8BQsmmcpkjz74ZlraPucA-M4kEfVD9moM")' }}
            />
          </div>
        </div>
        
        <div className="flex flex-col items-center">
          <h1 className="text-[#181311] dark:text-white tracking-wide text-[40px] font-bold leading-tight px-4 text-center pb-3 pt-6 font-serif">
            焙刻美好
          </h1>
          <p className="text-[#181311]/70 dark:text-white/70 text-lg font-normal leading-normal pb-8 pt-1 px-4 text-center">
            每天都有新鲜麦香
          </p>
        </div>
      </main>
      
      <footer className="p-6 mb-8">
        <div className="flex flex-col gap-4">
          <button 
            onClick={onStart}
            className="flex min-w-[84px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl h-14 px-5 bg-primary text-white text-lg font-bold leading-normal tracking-[0.05em] shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform active:scale-[0.98]"
          >
            <span className="truncate">开启美味之旅</span>
          </button>
          <div className="flex justify-center items-center gap-2 text-[#181311]/40 dark:text-white/40 text-sm">
            <span className="material-symbols-outlined text-sm">potted_plant</span>
            <span>纯天然发酵 • 每日鲜焙</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default WelcomeScreen;
