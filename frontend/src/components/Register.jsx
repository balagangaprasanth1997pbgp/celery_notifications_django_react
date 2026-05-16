import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Register = () => {
    const { register, login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', username: '', mobile_no: '', password: '' });
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(formData);
            await login(formData.email, formData.password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data ? JSON.stringify(err.response.data) : 'Registration failed');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50">
            <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl">
                <h2 className="text-3xl font-bold text-center text-slate-800 mb-8">Create Account</h2>
                {error && <div className="p-3 mb-4 text-sm text-red-500 bg-red-100 rounded-lg">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-4">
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
                        <label className="block text-sm font-medium text-slate-700">Username</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-2 mt-2 border rounded-lg focus:ring-primary focus:border-primary border-slate-300"
                            value={formData.username}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Mobile No</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-2 mt-2 border rounded-lg focus:ring-primary focus:border-primary border-slate-300"
                            value={formData.mobile_no}
                            onChange={(e) => setFormData({ ...formData, mobile_no: e.target.value })}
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
                    <button type="submit" className="w-full px-4 py-2 mt-6 text-white bg-primary hover:bg-primary-dark rounded-lg font-medium transition-colors">
                        Sign Up
                    </button>
                </form>
                <div className="mt-6 text-center text-sm text-slate-600">
                    Already have an account? <span className="text-primary cursor-pointer font-medium hover:underline" onClick={() => navigate('/login')}>Sign in</span>
                </div>
            </div>
        </div>
    );
};

export default Register;
