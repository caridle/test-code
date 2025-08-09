export interface Plugin {
  id: string;
  name: string;
  description: string;
  version: string;
  icon?: React.ReactNode;
  component: React.ComponentType<any>;
  enabled: boolean;
  config?: Record<string, any>;
}

export interface PluginConfig {
  id: string;
  enabled: boolean;
  config?: Record<string, any>;
}

export interface PluginManager extends PluginContext {
  plugins: Plugin[];
  registerPlugin: (plugin: Plugin) => void;
  unregisterPlugin: (pluginId: string) => void;
  enablePlugin: (pluginId: string) => void;
  disablePlugin: (pluginId: string) => void;
  getPlugin: (pluginId: string) => Plugin | undefined;
  getEnabledPlugins: () => Plugin[];
  getAllPlugins: () => Plugin[];
  loadPluginConfig: () => PluginConfig[];
  savePluginConfig: (configs: PluginConfig[]) => void;
  addListener: (callback: () => void) => void;
  removeListener: (callback: () => void) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export interface PluginContext {
  navigate: (path: string) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  getConfig: (key: string) => any;
  setConfig: (key: string, value: any) => void;
}