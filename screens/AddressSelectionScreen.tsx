
import React, { useState } from 'react';

interface AddressSelectionScreenProps {
  onBack: () => void;
  onSelect: (location: string) => void;
  onAddNew: () => void;
}

const AddressSelectionScreen: React.FC<AddressSelectionScreenProps> = ({ onBack, onSelect, onAddNew }) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  const savedAddresses = [
    { id: '1', title: '恒隆广场', detail: '上海市静安区南京西路1234号', tag: '公司' },
    { id: '2', title: '安福路288号', detail: '上海市徐汇区安福路288号', tag: '家' },
    { id: '3', title: '嘉里中心', detail: '上海市静安区南京西路1515号', tag: '办公' },
  ];

  const nearbyLocations = [
    '静安寺', '久光百货', '南京西路', '威海路', '延安中路'
  ];

  const filteredNearby = nearbyLocations.filter(loc => loc.includes(searchQuery));

  return (
    <div className="min-h-screen bg-[#fcfaf7] dark:bg-[#221a10] flex flex-col animate-in fade-in duration-300">
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-[#221a10]/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center p-4 gap-4">
          <button onClick={onBack} className="size-10 flex items-center justify-center active:scale-90 transition-transform">
            <span className="material-symbols-outlined text-[#181511] dark:text-white">close</span>
          </button>
          <div className="flex-1 bg-gray-100 dark:bg-zinc-800 rounded-full flex items-center px-4 h-11 border border-transparent focus-within:border-primary/30 transition-all">
            <span className="material-symbols-outlined text-gray-400 text-xl shrink-0">search</span>
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索地址、地标" 
              className="bg-transparent border-none w-full h-full text-sm font-medium focus:ring-0 placeholder:text-gray-400 px-3"
            />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 space-y-8 no-scrollbar">
        {/* Current Location Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">当前定位</h3>
            <button className="flex items-center gap-1 text-primary text-xs font-bold active:opacity-70">
              <span className="material-symbols-outlined text-sm">my_location</span>
              重新定位
            </button>
          </div>
          <div 
            onClick={() => onSelect("静安区, 上海")}
            className="bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-sm border border-primary/5 flex items-center gap-3 active:scale-[0.98] transition-all cursor-pointer"
          >
            <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined fill-1">location_on</span>
            </div>
            <div>
              <p className="font-bold text-sm">静安区, 上海</p>
              <p className="text-[11px] text-gray-400 mt-0.5">上海市静安区威海路66号</p>
            </div>
          </div>
        </section>

        {/* Saved Addresses */}
        {!searchQuery && (
          <section>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">我的收货地址</h3>
            <div className="space-y-3">
              {savedAddresses.map(addr => (
                <div 
                  key={addr.id}
                  onClick={() => onSelect(`${addr.title}, 上海`)}
                  className="bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-sm border border-primary/5 flex items-center justify-between group active:bg-gray-50 dark:active:bg-zinc-800 transition-all cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="bg-gray-100 dark:bg-zinc-800 size-10 rounded-xl flex items-center justify-center text-gray-400 group-hover:text-primary transition-colors">
                      <span className="material-symbols-outlined text-xl">{addr.tag === '家' ? 'home' : 'work'}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-sm">{addr.title}</p>
                        <span className="bg-primary/10 text-primary text-[10px] px-1.5 py-0.5 rounded font-bold">{addr.tag}</span>
                      </div>
                      <p className="text-[11px] text-gray-400 mt-1">{addr.detail}</p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-gray-200 text-sm">arrow_forward_ios</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Nearby Locations / Search Results */}
        <section>
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">
            {searchQuery ? '搜索结果' : '附近地标'}
          </h3>
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-primary/5 overflow-hidden">
            {(searchQuery ? filteredNearby : nearbyLocations).map((loc, idx, arr) => (
              <div 
                key={loc}
                onClick={() => onSelect(`${loc}, 上海`)}
                className={`p-4 flex items-center gap-3 active:bg-gray-50 dark:active:bg-zinc-800 transition-colors cursor-pointer ${idx !== arr.length - 1 ? 'border-b border-gray-50 dark:border-zinc-800' : ''}`}
              >
                <span className="material-symbols-outlined text-gray-300 text-lg">search</span>
                <span className="text-sm font-medium">{loc}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="p-6">
        <button 
          onClick={onAddNew}
          className="w-full h-16 rounded-2xl border-2 border-dashed border-gray-200 dark:border-zinc-800 text-gray-400 flex items-center justify-center gap-2 active:scale-[0.98] active:bg-gray-50 dark:active:bg-zinc-800 transition-all"
        >
          <span className="material-symbols-outlined">add_location_alt</span>
          <span className="text-sm font-bold">手动新增收货地址</span>
        </button>
      </footer>
    </div>
  );
};

export default AddressSelectionScreen;
