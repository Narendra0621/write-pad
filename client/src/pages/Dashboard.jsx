import React, { useState, useEffect } from 'react';
import api from '../api';
import { useSocket } from '../context/SocketContext';
import { Users, Coffee, CheckCircle, Clock } from 'lucide-react';
import OrderModal from '../components/OrderModal';

const Dashboard = () => {
    const [tables, setTables] = useState([]);
    const [completedOrders, setCompletedOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTable, setSelectedTable] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const socket = useSocket();

    useEffect(() => {
        fetchTables();
        fetchCompletedOrders();
    }, []);

    useEffect(() => {
        if (socket) {
            socket.on('table-update', (updatedTable) => {
                setTables(prev => prev.map(t => t._id === updatedTable._id ? updatedTable : t));
                // Refresh completed orders if a table is cleared (implies order completion)
                if (updatedTable.status === 'empty') {
                    fetchCompletedOrders();
                }
            });
        }
        return () => {
            if (socket) socket.off('table-update');
        };
    }, [socket]);

    const fetchTables = async () => {
        try {
            const res = await api.get('/tables');
            setTables(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const fetchCompletedOrders = async () => {
        try {
            const res = await api.get('/orders?type=dine-in&status=completed');
            setCompletedOrders(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleTableClick = (table) => {
        setSelectedTable(table);
        setIsModalOpen(true);
    };

    // Helper to create tables if none exist (for demo)
    const initializeTables = async () => {
        try {
            for (let i = 1; i <= 10; i++) {
                await api.post('/tables', { tableNumber: i });
            }
            fetchTables();
        } catch (err) {
            console.error(err);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'occupied': return 'bg-red-100 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400';
            case 'bill_requested': return 'bg-yellow-100 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-600 dark:text-yellow-400';
            case 'completed': return 'bg-blue-100 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400';
            default: return 'bg-emerald-100 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400';
        }
    };

    return (
        <div className="space-y-12">
            <div>
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-3xl font-bold">Dine-In Management</h2>
                    {tables.length === 0 && !loading && (
                        <button
                            onClick={initializeTables}
                            className="px-4 py-2 bg-slate-200 dark:bg-slate-700 rounded-lg text-sm font-medium"
                        >
                            Initialize Tables
                        </button>
                    )}
                </div>

                {loading ? (
                    <p>Loading...</p>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        {tables.map((table) => (
                            <button
                                key={table._id}
                                onClick={() => handleTableClick(table)}
                                className={`relative p-6 rounded-2xl border-2 transition-all duration-200 hover:shadow-lg hover:-translate-y-1 flex flex-col items-center justify-center gap-3 aspect-square ${getStatusColor(table.status)}`}
                            >
                                <div className="text-4xl font-bold">
                                    {table.tableNumber}
                                </div>
                                <div className="flex items-center gap-2 text-sm font-medium uppercase tracking-wider">
                                    {table.status === 'empty' ? <Coffee size={16} /> : <Users size={16} />}
                                    {table.status.replace('_', ' ')}
                                </div>
                                {table.currentOrderId && (
                                    <div className="absolute top-4 right-4 w-3 h-3 bg-current rounded-full animate-pulse" />
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Completed Orders Section */}
            <div>
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <CheckCircle className="text-emerald-500" />
                    Completed Dine-In Orders
                </h3>
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 dark:bg-slate-700/50">
                                <tr>
                                    <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Order ID</th>
                                    <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Table</th>
                                    <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Items</th>
                                    <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Total</th>
                                    <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Time</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                {completedOrders.map((order) => (
                                    <tr key={order._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                        <td className="px-6 py-4 font-mono text-sm text-slate-500">
                                            #{order._id.slice(-6).toUpperCase()}
                                        </td>
                                        <td className="px-6 py-4 font-medium">
                                            Table {order.tableId?.tableNumber || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                                            {order.items.map(i => i.name).join(', ')}
                                        </td>
                                        <td className="px-6 py-4 font-bold text-emerald-600 dark:text-emerald-400">
                                            ₹{order.grandTotal.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-sm flex items-center gap-2">
                                            <Clock size={14} />
                                            {new Date(order.updatedAt).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                                {completedOrders.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                                            No completed orders yet
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <OrderModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                table={selectedTable}
                onUpdate={() => {
                    fetchTables();
                    fetchCompletedOrders();
                }}
            />
        </div>
    );
};

export default Dashboard;
