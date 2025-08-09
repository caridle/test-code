import { Plugin, PluginConfig, PluginManager, PluginContext } from './types';

class PluginManagerImpl implements PluginManager {
  private plugins: Plugin[] = [];
  private context: PluginContext;
  private listeners: Set<() => void> = new Set();

  constructor(context: PluginContext) {
    this.context = context;
    this.loadPlugins();
  }

  registerPlugin(plugin: Plugin): void {
    const existingIndex = this.plugins.findIndex(p => p.id === plugin.id);
    if (existingIndex >= 0) {
      this.plugins[existingIndex] = plugin;
    } else {
      this.plugins.push(plugin);
      console.log('插件已注册:', plugin.name, plugin.id);
    }
    this.savePlugins();
    console.log('当前插件总数:', this.plugins.length);
  }

  unregisterPlugin(pluginId: string): void {
    this.plugins = this.plugins.filter(p => p.id !== pluginId);
    this.savePlugins();
  }

  enablePlugin(pluginId: string): void {
    const plugin = this.getPlugin(pluginId);
    if (plugin) {
      plugin.enabled = true;
      this.savePlugins();
      this.notifyListeners();
    }
  }

  disablePlugin(pluginId: string): void {
    const plugin = this.getPlugin(pluginId);
    if (plugin) {
      plugin.enabled = false;
      this.savePlugins();
      this.notifyListeners();
    }
  }

  getPlugin(pluginId: string): Plugin | undefined {
    return this.plugins.find(p => p.id === pluginId);
  }

  getEnabledPlugins(): Plugin[] {
    return this.plugins.filter(p => p.enabled);
  }

  getAllPlugins(): Plugin[] {
    return [...this.plugins];
  }

  loadPluginConfig(): PluginConfig[] {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('plugin-configs');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  }

  savePluginConfig(configs: PluginConfig[]): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('plugin-configs', JSON.stringify(configs));
    }
  }

  private loadPlugins(): void {
    const configs = this.loadPluginConfig();
    // 这里可以加载内置插件或从其他地方加载插件
    // 目前先加载一些示例插件
    // 注意：不要清空已注册的插件，只加载配置
    
    // 根据配置设置插件状态
    configs.forEach(config => {
      const plugin = this.getPlugin(config.id);
      if (plugin) {
        plugin.enabled = config.enabled;
        if (config.config) {
          plugin.config = { ...plugin.config, ...config.config };
        }
      }
    });
  }

  private savePlugins(): void {
    const configs: PluginConfig[] = this.plugins.map(plugin => ({
      id: plugin.id,
      enabled: plugin.enabled,
      config: plugin.config
    }));
    this.savePluginConfig(configs);
  }

  // 添加监听器
  addListener(callback: () => void): void {
    this.listeners.add(callback);
  }

  // 移除监听器
  removeListener(callback: () => void): void {
    this.listeners.delete(callback);
  }

  // 通知所有监听器
  private notifyListeners(): void {
    this.listeners.forEach(callback => callback());
  }

  showToast(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
    this.context.showToast(message, type);
  }

  // 实现PluginContext接口的方法
  navigate(path: string): void {
    this.context.navigate(path);
  }

  getConfig(key: string): any {
    return this.context.getConfig(key);
  }

  setConfig(key: string, value: any): void {
    this.context.setConfig(key, value);
  }
}

// 全局变量存储插件管理器实例
let globalPluginManager: PluginManager | null = null;
let isClient = false;

export function usePluginManager(): PluginManager {
  console.log('usePluginManager被调用');
  
  // 检查是否在客户端环境
  if (typeof window !== 'undefined' && !isClient) {
    isClient = true;
    console.log('检测到客户端环境');
    
    // 如果已经有全局实例，直接返回
    if (globalPluginManager) {
      console.log('返回已存在的插件管理器实例');
      return globalPluginManager;
    }
    
    // 创建简化的context对象
    const context: PluginContext = {
      navigate: (path: string) => {
        if (typeof window !== 'undefined') {
          window.location.href = path;
        }
      },
      showToast: (message: string, type: 'success' | 'error' | 'info' = 'info') => {
        if (typeof window !== 'undefined') {
          alert(`${type.toUpperCase()}: ${message}`);
        }
      },
      getConfig: (key: string) => {
        if (typeof window !== 'undefined') {
          const configs = JSON.parse(localStorage.getItem('plugin-configs') || '{}');
          return configs[key];
        }
        return undefined;
      },
      setConfig: (key: string, value: any) => {
        if (typeof window !== 'undefined') {
          const configs = JSON.parse(localStorage.getItem('plugin-configs') || '{}');
          configs[key] = value;
          localStorage.setItem('plugin-configs', JSON.stringify(configs));
        }
      }
    };
    
    // 创建插件管理器实例
    globalPluginManager = new PluginManagerImpl(context);
    console.log('插件管理器实例已创建:', globalPluginManager);
    return globalPluginManager;
  }
  
  // 如果在服务端环境或者还没有初始化，返回空的管理器
  if (!globalPluginManager) {
    console.log('返回空的插件管理器');
    return {
      registerPlugin: () => {},
      unregisterPlugin: () => {},
      enablePlugin: () => {},
      disablePlugin: () => {},
      getPlugin: () => undefined,
      getEnabledPlugins: () => [],
      getAllPlugins: () => [],
      loadPluginConfig: () => [],
      savePluginConfig: () => {},
      addListener: () => {},
      removeListener: () => {},
      showToast: () => {},
      // 实现PluginContext接口的方法
      navigate: () => {},
      getConfig: () => undefined,
      setConfig: () => {}
    } as PluginManager;
  }
  
  console.log('返回已存在的插件管理器实例');
  return globalPluginManager;
}

export { PluginManagerImpl };