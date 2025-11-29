import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, ShoppingBag, Clock, CheckCircle } from 'lucide-react';
import OrderModal from '../components/OrderModal';

const Takeaway = () => {
    const [activeOrders, setActiveOrders] = useState([]);
    const [completedOrders, setCompletedOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            // We need an endpoint to get active takeaway orders.
            // Since we didn't create a specific one, we can filter on client or add query param.
            const [active, completed] = await Promise.all([
                api.get('/orders?type=takeaway&status=open'),
                api.get('/orders?type=takeaway&status=completed')
            ]);
            setActiveOrders(active.data);
            setCompletedOrders(completed.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleCreateOrder = () => {
        setSelectedOrder(null);
        setIsModalOpen(true);
    };

    const handleOrderClick = (order) => {
        setSelectedOrder(order);
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-12">
            <div>
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-3xl font-bold">Takeaway Orders</h2>
                    <button
                        onClick={handleCreateOrder}
                        className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-lg shadow-primary/30"
                    >
                        <Plus size={20} />
                        New Order
                    </button>
                </div>

                {loading ? (
                    <p>Loading...</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {activeOrders.map((order) => (
                            <button
                                key={order._id}
                                onClick={() => handleOrderClick(order)}
                                className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 text-left hover:shadow-md transition-all group"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-xl font-bold mb-1">{order.orderNumber}</h3>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                            <Clock size={14} />
                                            {new Date(order.createdAt).toLocaleTimeString()}
                                        </p>
                                    </div>
                                    <div className="p-3 bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-xl group-hover:scale-110 transition-transform">
                                        <ShoppingBag size={24} />
                                    </div>
                                </div>
                                <div className="flex justify-between items-end">
                                    <div className="text-sm text-slate-600 dark:text-slate-300">
                                        {order.items.length} items
                                    </div>
                                    <div className="text-2xl font-bold text-primary">
                                        ₹{order.grandTotal.toFixed(2)}
                                    </div>
                                </div>
                            </button>
                        ))}
                        {activeOrders.length === 0 && (
                            <div className="col-span-full py-12 text-center text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                                No active takeaway orders
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Completed Orders Section */}
            <div>
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <CheckCircle className="text-emerald-500" />
                    Completed Takeaway Orders
                </h3>
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 dark:bg-slate-700/50">
                                <tr>
                                    <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Order #</th>
                                    <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Items</th>
                                    <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Total</th>
                                    <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Time</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                {completedOrders.map((order) => (
                                    <tr key={order._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                        <td className="px-6 py-4 font-bold text-slate-700 dark:text-slate-200">
                                            {order.orderNumber}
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
                                        <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                                            No completed takeaway orders yet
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
                orderId={selectedOrder?._id}
                isTakeaway={true}
                onUpdate={fetchOrders}
            />
        </div>
    );
};

export default Takeaway;
