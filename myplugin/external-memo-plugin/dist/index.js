import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
const MemoPlugin = ({ context }) => {
    const [memos, setMemos] = useState([]);
    const [currentMemo, setCurrentMemo] = useState(null);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [config, setConfig] = useState({
        autoSave: true,
        maxMemos: 100,
        theme: 'light'
    });
    // 加载配置
    useEffect(() => {
        const savedConfig = context.getConfig('memo-plugin-config');
        if (savedConfig) {
            setConfig(savedConfig);
        }
        loadMemos();
    }, [context]);
    // 保存配置
    const saveConfig = (newConfig) => {
        context.setConfig('memo-plugin-config', newConfig);
        setConfig(newConfig);
        context.showToast('配置已保存', 'success');
    };
    // 从localStorage加载备忘录
    const loadMemos = () => {
        try {
            const savedMemos = localStorage.getItem('external-memo-plugin-data');
            if (savedMemos) {
                setMemos(JSON.parse(savedMemos));
            }
        }
        catch (error) {
            context.showToast('加载备忘录失败', 'error');
        }
    };
    // 保存备忘录到localStorage
    const saveMemos = (memoList) => {
        try {
            localStorage.setItem('external-memo-plugin-data', JSON.stringify(memoList));
        }
        catch (error) {
            context.showToast('保存备忘录失败', 'error');
        }
    };
    // 创建新备忘录
    const createMemo = () => {
        if (!title.trim()) {
            context.showToast('请输入标题', 'error');
            return;
        }
        if (memos.length >= config.maxMemos) {
            context.showToast(`备忘录数量不能超过${config.maxMemos}条`, 'error');
            return;
        }
        const newMemo = {
            id: Date.now().toString(),
            title: title.trim(),
            content: content.trim(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        const updatedMemos = [newMemo, ...memos];
        setMemos(updatedMemos);
        saveMemos(updatedMemos);
        resetForm();
        context.showToast('备忘录创建成功', 'success');
    };
    // 更新备忘录
    const updateMemo = () => {
        if (!currentMemo || !title.trim()) {
            context.showToast('请输入标题', 'error');
            return;
        }
        const updatedMemos = memos.map(memo => memo.id === currentMemo.id
            ? { ...memo, title: title.trim(), content: content.trim(), updatedAt: new Date().toISOString() }
            : memo);
        setMemos(updatedMemos);
        saveMemos(updatedMemos);
        resetForm();
        context.showToast('备忘录更新成功', 'success');
    };
    // 删除备忘录
    const deleteMemo = (id) => {
        if (confirm('确定要删除这条备忘录吗？')) {
            const updatedMemos = memos.filter(memo => memo.id !== id);
            setMemos(updatedMemos);
            saveMemos(updatedMemos);
            context.showToast('备忘录删除成功', 'success');
        }
    };
    // 编辑备忘录
    const editMemo = (memo) => {
        setCurrentMemo(memo);
        setTitle(memo.title);
        setContent(memo.content);
        setIsEditing(true);
    };
    // 重置表单
    const resetForm = () => {
        setTitle('');
        setContent('');
        setCurrentMemo(null);
        setIsEditing(false);
    };
    // 自动保存
    useEffect(() => {
        if (config.autoSave && (title || content)) {
            const timer = setTimeout(() => {
                if (isEditing && currentMemo) {
                    updateMemo();
                }
                else if (!isEditing && title) {
                    createMemo();
                }
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [title, content, config.autoSave, isEditing, currentMemo]);
    // 格式化日期
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString('zh-CN');
    };
    return (_jsxs("div", { className: `p-6 max-w-6xl mx-auto ${config.theme === 'dark' ? 'dark bg-gray-800 text-white' : 'bg-gray-50'}`, children: [_jsxs("div", { className: "mb-6", children: [_jsx("h2", { className: "text-2xl font-bold mb-2", children: "\u5907\u5FD8\u5F55\u63D2\u4EF6" }), _jsx("p", { className: "text-gray-600 dark:text-gray-300", children: "\u521B\u5EFA\u548C\u7BA1\u7406\u60A8\u7684\u5907\u5FD8\u5F55" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [_jsxs("div", { className: "lg:col-span-1", children: [_jsxs("div", { className: "bg-white dark:bg-gray-700 rounded-lg shadow p-4 mb-4", children: [_jsxs("h3", { className: "text-lg font-semibold mb-4", children: ["\u5907\u5FD8\u5F55\u5217\u8868 (", memos.length, "/", config.maxMemos, ")"] }), memos.length === 0 ? (_jsx("p", { className: "text-gray-500 dark:text-gray-400 text-center py-4", children: "\u6682\u65E0\u5907\u5FD8\u5F55" })) : (_jsx("div", { className: "space-y-2 max-h-96 overflow-y-auto", children: memos.map(memo => (_jsxs("div", { className: "p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer transition-colors", onClick: () => editMemo(memo), children: [_jsxs("div", { className: "flex justify-between items-start mb-1", children: [_jsx("h4", { className: "font-medium truncate", children: memo.title }), _jsx("button", { onClick: (e) => {
                                                                e.stopPropagation();
                                                                deleteMemo(memo.id);
                                                            }, className: "text-red-500 hover:text-red-700 text-sm", children: "\u5220\u9664" })] }), _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-300 truncate", children: memo.content }), _jsx("p", { className: "text-xs text-gray-400 mt-1", children: formatDate(memo.updatedAt) })] }, memo.id))) }))] }), _jsxs("div", { className: "bg-white dark:bg-gray-700 rounded-lg shadow p-4", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "\u914D\u7F6E" }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-center", children: [_jsx("input", { type: "checkbox", checked: config.autoSave, onChange: (e) => setConfig({ ...config, autoSave: e.target.checked }), className: "mr-2" }), _jsx("label", { className: "text-sm font-medium", children: "\u81EA\u52A8\u4FDD\u5B58" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-2", children: "\u6700\u5927\u5907\u5FD8\u5F55\u6570\u91CF" }), _jsx("input", { type: "number", value: config.maxMemos, onChange: (e) => setConfig({ ...config, maxMemos: parseInt(e.target.value) }), className: "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800", min: "1", max: "1000" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-2", children: "\u4E3B\u9898" }), _jsxs("select", { value: config.theme, onChange: (e) => setConfig({ ...config, theme: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800", children: [_jsx("option", { value: "light", children: "\u6D45\u8272" }), _jsx("option", { value: "dark", children: "\u6DF1\u8272" })] })] }), _jsx("button", { onClick: () => saveConfig(config), className: "w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600", children: "\u4FDD\u5B58\u914D\u7F6E" })] })] })] }), _jsxs("div", { className: "lg:col-span-2", children: [_jsxs("div", { className: "bg-white dark:bg-gray-700 rounded-lg shadow p-6", children: [_jsxs("div", { className: "flex justify-between items-center mb-4", children: [_jsx("h3", { className: "text-lg font-semibold", children: isEditing ? '编辑备忘录' : '新建备忘录' }), isEditing && (_jsx("button", { onClick: resetForm, className: "text-gray-500 hover:text-gray-700", children: "\u53D6\u6D88\u7F16\u8F91" }))] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-2", children: "\u6807\u9898 *" }), _jsx("input", { type: "text", value: title, onChange: (e) => setTitle(e.target.value), className: "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800", placeholder: "\u8F93\u5165\u5907\u5FD8\u5F55\u6807\u9898" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-2", children: "\u5185\u5BB9" }), _jsx("textarea", { value: content, onChange: (e) => setContent(e.target.value), className: "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 h-48 resize-vertical", placeholder: "\u8F93\u5165\u5907\u5FD8\u5F55\u5185\u5BB9" })] }), _jsxs("div", { className: "flex space-x-2", children: [_jsx("button", { onClick: isEditing ? updateMemo : createMemo, disabled: !title.trim(), className: `flex-1 py-2 px-4 rounded-md ${!title.trim()
                                                            ? 'bg-gray-400 cursor-not-allowed'
                                                            : 'bg-green-500 hover:bg-green-600 text-white'}`, children: isEditing ? '更新备忘录' : '创建备忘录' }), _jsx("button", { onClick: resetForm, className: "px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600", children: "\u6E05\u7A7A" })] }), config.autoSave && (title || content) && (_jsx("p", { className: "text-sm text-gray-500 dark:text-gray-400", children: "\u81EA\u52A8\u4FDD\u5B58\u5DF2\u542F\u7528\uFF0C\u5C06\u57283\u79D2\u540E\u81EA\u52A8\u4FDD\u5B58" }))] })] }), _jsxs("div", { className: "mt-4 bg-white dark:bg-gray-700 rounded-lg shadow p-4", children: [_jsx("h3", { className: "text-lg font-semibold mb-2", children: "\u63D2\u4EF6\u4FE1\u606F" }), _jsxs("div", { className: "text-sm text-gray-600 dark:text-gray-300 space-y-1", children: [_jsx("p", { children: "\u2022 \u63D2\u4EF6ID: external-memo-plugin" }), _jsx("p", { children: "\u2022 \u7248\u672C: 1.0.0" }), _jsx("p", { children: "\u2022 \u4F5C\u8005: \u63D2\u4EF6\u5F00\u53D1\u8005" }), _jsx("p", { children: "\u2022 \u6743\u9650: storage" }), _jsxs("p", { children: ["\u2022 \u5907\u5FD8\u5F55\u6570\u91CF: ", memos.length] })] })] })] })] })] }));
};
// 导出插件
export default {
    id: 'external-memo-plugin',
    name: '备忘录插件',
    description: '一个简单易用的备忘录外部插件，支持创建、编辑、删除和查看备忘录',
    version: '1.0.0',
    component: MemoPlugin,
    enabled: true,
    permissions: ['storage'],
    author: '插件开发者',
    homepage: 'https://github.com/developer/external-memo-plugin'
};
