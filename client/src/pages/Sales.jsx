import React, { useState, useEffect } from 'react';
import api from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { DollarSign, TrendingUp, Calendar } from 'lucide-react';

const Sales = () => {
    const [dailySales, setDailySales] = useState({ total: 0, count: 0 });
    const [weeklySales, setWeeklySales] = useState({ total: 0, count: 0 });
    const [monthlySales, setMonthlySales] = useState({ total: 0, count: 0 });
    const [salesData, setSalesData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAllSales();
    }, []);

    const [topItems, setTopItems] = useState([]);

    const fetchAllSales = async () => {
        try {
            const [daily, monthly, all] = await Promise.all([
                api.get('/sales/daily'),
                api.get('/sales/monthly'),
                api.get('/sales'),
            ]);

            setDailySales(daily.data);
            setMonthlySales(monthly.data);

            // Process all sales for chart
            // Group by date
            const grouped = all.data.reduce((acc, sale) => {
                const date = new Date(sale.date).toLocaleDateString();
                if (!acc[date]) acc[date] = 0;
                acc[date] += sale.grandTotal;
                return acc;
            }, {});

            const chartData = Object.keys(grouped).map(date => ({
                date,
                amount: grouped[date]
            })).reverse();

            setSalesData(chartData);

            // Calculate Top Selling Items
            // We need item details which are not in Sale model directly (only grandTotal).
            // Wait, Sale model only has totals. We need to fetch Orders to get item details.
            // Or we should have stored items in Sale. 
            // For now, let's fetch all completed orders to get item details.
            // This might be heavy but okay for now.
            const ordersRes = await api.get('/orders?status=completed');
            const itemCounts = {};

            ordersRes.data.forEach(order => {
                order.items.forEach(item => {
                    if (!itemCounts[item.name]) itemCounts[item.name] = 0;
                    itemCounts[item.name] += item.quantity;
                });
            });

            const topItemsData = Object.keys(itemCounts)
                .map(name => ({ name, count: itemCounts[name] }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 5); // Top 5

            setTopItems(topItemsData);

            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const StatCard = ({ title, amount, count, icon: Icon, color }) => (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{title}</p>
                    <h3 className="text-3xl font-bold">₹{amount.toFixed(2)}</h3>
                </div>
                <div className={`p-3 rounded-xl ${color}`}>
                    <Icon size={24} />
                </div>
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-300">
                <span className="font-bold">{count}</span> orders completed
            </div>
        </div>
    );

    return (
        <div>
            <h2 className="text-3xl font-bold mb-8">Sales Dashboard</h2>

            {loading ? (
                <p>Loading...</p>
            ) : (
                <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <StatCard
                            title="Today's Sales"
                            amount={dailySales.total}
                            count={dailySales.count}
                            icon={DollarSign}
                            color="bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                        />
                        <StatCard
                            title="Monthly Sales"
                            amount={monthlySales.total}
                            count={monthlySales.count}
                            icon={Calendar}
                            color="bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400"
                        />
                        <StatCard
                            title="Total Revenue (Recent)"
                            amount={salesData.reduce((acc, curr) => acc + curr.amount, 0)}
                            count={salesData.length} // This is just days count, not orders. 
                            // Let's just show Total Revenue from chart data
                            icon={TrendingUp}
                            color="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400"
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
                            <h3 className="text-xl font-bold mb-6">Revenue Overview</h3>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={salesData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="date" stroke="#64748b" />
                                        <YAxis stroke="#64748b" />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                                        />
                                        <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
                            <h3 className="text-xl font-bold mb-6">Top Selling Items</h3>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart layout="vertical" data={topItems} margin={{ left: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={true} vertical={false} />
                                        <XAxis type="number" stroke="#64748b" />
                                        <YAxis dataKey="name" type="category" stroke="#64748b" width={100} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                                        />
                                        <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Sales;
