import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(formData.email, formData.password);
            navigate('/');
        } catch (err) {
            setError('Invalid credentials');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50">
            <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl">
                <h2 className="text-3xl font-bold text-center text-slate-800 mb-8">Welcome Back</h2>
                {error && <div className="p-3 mb-4 text-sm text-red-500 bg-red-100 rounded-lg">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Email</label>
                        <input
                            type="email"
                            required
                            className="w-full px-4 py-2 mt-2 border rounded-lg focus:ring-primary focus:border-primary border-slate-300"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Password</label>
                        <input
                            type="password"
                            required
                            className="w-full px-4 py-2 mt-2 border rounded-lg focus:ring-primary focus:border-primary border-slate-300"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>
                    <button type="submit" className="w-full px-4 py-2 text-white bg-primary hover:bg-primary-dark rounded-lg font-medium transition-colors">
                        Sign In
                    </button>
                </form>
                <div className="mt-6 text-center text-sm text-slate-600">
                    Don't have an account? <span className="text-primary cursor-pointer font-medium hover:underline" onClick={() => navigate('/register')}>Sign up</span>
                </div>
            </div>
        </div>
    );
};

export default Login;
