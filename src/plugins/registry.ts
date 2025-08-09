import React from 'react';
import { Plugin } from '@/lib/plugin-system/types';
import { examplePlugin } from './example-plugin/index';
import { mediaProcessingPlugin } from './media-processing-plugin/index';
import { pluginManager } from './plugin-manager/index';
import { aiChatPlugin } from './ai-chat-plugin/index';

// 内置插件列表
export const builtinPlugins: Plugin[] = [
  examplePlugin,
  mediaProcessingPlugin,
  aiChatPlugin,
  // 可以在这里添加更多内置插件
  // 注意：pluginManager不作为插件注册，避免与导航菜单中的插件管理功能重复
];

// 外部插件存储
const externalPlugins: Plugin[] = [];

// 插件注册函数
export function registerPlugins(manager: any) {
  console.log('registerPlugins被调用，manager:', manager);
  console.log('内置插件列表:', builtinPlugins);
  
  // 先加载已安装的外部插件
  loadExternalPlugins();
  console.log('外部插件加载完成，当前外部插件数量:', externalPlugins.length);
  
  // 检查是否已安装备忘录插件，如果没有则自动安装
  const memoPluginInstalled = externalPlugins.some(p => p.id === 'external-memo-plugin');
  if (!memoPluginInstalled) {
    console.log('备忘录插件未安装，正在自动安装...');
    // 自动安装备忘录插件
    const memoPluginData = {
      id: 'external-memo-plugin',
      name: '备忘录插件',
      description: '一个简单易用的备忘录外部插件',
      version: '1.0.0',
      enabled: true,
      entry: '../../myplugin/external-memo-plugin/dist/index.js',
      config: {}
    };
    installPlugin(memoPluginData).then(success => {
      if (success) {
        console.log('备忘录插件自动安装成功');
        // 重新加载外部插件
        loadExternalPlugins();
        // 注册新安装的插件
        const newPlugin = externalPlugins.find(p => p.id === 'external-memo-plugin');
        if (newPlugin) {
          manager.registerPlugin(newPlugin);
        }
      } else {
        console.error('备忘录插件自动安装失败');
      }
    });
  }
  
  // 注册内置插件
  builtinPlugins.forEach(plugin => {
    console.log('正在注册内置插件:', plugin.name);
    manager.registerPlugin(plugin);
  });
  
  // 注册外部插件
  externalPlugins.forEach(plugin => {
    console.log('正在注册外部插件:', plugin.name);
    manager.registerPlugin(plugin);
  });
}

// 安装外部插件
export async function installPlugin(pluginData: any): Promise<boolean> {
  try {
    console.log('正在安装插件:', pluginData.name);
    
    // 验证插件数据
    if (!pluginData.id || !pluginData.name) {
      throw new Error('插件数据无效: 缺少ID或名称');
    }
    
    // 为外部插件创建占位符组件
    const PlaceholderComponent: React.FC<{ context: any }> = ({ context }) => {
      const [isLoading, setIsLoading] = React.useState(true);
      const [error, setError] = React.useState<string | null>(null);
      const [Component, setComponent] = React.useState<React.FC<{ context: any }> | null>(null);
      
      React.useEffect(() => {
        // 尝试动态加载插件组件
        const loadPluginComponent = async () => {
          try {
            // 根据插件ID动态加载对应的组件
            if (pluginData.id === 'external-memo-plugin') {
              // 动态导入备忘录插件
              const pluginModule = await import('../../myplugin/external-memo-plugin/dist/index.js');
              const PluginComponent = pluginModule.default.component;
              setComponent(() => PluginComponent);
            } else {
              // 尝试从插件配置的entry路径加载
              if (pluginData.entry) {
                const pluginModule = await import(pluginData.entry);
                const PluginComponent = pluginModule.default.component || pluginModule.default;
                setComponent(() => PluginComponent);
              } else {
                throw new Error('插件未指定入口文件');
              }
            }
            setIsLoading(false);
          } catch (err) {
            console.error('加载插件组件失败:', err);
            setError('无法加载插件组件');
            setIsLoading(false);
          }
        };
        
        loadPluginComponent();
      }, []);
      
      if (isLoading) {
        return React.createElement('div', { className: 'p-6 text-center' },
          React.createElement('div', { 
            className: 'animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4' 
          }),
          React.createElement('p', null, '正在加载插件组件...')
        );
      }
      
      if (error) {
        return React.createElement('div', { className: 'p-6 text-center' },
          React.createElement('p', { className: 'text-red-500' }, error),
          React.createElement('p', { className: 'text-sm text-gray-500 mt-2' }, '请确保插件文件已正确构建')
        );
      }
      
      if (Component) {
        return React.createElement(Component, { context });
      }
      
      return React.createElement('div', null, '插件组件加载中...');
    };
    
    // 创建完整的插件对象
    const completePlugin: Plugin = {
      id: pluginData.id,
      name: pluginData.name,
      description: pluginData.description || '',
      version: pluginData.version || '1.0.0',
      component: PlaceholderComponent,
      enabled: pluginData.enabled !== false,
      config: pluginData.config || {}
    };
    
    // 检查插件是否已安装
    const existingIndex = externalPlugins.findIndex(p => p.id === pluginData.id);
    if (existingIndex >= 0) {
      // 更新现有插件
      externalPlugins[existingIndex] = completePlugin;
    } else {
      // 添加新插件
      externalPlugins.push(completePlugin);
    }
    
    // 保存到本地存储
    saveExternalPlugins();
    
    console.log('插件安装成功:', pluginData.name);
    return true;
  } catch (error) {
    console.error('插件安装失败:', error);
    return false;
  }
}

