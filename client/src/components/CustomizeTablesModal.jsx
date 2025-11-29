import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import api from '../api';

const CustomizeTablesModal = ({ isOpen, onClose, onUpdate }) => {
    const [section, setSection] = useState('');
    const [subName, setSubName] = useState('');
    const [count, setCount] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [existingSections, setExistingSections] = useState([]);

    useEffect(() => {
        if (isOpen) {
            fetchSections();
        }
    }, [isOpen]);

    const fetchSections = async () => {
        try {
            const res = await api.get('/tables');
            const sections = [...new Set(res.data.map(t => t.section || 'Main'))];
            setExistingSections(sections);
        } catch (err) {
            console.error(err);
        }
    };

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('/tables/section', {
                section,
                subName,
                count: parseInt(count)
            });
            onUpdate();
            fetchSections(); // Refresh local list
            // Reset form
            setSection('');
            setSubName('');
            setCount('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update tables');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteSection = async (sectionName) => {
        if (!window.confirm(`Delete section "${sectionName}" and all its tables?`)) return;

        try {
            await api.delete('/tables/section', { data: { section: sectionName } });
            onUpdate();
            fetchSections();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete section');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden max-h-[90vh] flex flex-col">
                <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white">Customize Tables</h3>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    {error && (
                        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {/* Create New Section */}
                    <form onSubmit={handleSubmit} className="space-y-4 mb-8">
                        <h4 className="font-medium text-slate-900 dark:text-white mb-2">Add New Section</h4>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                Section Label
                            </label>
                            <input
                                type="text"
                                value={section}
                                onChange={(e) => setSection(e.target.value)}
                                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="e.g., Garden Huts"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    Table Name
                                </label>
                                <input
                                    type="text"
                                    value={subName}
                                    onChange={(e) => setSubName(e.target.value)}
                                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                    placeholder="e.g., Hut"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    Count
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    max="50"
                                    value={count}
                                    onChange={(e) => setCount(e.target.value)}
                                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                    placeholder="Qty"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full px-4 py-2 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            <Plus size={18} />
                            {loading ? 'Creating...' : 'Create Section'}
                        </button>
                    </form>

                    {/* Existing Sections List */}
                    {existingSections.length > 0 && (
                        <div>
                            <h4 className="font-medium text-slate-900 dark:text-white mb-3">Existing Sections</h4>
                            <div className="space-y-2">
                                {existingSections.map((sec) => (
                                    <div key={sec} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-700">
                                        <span className="font-medium text-slate-700 dark:text-slate-200">{sec}</span>
                                        <button
                                            onClick={() => handleDeleteSection(sec)}
                                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                            title="Delete Section"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CustomizeTablesModal;
