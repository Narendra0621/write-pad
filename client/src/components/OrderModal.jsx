import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Minus, Receipt, CheckCircle } from 'lucide-react';
import Modal from './Modal';

const OrderModal = ({ isOpen, onClose, table, orderId, isTakeaway, onUpdate }) => {
    const [menuItems, setMenuItems] = useState([]);
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [takeawayName, setTakeawayName] = useState('');

    useEffect(() => {
        if (isOpen) {
            fetchMenu();
            if (table?.currentOrderId) {
                fetchOrder(table.currentOrderId._id || table.currentOrderId);
            } else if (orderId) {
                fetchOrder(orderId);
            } else {
                setOrder(null);
                setTakeawayName('');
            }
        }
    }, [isOpen, table, orderId]);

    const fetchMenu = async () => {
        try {
            const res = await api.get('/menu');
            setMenuItems(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchOrder = async (id) => {
        try {
            const res = await api.get(`/orders/${id}`);
            setOrder(res.data);
            if (res.data.orderNumber) setTakeawayName(res.data.orderNumber);
        } catch (err) {
            console.error(err);
        }
    };

    const createOrder = async () => {
        try {
            const payload = {
                type: isTakeaway ? 'takeaway' : 'dine-in',
                tableId: table?._id,
                orderNumber: isTakeaway ? (takeawayName || `TAKE-${Date.now().toString().slice(-4)}`) : undefined,
            };
            const res = await api.post('/orders/create', payload);
            setOrder(res.data);
            onUpdate();
            return res.data;
        } catch (err) {
            console.error(err);
        }
    };

    const addItem = async (itemId) => {
        let currentOrder = order;
        if (!currentOrder) {
            currentOrder = await createOrder();
        }

        if (currentOrder) {
            await api.put(`/orders/${currentOrder._id}/add-item`, {
                itemId,
                quantity: 1,
            });
            fetchOrder(currentOrder._id);
        }
    };

    const updateQuantity = async (itemId, quantity) => {
        if (!order) return;
        await api.put(`/orders/${order._id}/add-item`, {
            itemId,
            quantity,
        });
        fetchOrder(order._id);
    };

    const generateBill = async () => {
        if (!order) return;
        if (window.confirm('Are you sure you want to generate the bill and complete this order?')) {
            try {
                await api.put(`/orders/${order._id}/complete`);
                onClose();
                onUpdate();
            } catch (err) {
                console.error(err);
            }
        }
    };

    const categories = ['All', ...new Set(menuItems.map(item => item.category))];
    const filteredItems = selectedCategory === 'All'
        ? menuItems
        : menuItems.filter(item => item.category === selectedCategory);

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isTakeaway ? (order ? `Order #${order.orderNumber}` : 'New Takeaway Order') : `Table ${table?.tableNumber} Order`}
        >
            <div className="flex flex-col h-[600px]">
                {isTakeaway && !order && (
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Order Name/Number</label>
                        <input
                            type="text"
                            value={takeawayName}
                            onChange={(e) => setTakeawayName(e.target.value)}
                            placeholder="e.g. John Doe or 101"
                            className="w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700"
                        />
                    </div>
                )}
                {/* Menu Section */}
                <div className="flex-1 overflow-hidden flex flex-col">
                    <div className="flex gap-2 overflow-x-auto pb-4 mb-2">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${selectedCategory === cat
                                    ? 'bg-primary text-white'
                                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2 space-y-3">
                        {filteredItems.map(item => (
                            <div key={item._id} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                                <div>
                                    <p className="font-medium">{item.name}</p>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">₹{item.price}</p>
                                </div>
                                <button
                                    onClick={() => addItem(item._id)}
                                    className="p-2 bg-white dark:bg-slate-700 rounded-lg shadow-sm hover:bg-primary hover:text-white transition-colors"
                                >
                                    <Plus size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Order Summary Section */}
                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
                    <h4 className="font-semibold mb-4">Current Order</h4>
                    {order && order.items.length > 0 ? (
                        <div className="space-y-3 max-h-40 overflow-y-auto mb-4">
                            {order.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center text-sm">
                                    <div className="flex-1">
                                        <span className="font-medium">{item.name}</span>
                                        <div className="text-xs text-slate-500">₹{item.price} x {item.quantity}</div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-700 rounded-lg p-1">
                                            <button
                                                onClick={() => updateQuantity(item.itemId._id || item.itemId, -1)}
                                                className="p-1 hover:bg-white dark:hover:bg-slate-600 rounded"
                                            >
                                                <Minus size={14} />
                                            </button>
                                            <span className="w-4 text-center font-medium">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.itemId._id || item.itemId, 1)}
                                                className="p-1 hover:bg-white dark:hover:bg-slate-600 rounded"
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </div>
                                        <span className="font-bold w-12 text-right">₹{item.total}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-slate-500 py-4">No items added yet</p>
                    )}

                    {order && (
                        <div className="space-y-2 mb-4">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Subtotal</span>
                                <span>₹{order.subTotal}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Tax (5%)</span>
                                <span>₹{order.tax.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-lg font-bold text-primary">
                                <span>Total</span>
                                <span>₹{order.grandTotal.toFixed(2)}</span>
                            </div>
                        </div>
                    )}

                    <button
                        onClick={generateBill}
                        disabled={!order || order.items.length === 0}
                        className="w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        <Receipt size={20} />
                        Generate Bill
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default OrderModal;
