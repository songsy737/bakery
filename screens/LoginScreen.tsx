import React, { useState } from 'react';

interface LoginScreenProps {
    onLogin: () => void;
    onSignUp: (email: string, password: string, name?: string) => Promise<void>;
    onSignIn: (email: string, password: string) => Promise<void>;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onSignUp, onSignIn }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                await onSignIn(email, password);
            } else {
                await onSignUp(email, password, name);
            }
            onLogin();
        } catch (err: any) {
            setError(err.message || '操作失败，请重试');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 dark:from-zinc-900 dark:to-zinc-800 flex flex-col">
            {/* Header */}
            <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
                <div className="w-24 h-24 bg-primary rounded-3xl flex items-center justify-center shadow-xl shadow-primary/30 mb-6">
                    <span className="material-symbols-outlined text-white text-5xl">bakery_dining</span>
                </div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">焙刻美好</h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm">BakeMoment</p>
            </div>

            {/* Form Card */}
            <div className="bg-white dark:bg-zinc-900 rounded-t-[40px] px-8 py-10 shadow-2xl">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                    {isLogin ? '欢迎回来' : '创建账户'}
                </h2>
                <p className="text-gray-400 text-sm mb-8">
                    {isLogin ? '登录以继续享受新鲜烘焙' : '加入我们，开启美味之旅'}
                </p>

                {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm px-4 py-3 rounded-xl mb-6">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <div>
                            <label className="block text-gray-600 dark:text-gray-300 text-sm font-medium mb-2">昵称</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="您的昵称"
                                className="w-full h-14 px-5 bg-gray-50 dark:bg-zinc-800 border-none rounded-2xl text-gray-800 dark:text-white placeholder:text-gray-400 focus:ring-2 focus:ring-primary/30 transition-all"
                            />
                        </div>
                    )}

                    <div>
                        <label className="block text-gray-600 dark:text-gray-300 text-sm font-medium mb-2">邮箱</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="your@email.com"
                            required
                            className="w-full h-14 px-5 bg-gray-50 dark:bg-zinc-800 border-none rounded-2xl text-gray-800 dark:text-white placeholder:text-gray-400 focus:ring-2 focus:ring-primary/30 transition-all"
                        />
                    </div>

                    <div>
                        <label className="block text-gray-600 dark:text-gray-300 text-sm font-medium mb-2">密码</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            minLength={6}
                            className="w-full h-14 px-5 bg-gray-50 dark:bg-zinc-800 border-none rounded-2xl text-gray-800 dark:text-white placeholder:text-gray-400 focus:ring-2 focus:ring-primary/30 transition-all"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-14 bg-primary hover:bg-orange-500 text-white font-bold rounded-2xl shadow-lg shadow-primary/30 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
                    >
                        {loading ? (
                            <>
                                <span className="material-symbols-outlined animate-spin">progress_activity</span>
                                <span>处理中...</span>
                            </>
                        ) : (
                            <span>{isLogin ? '登录' : '注册'}</span>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <button
                        type="button"
                        onClick={() => { setIsLogin(!isLogin); setError(''); }}
                        className="text-primary text-sm font-medium"
                    >
                        {isLogin ? '没有账户？立即注册' : '已有账户？立即登录'}
                    </button>
                </div>

                {/* Skip login for demo */}
                <div className="mt-6 text-center">
                    <button
                        type="button"
                        onClick={onLogin}
                        className="text-gray-400 text-xs underline"
                    >
                        跳过登录，先逛逛
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginScreen;