// 卸载插件
export function uninstallPlugin(pluginId: string): boolean {
  try {
    const index = externalPlugins.findIndex(p => p.id === pluginId);
    if (index >= 0) {
      const plugin = externalPlugins[index];
      externalPlugins.splice(index, 1);
      saveExternalPlugins();
      console.log('插件卸载成功:', plugin.name);
      return true;
    }
    return false;
  } catch (error) {
    console.error('插件卸载失败:', error);
    return false;
  }
}

// 从URL安装插件
export async function installPluginFromUrl(url: string): Promise<boolean> {
  try {
    console.log('正在从URL安装插件:', url);
    
    // 模拟从URL下载插件
    // 在实际项目中，这里应该实现真实的HTTP请求
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const pluginData = await response.json();
    return await installPlugin(pluginData);
  } catch (error) {
    console.error('从URL安装插件失败:', error);
    return false;
  }
}

// 从文件安装插件
export async function installPluginFromFile(file: File): Promise<boolean> {
  try {
    console.log('正在从文件安装插件:', file.name);
    
    const text = await file.text();
    const pluginData = JSON.parse(text);
    return await installPlugin(pluginData);
  } catch (error) {
    console.error('从文件安装插件失败:', error);
    return false;
  }
}

// 保存外部插件到本地存储
function saveExternalPlugins() {
  if (typeof window !== 'undefined') {
    try {
      // 只保存插件的基本信息，不保存组件函数
      const pluginData = externalPlugins.map(plugin => ({
        id: plugin.id,
        name: plugin.name,
        description: plugin.description,
        version: plugin.version,
        enabled: plugin.enabled,
        config: plugin.config
      }));
      localStorage.setItem('external-plugins', JSON.stringify(pluginData));
    } catch (error) {
      console.error('保存外部插件失败:', error);
    }
  }
}

// 加载外部插件
export function loadExternalPlugins(): void {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem('external-plugins');
      if (saved) {
        const pluginData = JSON.parse(saved);
        console.log('加载外部插件信息:', pluginData);
        
        // 清空当前的外部插件数组
        externalPlugins.length = 0;
        
        // 为每个已保存的插件创建完整的插件对象
        pluginData.forEach((data: any) => {
          // 创建一个占位符组件，实际使用时需要动态加载
          const PlaceholderComponent: React.FC<{ context: any }> = ({ context }) => {
            const [isLoading, setIsLoading] = React.useState(true);
            const [error, setError] = React.useState<string | null>(null);
            const [Component, setComponent] = React.useState<React.FC<{ context: any }> | null>(null);
            
            React.useEffect(() => {
              // 尝试动态加载插件组件
              const loadPluginComponent = async () => {
                try {
                  // 这里可以根据插件ID动态加载对应的组件
                  // 对于备忘录插件，我们可以直接导入
                  if (data.id === 'external-memo-plugin') {
                    // 动态导入备忘录插件
                    const pluginModule = await import('../../myplugin/external-memo-plugin/dist/index.js');
                    const PluginComponent = pluginModule.default.component;
                    setComponent(() => PluginComponent);
                  } else {
                    // 尝试从插件配置的entry路径加载
                    if (data.entry) {
                      const pluginModule = await import(data.entry);
                      const PluginComponent = pluginModule.default.component || pluginModule.default;
                      setComponent(() => PluginComponent);
                    } else {
                      throw new Error('插件未指定入口文件');
                    }
                  }
                  setIsLoading(false);
                } catch (err) {
                  console.error('加载插件组件失败:', err);
                  setError('无法加载插件组件');
                  setIsLoading(false);
                }
              };
              
              loadPluginComponent();
            }, [context]);
            
            if (isLoading) {
              return React.createElement('div', { className: 'p-6 text-center' },
                React.createElement('div', { 
                  className: 'animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4' 
                }),
                React.createElement('p', null, '正在加载插件组件...')
              );
            }
            
            if (error) {
              return React.createElement('div', { className: 'p-6 text-center' },
                React.createElement('p', { className: 'text-red-500' }, error),
                React.createElement('p', { className: 'text-sm text-gray-500 mt-2' }, '请确保插件文件已正确构建')
              );
            }
            
            if (Component) {
              return React.createElement(Component, { context });
            }
            
            return React.createElement('div', null, '插件组件加载中...');
          };
          
          const plugin: Plugin = {
            id: data.id,
            name: data.name,
            description: data.description,
            version: data.version,
            component: PlaceholderComponent,
            enabled: data.enabled !== false,
            config: data.config || {}
          };
          
          externalPlugins.push(plugin);
        });
      }
    } catch (error) {
      console.error('加载外部插件失败:', error);
    }
  }
}

// 获取所有外部插件
export function getExternalPlugins(): Plugin[] {
  return [...externalPlugins];
}

// 获取所有可用插件的函数
export function getAvailablePlugins(): Plugin[] {
  return [...builtinPlugins, ...externalPlugins];
}

// 动态加载插件的函数
export async function loadDynamicPlugin(pluginPath: string): Promise<Plugin | null> {
  try {
    // 这里可以实现动态导入插件的逻辑
    // 目前先返回null，实际项目中可以根据需要实现
    const pluginModule = await import(pluginPath);
    return pluginModule.default || pluginModule;
  } catch (error) {
    console.error('Failed to load plugin:', error);
    return null;
  }
}