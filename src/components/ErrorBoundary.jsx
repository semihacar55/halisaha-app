import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-[#0a0a0c] text-white p-6">
                    <div className="max-w-md w-full glass-card p-8 rounded-2xl border border-white/10 text-center">
                        <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <span className="text-3xl">⚠️</span>
                        </div>
                        <h1 className="text-2xl font-bold mb-4">Bir Şeyler Ters Gitti</h1>
                        <p className="text-gray-400 mb-8">
                            Beklenmedik bir hata oluştu. Lütfen sayfayı yenilemeyi deneyin.
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            className="w-full py-3 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl font-semibold hover:opacity-90 transition-all shadow-lg shadow-blue-500/20"
                        >
                            Sayfayı Yenile
                        </button>
                        {process.env.NODE_ENV === 'development' && (
                            <details className="mt-8 text-left opacity-50 cursor-pointer">
                                <summary className="text-xs uppercase tracking-widest mb-2">Hata Detayı</summary>
                                <pre className="text-[10px] overflow-auto max-h-40 p-2 bg-black/40 rounded">
                                    {this.state.error?.toString()}
                                </pre>
                            </details>
                        )}
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
