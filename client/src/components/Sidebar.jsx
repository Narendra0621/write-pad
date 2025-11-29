import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, UtensilsCrossed, BarChart3, Moon, Sun, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const { darkMode, toggleDarkMode } = useTheme();

    const navItems = [
        { path: '/', icon: LayoutDashboard, label: 'Dine-In' },
        { path: '/takeaway', icon: ShoppingBag, label: 'Takeaway' },
        { path: '/menu', icon: UtensilsCrossed, label: 'Menu' },
        { path: '/sales', icon: BarChart3, label: 'Sales' },
    ];

    return (
        <div className="h-screen w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col transition-colors duration-200">
            <div className="p-6">
                <h1 className="text-2xl font-bold text-primary">Billing<span className="text-slate-700 dark:text-white">App</span></h1>
                {user && (
                    <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        Welcome, <span className="font-semibold text-slate-700 dark:text-slate-200">{user.username}</span>
                    </div>
                )}
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                                ? 'bg-primary text-white shadow-lg shadow-primary/30'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`
                        }
                    >
                        <item.icon size={20} />
                        <span className="font-medium">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
                <button
                    onClick={toggleDarkMode}
                    className="flex items-center justify-center w-full gap-2 p-3 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                >
                    {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                    <span className="font-medium">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
                </button>

                <button
                    onClick={logout}
                    className="flex items-center justify-center w-full gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                >
                    <LogOut size={20} />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
