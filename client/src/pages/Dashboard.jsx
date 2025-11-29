import React, { useState, useEffect } from 'react';
import api from '../api';
import { useSocket } from '../context/SocketContext';
import { Users, Coffee, CheckCircle, Clock, Trash2 } from 'lucide-react';
import OrderModal from '../components/OrderModal';
import CustomizeTablesModal from '../components/CustomizeTablesModal';

const Dashboard = () => {
    const [tables, setTables] = useState([]);
    const [completedOrders, setCompletedOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTable, setSelectedTable] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
    const socket = useSocket();

    useEffect(() => {
        fetchTables();
        fetchCompletedOrders();
    }, []);

    useEffect(() => {
        if (socket) {
            socket.on('table-update', (updatedTable) => {
                setTables(prev => prev.map(t => t._id === updatedTable._id ? updatedTable : t));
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

    const getStatusColor = (status) => {
        switch (status) {
            case 'occupied': return 'bg-red-100 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400';
            case 'bill_requested': return 'bg-yellow-100 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-600 dark:text-yellow-400';
            case 'completed': return 'bg-blue-100 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400';
            default: return 'bg-emerald-100 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400';
        }
    };

    // Group tables by section
    const tablesBySection = tables.reduce((acc, table) => {
        const section = table.section || 'Main Area';
        if (!acc[section]) acc[section] = [];
        acc[section].push(table);
        return acc;
    }, {});

    const handleDeleteTable = async (e, tableId) => {
        e.stopPropagation(); // Prevent opening modal
        if (!window.confirm('Are you sure you want to delete this table?')) return;

        try {
            await api.delete(`/tables/${tableId}`);
            fetchTables();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete table');
        }
    };

    return (
        <div className="space-y-12">
            <div>
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-3xl font-bold">Dine-In Management</h2>
                    <button
                        onClick={() => setIsCustomizeOpen(true)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                    >
                        <Users size={16} />
                        Customize Tables
                    </button>
                </div>

                {loading ? (
                    <p>Loading...</p>
                ) : (
                    <div className="space-y-10">
                        {Object.entries(tablesBySection).map(([section, sectionTables]) => (
                            <div key={section}>
                                <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">
                                    {section}
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                                    {sectionTables.map((table) => (
                                        <div key={table._id} className="relative group">
                                            <button
                                                onClick={() => handleTableClick(table)}
                                                className={`w-full relative p-6 rounded-2xl border-2 transition-all duration-200 hover:shadow-lg hover:-translate-y-1 flex flex-col items-center justify-center gap-3 aspect-square ${getStatusColor(table.status)}`}
                                            >
                                                <div className="text-2xl font-bold text-center">
                                                    {table.name || `Table ${table.tableNumber}`}
                                                </div>
                                                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider opacity-80">
                                                    {table.status === 'empty' ? <Coffee size={14} /> : <Users size={14} />}
                                                    {table.status.replace('_', ' ')}
                                                </div>
                                                {table.currentOrderId && (
                                                    <div className="absolute top-4 right-4 w-3 h-3 bg-current rounded-full animate-pulse" />
                                                )}
                                            </button>

                                            {/* Delete Button (visible on hover) */}
                                            {table.status === 'empty' && (
                                                <button
                                                    onClick={(e) => handleDeleteTable(e, table._id)}
                                                    className="absolute -top-2 -right-2 p-2 bg-red-500 text-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                                                    title="Delete Table"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                        {tables.length === 0 && (
                            <div className="text-center py-12 text-slate-500">
                                No tables found. Click "Customize Tables" to add some.
                            </div>
                        )}
                    </div>
                )}
            </div>

            <CustomizeTablesModal
                isOpen={isCustomizeOpen}
                onClose={() => setIsCustomizeOpen(false)}
                onUpdate={fetchTables}
            />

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
