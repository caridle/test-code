import React, { useState, useEffect } from 'react';

interface Memo {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface MemoPluginConfig {
  autoSave: boolean;
  maxMemos: number;
  theme: 'light' | 'dark';
}

const MemoPlugin: React.FC<{ context: any }> = ({ context }) => {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [currentMemo, setCurrentMemo] = useState<Memo | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [config, setConfig] = useState<MemoPluginConfig>({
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
  const saveConfig = (newConfig: MemoPluginConfig) => {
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
    } catch (error) {
      context.showToast('加载备忘录失败', 'error');
    }
  };

  // 保存备忘录到localStorage
  const saveMemos = (memoList: Memo[]) => {
    try {
      localStorage.setItem('external-memo-plugin-data', JSON.stringify(memoList));
    } catch (error) {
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

    const newMemo: Memo = {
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

    const updatedMemos = memos.map(memo => 
      memo.id === currentMemo.id 
        ? { ...memo, title: title.trim(), content: content.trim(), updatedAt: new Date().toISOString() }
        : memo
    );

    setMemos(updatedMemos);
    saveMemos(updatedMemos);
    
    resetForm();
    context.showToast('备忘录更新成功', 'success');
  };

  // 删除备忘录
  const deleteMemo = (id: string) => {
    if (confirm('确定要删除这条备忘录吗？')) {
      const updatedMemos = memos.filter(memo => memo.id !== id);
      setMemos(updatedMemos);
      saveMemos(updatedMemos);
      context.showToast('备忘录删除成功', 'success');
    }
  };

  // 编辑备忘录
  const editMemo = (memo: Memo) => {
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
        } else if (!isEditing && title) {
          createMemo();
        }
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [title, content, config.autoSave, isEditing, currentMemo]);

  // 格式化日期
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN');
  };

  return (
    <div className={`p-6 max-w-6xl mx-auto ${config.theme === 'dark' ? 'dark bg-gray-800 text-white' : 'bg-gray-50'}`}>
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">备忘录插件</h2>
        <p className="text-gray-600 dark:text-gray-300">创建和管理您的备忘录</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：备忘录列表 */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-700 rounded-lg shadow p-4 mb-4">
            <h3 className="text-lg font-semibold mb-4">备忘录列表 ({memos.length}/{config.maxMemos})</h3>
            
            {memos.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">暂无备忘录</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {memos.map(memo => (
                  <div 
                    key={memo.id} 
                    className="p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer transition-colors"
                    onClick={() => editMemo(memo)}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-medium truncate">{memo.title}</h4>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteMemo(memo.id);
                        }}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        删除
                      </button>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 truncate">{memo.content}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(memo.updatedAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 配置面板 */}
          <div className="bg-white dark:bg-gray-700 rounded-lg shadow p-4">
            <h3 className="text-lg font-semibold mb-4">配置</h3>
            
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={config.autoSave}
                  onChange={(e) => setConfig({...config, autoSave: e.target.checked})}
                  className="mr-2"
                />
                <label className="text-sm font-medium">自动保存</label>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">最大备忘录数量</label>
                <input
                  type="number"
                  value={config.maxMemos}
                  onChange={(e) => setConfig({...config, maxMemos: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                  min="1"
                  max="1000"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">主题</label>
                <select
                  value={config.theme}
                  onChange={(e) => setConfig({...config, theme: e.target.value as 'light' | 'dark'})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                >
                  <option value="light">浅色</option>
                  <option value="dark">深色</option>
                </select>
              </div>
              
              <button
                onClick={() => saveConfig(config)}
                className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600"
              >
                保存配置
              </button>
            </div>
          </div>
        </div>

        {/* 右侧：编辑区域 */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-700 rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                {isEditing ? '编辑备忘录' : '新建备忘录'}
              </h3>
              {isEditing && (
                <button 
                  onClick={resetForm}
                  className="text-gray-500 hover:text-gray-700"
                >
                  取消编辑
                </button>
              )}
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">标题 *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                  placeholder="输入备忘录标题"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">内容</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 h-48 resize-vertical"
                  placeholder="输入备忘录内容"
                />
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={isEditing ? updateMemo : createMemo}
                  disabled={!title.trim()}
                  className={`flex-1 py-2 px-4 rounded-md ${
                    !title.trim() 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-green-500 hover:bg-green-600 text-white'
                  }`}
                >
                  {isEditing ? '更新备忘录' : '创建备忘录'}
                </button>
                
                <button
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600"
                >
                  清空
                </button>
              </div>
              
              {config.autoSave && (title || content) && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  自动保存已启用，将在3秒后自动保存
                </p>
              )}
            </div>
          </div>

          {/* 插件信息 */}
          <div className="mt-4 bg-white dark:bg-gray-700 rounded-lg shadow p-4">
            <h3 className="text-lg font-semibold mb-2">插件信息</h3>
            <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
              <p>• 插件ID: external-memo-plugin</p>
              <p>• 版本: 1.0.0</p>
              <p>• 作者: 插件开发者</p>
              <p>• 权限: storage</p>
              <p>• 备忘录数量: {memos.length}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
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