import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const response = await API.post('/auth/register', { name, email, password });
            localStorage.setItem('token', response.data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-sky-50 overflow-hidden relative selection:bg-indigo-100 font-sans">
            
            {/* Animated Background Orbs */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-400/20 rounded-full blur-[100px] animate-pulse pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[30rem] h-[30rem] bg-indigo-400/20 rounded-full blur-[100px] animate-pulse pointer-events-none" style={{ animationDelay: '2s' }}></div>

            <div className="w-full max-w-md p-6 relative z-10">
                {/* Glassmorphism Container */}
                <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/80 p-8 sm:p-10">
                    
                    {/* Brand Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg shadow-indigo-500/30 mb-5 text-white text-3xl font-black transform hover:scale-105 transition-transform duration-300">
                            +
                        </div>
                        <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-2">Create Account</h2>
                        <p className="text-slate-500 font-medium text-sm">Join TaskSync and supercharge your productivity.</p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-5 p-3 bg-red-50/80 border border-red-100 rounded-xl text-red-600 text-sm font-bold text-center backdrop-blur-sm animate-fade-in-down">
                            {error}
                        </div>
                    )}

                    {/* Register Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-black text-slate-400 uppercase tracking-wider mb-2 pl-1">Full Name</label>
                            <input 
                                type="text" required 
                                className="w-full px-5 py-3.5 bg-white/60 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800 shadow-sm"
                                value={name} 
                                onChange={(e) => setName(e.target.value)} 
                                placeholder="John Doe"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-black text-slate-400 uppercase tracking-wider mb-2 pl-1">Email Address</label>
                            <input 
                                type="email" required 
                                className="w-full px-5 py-3.5 bg-white/60 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800 shadow-sm"
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)} 
                                placeholder="name@example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-black text-slate-400 uppercase tracking-wider mb-2 pl-1">Password</label>
                            <input 
                                type="password" required 
                                className="w-full px-5 py-3.5 bg-white/60 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800 shadow-sm"
                                value={password} 
                                onChange={(e) => setPassword(e.target.value)} 
                                placeholder="Create a secure password"
                            />
                        </div>
                        <button 
                            type="submit" 
                            className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 mt-6 flex justify-center items-center gap-2"
                        >
                            Sign Up 
                            <span className="text-lg">→</span>
                        </button>
                    </form>

                    {/* Footer */}
                    <p className="mt-8 text-center text-sm font-medium text-slate-500">
                        Already have an account? <Link to="/" className="text-indigo-600 hover:text-indigo-800 font-black transition-colors underline decoration-2 underline-offset-4 decoration-indigo-200 hover:decoration-indigo-600">Log in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;