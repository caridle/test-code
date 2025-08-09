import React from 'react';
import { Plugin } from '@/lib/plugin-system/types';
import { 
  SettingsIcon, 
  DownloadIcon, 
  UploadIcon, 
  TrashIcon, 
  CheckIcon, 
  XIcon,
  PlusIcon,
  ExternalLinkIcon,
  MessageSquareIcon
} from 'lucide-react';
import { 
  installPluginFromUrl, 
  installPluginFromFile, 
  uninstallPlugin, 
  getExternalPlugins,
  getAvailablePlugins
} from '../registry';

interface PluginManagerProps {
  context: any;
}

const PluginManagerComponent: React.FC<PluginManagerProps> = ({ context }) => {
  const [plugins, setPlugins] = React.useState<Plugin[]>([]);
  const [externalPlugins, setExternalPlugins] = React.useState<Plugin[]>([]);
  const [installUrl, setInstallUrl] = React.useState('');
  const [isInstalling, setIsInstalling] = React.useState(false);
  const [showInstallForm, setShowInstallForm] = React.useState(false);
  const [installMethod, setInstallMethod] = React.useState<'url' | 'file'>('url');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    loadPlugins();
  }, []);

  const loadPlugins = () => {
    const allPlugins = getAvailablePlugins();
    const external = getExternalPlugins();
    setPlugins(allPlugins);
    setExternalPlugins(external);
  };

  const handleInstallFromUrl = async () => {
    if (!installUrl.trim()) {
      context.showToast('请输入插件URL', 'error');
      return;
    }

    setIsInstalling(true);
    try {
      const success = await installPluginFromUrl(installUrl);
      if (success) {
        context.showToast('插件安装成功', 'success');
        setInstallUrl('');
        setShowInstallForm(false);
        loadPlugins();
      } else {
        context.showToast('插件安装失败', 'error');
      }
    } catch (error) {
      context.showToast('插件安装失败: ' + (error as Error).message, 'error');
    } finally {
      setIsInstalling(false);
    }
  };

  const handleInstallFromFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsInstalling(true);
    try {
      const success = await installPluginFromFile(file);
      if (success) {
        context.showToast('插件安装成功', 'success');
        setShowInstallForm(false);
        loadPlugins();
      } else {
        context.showToast('插件安装失败', 'error');
      }
    } catch (error) {
      context.showToast('插件安装失败: ' + (error as Error).message, 'error');
    } finally {
      setIsInstalling(false);
      // 重置文件输入
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleUninstall = async (pluginId: string, pluginName: string) => {
    if (!confirm(`确定要卸载插件 "${pluginName}" 吗？`)) {
      return;
    }

    try {
      const success = uninstallPlugin(pluginId);
      if (success) {
        context.showToast('插件卸载成功', 'success');
        loadPlugins();
      } else {
        context.showToast('插件卸载失败', 'error');
      }
    } catch (error) {
      context.showToast('插件卸载失败: ' + (error as Error).message, 'error');
    }
  };

  const isExternalPlugin = (pluginId: string) => {
    return externalPlugins.some(p => p.id === pluginId);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <SettingsIcon className="w-6 h-6" />
          <h1 className="text-2xl font-bold">插件管理</h1>
        </div>
        <button
          onClick={() => setShowInstallForm(!showInstallForm)}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center space-x-2"
        >
          <PlusIcon className="w-4 h-4" />
          <span>安装插件</span>
        </button>
      </div>

      {showInstallForm && (
        <div className="p-6 bg-gray-50 rounded-lg border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">安装新插件</h2>
            <button
              onClick={() => setShowInstallForm(false)}
              className="p-1 hover:bg-gray-200 rounded"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="flex space-x-4 mb-4">
            <button
              onClick={() => setInstallMethod('url')}
              className={`px-3 py-1 rounded-md ${
                installMethod === 'url' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 hover:bg-gray-300'
              }`}
            >
              从URL安装
            </button>
            <button
              onClick={() => setInstallMethod('file')}
              className={`px-3 py-1 rounded-md ${
                installMethod === 'file' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 hover:bg-gray-300'
              }`}
            >
              从文件安装
            </button>
          </div>

          {installMethod === 'url' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  插件URL
                </label>
                <input
                  type="url"
                  value={installUrl}
                  onChange={(e) => setInstallUrl(e.target.value)}
                  placeholder="https://example.com/plugin.json"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={handleInstallFromUrl}
                disabled={isInstalling || !installUrl.trim()}
                className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <DownloadIcon className="w-4 h-4" />
                <span>{isInstalling ? '安装中...' : '安装'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  选择插件文件
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleInstallFromFile}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isInstalling}
                className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <UploadIcon className="w-4 h-4" />
                <span>{isInstalling ? '安装中...' : '选择文件'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold mb-4">已安装插件 ({plugins.length})</h2>
          
          {plugins.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <SettingsIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>暂无已安装的插件</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {plugins.map((plugin) => (
                <div
                  key={plugin.id}
                  className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        {plugin.icon && (
                          <div className="w-5 h-5">
                            {plugin.icon}
                          </div>
                        )}
                        <h3 className="font-semibold">{plugin.name}</h3>
                        <span className="px-2 py-1 text-xs bg-gray-100 rounded">
                          v{plugin.version}
                        </span>
                        <span className={`px-2 py-1 text-xs rounded ${
                          plugin.enabled 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {plugin.enabled ? '已启用' : '已禁用'}
                        </span>
                        {isExternalPlugin(plugin.id) && (
                          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                            外部插件
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mb-2">
                        {plugin.description}
                      </p>
                      <div className="text-xs text-gray-500">
                        ID: {plugin.id}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {isExternalPlugin(plugin.id) && (
                        <button
                          onClick={() => handleUninstall(plugin.id, plugin.name)}
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                          title="卸载插件"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4">推荐插件</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg hover:shadow-md transition-shadow">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                  <MessageSquareIcon className="w-4 h-4 text-blue-600" />
                </div>
                <h3 className="font-semibold">AI聊天助手</h3>
              </div>
              <p className="text-gray-600 text-sm mb-3">
                智能AI聊天插件，支持与AI助手进行对话
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">v1.0.0</span>
                <button
                  onClick={() => {
                    setInstallUrl('/api/plugins/ai-chat-plugin.json');
                    setInstallMethod('url');
                    setShowInstallForm(true);
                  }}
                  className="text-blue-500 hover:text-blue-700 text-sm flex items-center space-x-1"
                >
                  <span>安装</span>
                  <ExternalLinkIcon className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const pluginManager: Plugin = {
  id: 'plugin-manager',
  name: '插件管理器',
  description: '管理插件的安装、卸载和配置',
  version: '1.0.0',
  icon: <SettingsIcon className="w-4 h-4" />,
  component: PluginManagerComponent,
  enabled: true,
  config: {
    allowExternalPlugins: true,
    autoUpdate: false
  }
};

export default PluginManagerComponent;