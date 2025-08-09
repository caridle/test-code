# 插件开发指南

这个项目支持插件系统，允许开发者扩展应用程序的功能。插件分为内部插件和外部插件两种类型。

## 插件类型

### 1. 内部插件
- 直接集成到项目源码中的插件
- 位于 `src/plugins/` 目录下
- 随应用一起构建和部署
- 适用于核心功能插件

### 2. 外部插件
- 独立于主应用开发的插件
- 可以动态加载和卸载
- 通过插件市场或URL安装
- 适用于第三方开发者

## 内部插件开发

### 基本结构

内部插件通常包含以下部分：

```typescript
import { Plugin } from '@/lib/plugin-system/types';
import React from 'react';

// 插件组件
const MyPluginComponent: React.FC<{ context: any }> = ({ context }) => {
  return (
    <div>
      <h1>我的插件</h1>
      {/* 插件内容 */}
    </div>
  );
};

// 插件定义
export const myPlugin: Plugin = {
  id: 'my-plugin',
  name: '我的插件',
  description: '这是一个示例插件',
  version: '1.0.0',
  icon: <IconComponent />,
  component: MyPluginComponent,
  enabled: true,
  config: {
    // 插件配置
  }
};

export default MyPluginComponent;
```

## 插件接口

```typescript
interface Plugin {
  id: string;                    // 插件唯一标识符
  name: string;                  // 插件名称（显示在菜单中）
  description: string;           // 插件描述
  version: string;               // 插件版本
  icon?: React.ReactNode;        // 插件图标（可选）
  component: React.ComponentType<any>; // 插件组件
  enabled: boolean;              // 是否启用
  config?: Record<string, any>;  // 插件配置（可选）
  permissions?: string[];        // 插件权限（可选）
  dependencies?: string[];      // 依赖项（可选）
  author?: string;              // 作者信息（可选）
  homepage?: string;            // 主页链接（可选）
}
```

## 插件上下文

插件组件会接收一个 `context` 对象，包含以下方法：

```typescript
interface PluginContext {
  navigate: (path: string) => void;           // 导航到指定路径
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void; // 显示提示消息
  getConfig: (key: string) => any;            // 获取配置
  setConfig: (key: string, value: any) => void; // 设置配置
}
```

## 内部插件注册

### 1. 在 registry.ts 中注册

在 `src/plugins/registry.ts` 中添加插件：

```typescript
import { myPlugin } from './my-plugin';

export const builtinPlugins: Plugin[] = [
  // 其他插件...
  myPlugin,
];
```

### 2. 自动注册

插件系统会自动扫描 `src/plugins/` 目录下的所有插件并注册。

## 外部插件开发

### 外部插件结构

外部插件是一个独立的npm包或独立的JavaScript文件：

```
my-external-plugin/
├── package.json
├── index.ts
├── plugin.json
├── dist/
│   ├── index.js
│   └── index.js.map
└── assets/
    └── icon.png
```

### package.json 配置

```json
{
  "name": "my-external-plugin",
  "version": "1.0.0",
  "description": "我的外部插件",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "peerDependencies": {
    "react": ">=16.8.0",
    "react-dom": ">=16.8.0"
  },
  "devDependencies": {
    "@types/react": "^18.0.0",
    "typescript": "^4.0.0"
  }
}
```

### plugin.json 配置

```json
{
  "id": "my-external-plugin",
  "name": "我的外部插件",
  "description": "这是一个外部插件示例",
  "version": "1.0.0",
  "author": "开发者名称",
  "homepage": "https://github.com/developer/my-external-plugin",
  "icon": "./assets/icon.png",
  "permissions": ["storage", "network"],
  "dependencies": [],
  "entry": "dist/index.js"
}
```

### 外部插件实现

```typescript
// index.ts
import React from 'react';

// 插件组件
const ExternalPluginComponent: React.FC<{ context: any }> = ({ context }) => {
  const [data, setData] = React.useState('');

  React.useEffect(() => {
    // 插件初始化逻辑
    context.showToast('外部插件已加载', 'success');
  }, [context]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">外部插件</h2>
      <p>这是一个外部插件的示例</p>
    </div>
  );
};

// 导出插件
export default {
  id: 'my-external-plugin',
  name: '我的外部插件',
  description: '外部插件示例',
  version: '1.0.0',
  component: ExternalPluginComponent,
  enabled: true
};
```

### 外部插件打包

```bash
# 安装依赖
npm install

# 构建插件
npm run build

# 生成的文件在 dist/ 目录下
```

### 外部插件安装方式

#### 1. 通过文件上传安装

用户可以通过插件管理界面上传打包好的插件文件（.zip格式）。

#### 2. 通过URL安装

用户可以输入插件的下载URL进行安装：

```typescript
// 安装插件示例
async function installPluginFromUrl(url: string) {
  try {
    const response = await fetch(url);
    const pluginData = await response.json();
    
    // 验证插件数据
    if (validatePlugin(pluginData)) {
      await pluginManager.installPlugin(pluginData);
      context.showToast('插件安装成功', 'success');
    }
  } catch (error) {
    context.showToast('插件安装失败', 'error');
  }
}
```

#### 3. 通过npm包安装

```typescript
// 从npm安装插件
async function installNpmPlugin(packageName: string) {
  try {
    // 动态导入npm包
    const pluginModule = await import(packageName);
    const plugin = pluginModule.default;
    
    await pluginManager.installPlugin(plugin);
    context.showToast('插件安装成功', 'success');
  } catch (error) {
    context.showToast('插件安装失败', 'error');
  }
}
```

## 插件管理

### 启用/禁用插件

```typescript
import { usePluginManager } from '@/lib/plugin-system/plugin-manager';

function MyComponent() {
  const pluginManager = usePluginManager();
  
  // 启用插件
  pluginManager.enablePlugin('plugin-id');
  
  // 禁用插件
  pluginManager.disablePlugin('plugin-id');
  
  // 获取插件
  const plugin = pluginManager.getPlugin('plugin-id');
  
  // 获取所有启用的插件
  const enabledPlugins = pluginManager.getEnabledPlugins();
  
  // 获取所有插件（包括禁用的）
  const allPlugins = pluginManager.getAllPlugins();
  
  // 检查插件是否启用
  const isEnabled = pluginManager.isPluginEnabled('plugin-id');
}
```

### 插件生命周期管理

```typescript
// 安装插件
async function installPlugin(pluginData: any) {
  await pluginManager.installPlugin(pluginData);
}

// 卸载插件
async function uninstallPlugin(pluginId: string) {
  await pluginManager.uninstallPlugin(pluginId);
}

// 更新插件
async function updatePlugin(pluginId: string, newVersion: string) {
  await pluginManager.updatePlugin(pluginId, newVersion);
}

// 获取插件信息
const pluginInfo = pluginManager.getPluginInfo('plugin-id');
```

## 插件配置

插件可以保存和加载配置：

```typescript
// 在插件组件中
const MyPluginComponent: React.FC<{ context: any }> = ({ context }) => {
  const [config, setConfig] = useState({});
  
  useEffect(() => {
    // 加载配置
    const savedConfig = context.getConfig('my-plugin-config');
    if (savedConfig) {
      setConfig(savedConfig);
    }
  }, [context]);
  
  const saveConfig = (newConfig: any) => {
    context.setConfig('my-plugin-config', newConfig);
    setConfig(newConfig);
  };
  
  // 重置配置
  const resetConfig = () => {
    context.setConfig('my-plugin-config', {});
    setConfig({});
  };
  
  return (
    <div>
      {/* 使用配置 */}
      <button onClick={() => saveConfig({ key: 'value' })}>
        保存配置
      </button>
      <button onClick={resetConfig}>
        重置配置
      </button>
    </div>
  );
};
```

### 配置验证

```typescript
// 定义配置模式
const configSchema = {
  apiKey: { type: 'string', required: true },
  timeout: { type: 'number', default: 5000 },
  enabled: { type: 'boolean', default: true }
};

// 验证配置
function validateConfig(config: any) {
  for (const [key, schema] of Object.entries(configSchema)) {
    if (schema.required && !config[key]) {
      throw new Error(`配置项 ${key} 是必需的`);
    }
    
    if (config[key] && typeof config[key] !== schema.type) {
      throw new Error(`配置项 ${key} 必须是 ${schema.type} 类型`);
    }
  }
  
  return true;
}
```

## 最佳实践

### 内部插件最佳实践
1. **唯一ID**: 确保插件ID是唯一的，避免冲突
2. **错误处理**: 在插件组件中添加适当的错误处理
3. **性能优化**: 避免在插件中进行重型计算
4. **样式隔离**: 使用CSS模块或styled-components避免样式冲突
5. **响应式设计**: 确保插件在不同屏幕尺寸下正常显示

### 外部插件最佳实践
1. **版本管理**: 使用语义化版本控制（SemVer）
2. **依赖管理**: 明确声明依赖项，避免版本冲突
3. **安全考虑**: 验证外部插件的安全性，避免恶意代码
4. **性能监控**: 添加性能监控和错误上报
5. **向后兼容**: 保持API的向后兼容性

### 插件开发规范
1. **命名规范**: 使用小写字母和连字符命名插件ID
2. **文件结构**: 遵循统一的文件结构规范
3. **代码风格**: 使用ESLint和Prettier保持代码风格一致
4. **测试覆盖**: 编写单元测试和集成测试
5. **文档完整**: 提供详细的开发文档和使用说明

## 示例插件

### 内部插件示例
查看 `src/plugins/example-plugin/` 目录中的示例插件，了解完整的插件实现。

### 外部插件示例
```typescript
// 外部插件完整示例
import React, { useState, useEffect } from 'react';

interface ExternalPluginConfig {
  apiKey: string;
  timeout: number;
  enabled: boolean;
}

const ExternalPluginExample: React.FC<{ context: any }> = ({ context }) => {
  const [config, setConfig] = useState<ExternalPluginConfig>({
    apiKey: '',
    timeout: 5000,
    enabled: true
  });
  
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  
  useEffect(() => {
    // 加载保存的配置
    const savedConfig = context.getConfig('external-plugin-config');
    if (savedConfig) {
      setConfig(savedConfig);
    }
  }, [context]);
  
  const fetchData = async () => {
    if (!config.apiKey || !config.enabled) return;
    
    try {
      setLoading(true);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      setData({ message: '数据获取成功', timestamp: Date.now() });
      context.showToast('数据获取成功', 'success');
    } catch (error) {
      context.showToast('数据获取失败', 'error');
    } finally {
      setLoading(false);
    }
  };
  
  const saveConfig = (newConfig: ExternalPluginConfig) => {
    context.setConfig('external-plugin-config', newConfig);
    setConfig(newConfig);
    context.showToast('配置已保存', 'success');
  };
  
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-4">外部插件示例</h2>
        <p className="text-gray-600">这是一个完整的外部插件实现示例</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 配置面板 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">配置</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">API Key</label>
              <input
                type="text"
                value={config.apiKey}
                onChange={(e) => setConfig({...config, apiKey: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="输入API Key"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">超时时间 (ms)</label>
              <input
                type="number"
                value={config.timeout}
                onChange={(e) => setConfig({...config, timeout: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                min="1000"
                max="30000"
              />
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={config.enabled}
                onChange={(e) => setConfig({...config, enabled: e.target.checked})}
                className="mr-2"
              />
              <label className="text-sm font-medium">启用插件</label>
            </div>
            
            <button
              onClick={() => saveConfig(config)}
              className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600"
            >
              保存配置
            </button>
          </div>
        </div>
        
        {/* 功能面板 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">功能</h3>
          
          <div className="space-y-4">
            <button
              onClick={fetchData}
              disabled={loading || !config.enabled}
              className={`w-full py-2 px-4 rounded-md ${
                loading || !config.enabled 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {loading ? '加载中...' : '获取数据'}
            </button>
            
            {data && (
              <div className="mt-4 p-4 bg-gray-50 rounded-md">
                <h4 className="font-medium mb-2">获取的数据：</h4>
                <pre className="text-sm text-gray-600 overflow-x-auto">
                  {JSON.stringify(data, null, 2)}
                </pre>
              </div>
            )}
            
            <div className="mt-4 p-4 bg-blue-50 rounded-md">
              <h4 className="font-medium mb-2">插件信息：</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• 插件ID: external-plugin-example</li>
                <li>• 版本: 1.0.0</li>
                <li>• 状态: {config.enabled ? '已启用' : '已禁用'}</li>
                <li>• 配置: {Object.keys(config).length} 项</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 导出插件
export default {
  id: 'external-plugin-example',
  name: '外部插件示例',
  description: '完整的外部插件实现示例',
  version: '1.0.0',
  component: ExternalPluginExample,
  enabled: true,
  permissions: ['storage', 'network'],
  author: '插件开发者',
  homepage: 'https://github.com/developer/external-plugin-example'
};
```

## 调试插件

### 内部插件调试
1. 在开发模式下，插件会自动热重载
2. 使用浏览器开发者工具调试插件组件
3. 检查控制台日志以获取插件加载错误信息
4. 使用React Developer Tools检查组件状态

### 外部插件调试
1. 使用独立的开发环境调试外部插件
2. 在插件中添加调试日志：
   ```typescript
   console.log('[Plugin Debug]', { action: 'load', timestamp: Date.now() });
   ```
3. 使用浏览器扩展或工具模拟插件加载环境
4. 测试插件的安装、卸载和更新流程

### 调试工具
```typescript
// 插件调试工具
const PluginDebugger = {
  log: (message: string, data?: any) => {
    console.log(`[Plugin Debug] ${message}`, data || '');
  },
  
  error: (message: string, error?: any) => {
    console.error(`[Plugin Error] ${message}`, error || '');
  },
  
  performance: {
    start: (label: string) => {
      console.time(`[Plugin Performance] ${label}`);
    },
    
    end: (label: string) => {
      console.timeEnd(`[Plugin Performance] ${label}`);
    }
  }
};

// 在插件中使用
const MyPluginComponent: React.FC<{ context: any }> = ({ context }) => {
  useEffect(() => {
    PluginDebugger.log('插件组件已挂载');
    
    return () => {
      PluginDebugger.log('插件组件已卸载');
    };
  }, []);
  
  return <div>插件内容</div>;
};
```

## 发布插件

### 内部插件发布
1. 确保插件经过充分测试
2. 更新插件版本号
3. 编写插件文档
4. 提交代码到主仓库
5. 通过CI/CD流程自动部署

### 外部插件发布
#### 1. 准备发布
```bash
# 更新版本号
npm version patch  # 或 minor/major

# 构建插件
npm run build

# 运行测试
npm test
```

#### 2. 发布到npm
```bash
# 登录npm
npm login

# 发布包
npm publish
```

#### 3. 创建插件市场条目
```json
// plugin-marketplace.json
{
  "id": "my-external-plugin",
  "name": "我的外部插件",
  "description": "插件描述",
  "version": "1.0.0",
  "author": "开发者名称",
  "repository": "https://github.com/developer/my-external-plugin",
  "homepage": "https://github.com/developer/my-external-plugin#readme",
  "downloads": 0,
  "rating": 0,
  "tags": ["utility", "productivity"],
  "category": "工具",
  "publishedAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

#### 4. 版本管理
```json
// 版本兼容性
{
  "engines": {
    "plugin-system": ">=1.0.0 <2.0.0"
  },
  "peerDependencies": {
    "react": ">=16.8.0",
    "react-dom": ">=16.8.0"
  }
}
```

#### 5. 持续集成
```yaml
# .github/workflows/publish.yml
name: Publish Plugin

on:
  release:
    types: [published]

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
          registry-url: 'https://registry.npmjs.org'
      - run: npm ci
      - run: npm run build
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

## 常见问题

### 内部插件问题

#### Q: 插件不显示在菜单中？
A: 检查插件是否已启用，以及插件ID是否正确。同时检查 `src/plugins/registry.ts` 中是否正确注册了插件。

#### Q: 插件组件无法加载？
A: 检查组件导出是否正确，以及依赖项是否已安装。查看浏览器控制台是否有错误信息。

#### Q: 插件配置不保存？
A: 确保使用正确的配置键名，并且调用了保存方法。检查 `context.setConfig` 是否被正确调用。

### 外部插件问题

#### Q: 外部插件无法安装？
A: 检查插件包结构是否正确，`plugin.json` 文件是否存在且格式正确。检查网络连接和下载URL。

#### Q: 外部插件加载失败？
A: 检查插件的依赖项是否满足，版本是否兼容。查看浏览器控制台的具体错误信息。

#### Q: 外部插件权限被拒绝？
A: 检查 `plugin.json` 中声明的权限是否正确，用户是否已授予相应权限。

#### Q: 外部插件更新失败？
A: 检查新版本是否与当前系统兼容，是否有版本冲突。查看更新日志了解变更内容。

#### Q: 外部插件动态导入路径配置错误？
A: 外部插件的动态导入路径需要正确配置。对于位于项目根目录外部的插件（如 `myplugin/external-memo-plugin`），应使用相对路径而非绝对别名路径。例如：

**错误路径示例：**
```typescript
const pluginModule = await import('@/myplugin/external-memo-plugin/dist/index.js');
// 或者
const pluginModule = await import('../../../myplugin/external-memo-plugin/dist/index.js'); // 路径层级过多
```

**正确路径示例：**
```typescript
const pluginModule = await import('../../myplugin/external-memo-plugin/dist/index.js');
```

路径配置规则：
1. 从 `src/plugins/registry.ts` 文件位置开始计算相对路径
2. 使用 `../` 向上导航到项目根目录
3. 然后导航到插件的实际位置
4. 避免使用 TypeScript/Next.js 的路径别名（@/），因为它们可能无法正确解析项目根目录外部的文件

如果遇到模块解析错误，请检查：
- 路径是否正确指向插件的构建输出文件（通常是 `dist/index.js`）
- 插件是否已正确构建（运行 `npm run build`）
- 相对路径的计算是否从正确的基准位置开始

### 性能问题

#### Q: 插件导致应用变慢？
A: 检查插件中是否有重型计算或频繁的API调用。使用性能分析工具识别瓶颈。

#### Q: 插件内存泄漏？
A: 检查插件组件是否正确清理事件监听器和定时器。使用内存分析工具检查内存使用情况。

### 安全问题

#### Q: 插件安全性如何保证？
A: 外部插件会在沙箱环境中运行，限制访问系统资源。建议只安装来自可信来源的插件。

#### Q: 插件可以访问用户数据吗？
A: 插件只能访问其配置数据和明确授权的数据。敏感数据需要用户明确授权。

## 插件系统架构

### 核心组件

```typescript
// 插件管理器
interface PluginManager {
  // 插件注册
  registerPlugin(plugin: Plugin): void;
  unregisterPlugin(pluginId: string): void;
  
  // 插件状态管理
  enablePlugin(pluginId: string): void;
  disablePlugin(pluginId: string): void;
  isPluginEnabled(pluginId: string): boolean;
  
  // 插件查询
  getPlugin(pluginId: string): Plugin | null;
  getEnabledPlugins(): Plugin[];
  getAllPlugins(): Plugin[];
  
  // 外部插件管理
  installPlugin(pluginData: any): Promise<void>;
  uninstallPlugin(pluginId: string): Promise<void>;
  updatePlugin(pluginId: string): Promise<void>;
  
  // 配置管理
  getPluginConfig(pluginId: string): any;
  setPluginConfig(pluginId: string, config: any): void;
}

// 插件加载器
interface PluginLoader {
  loadPlugin(url: string): Promise<Plugin>;
  loadPluginFromNpm(packageName: string): Promise<Plugin>;
  validatePlugin(plugin: any): boolean;
}

// 插件沙箱
interface PluginSandbox {
  createSandbox(plugin: Plugin): Sandbox;
  executeInSandbox(code: string, sandbox: Sandbox): any;
  destroySandbox(sandbox: Sandbox): void;
}
```

### 插件生命周期

```mermaid
graph TD
    A[插件安装] --> B[插件加载]
    B --> C[插件验证]
    C --> D[插件注册]
    D --> E[插件初始化]
    E --> F[插件启用]
    F --> G[插件运行]
    G --> H[插件禁用]
    H --> I[插件卸载]
    I --> J[插件清理]
```

## 插件开发工具

### 开发环境设置
```bash
# 安装开发工具
npm install -g plugin-dev-tools

# 创建插件项目
plugin-create my-new-plugin

# 启动开发服务器
cd my-new-plugin
plugin-dev
```

### 插件测试工具
```typescript
// 插件测试示例
import { renderPlugin, fireEvent } from 'plugin-test-utils';
import MyPlugin from './my-plugin';

describe('MyPlugin', () => {
  const mockContext = {
    showToast: jest.fn(),
    getConfig: jest.fn(),
    setConfig: jest.fn(),
    navigate: jest.fn()
  };

  it('应该正确渲染插件', () => {
    const { getByText } = renderPlugin(MyPlugin, { context: mockContext });
    expect(getByText('我的插件')).toBeInTheDocument();
  });

  it('应该处理用户交互', () => {
    const { getByText } = renderPlugin(MyPlugin, { context: mockContext });
    fireEvent.click(getByText('点击按钮'));
    expect(mockContext.showToast).toHaveBeenCalledWith('按钮被点击', 'success');
  });
});
```

### 插件打包工具
```json
// plugin.config.json
{
  "entry": "src/index.ts",
  "output": "dist",
  "format": "esm",
  "external": ["react", "react-dom"],
  "plugins": [
    "@rollup/plugin-node-resolve",
    "@rollup/plugin-commonjs",
    "rollup-plugin-typescript2"
  ]
}
```

## 支持

### 官方资源
- 插件开发文档：[docs.example.com/plugins](https://docs.example.com/plugins)
- 插件API参考：[api.example.com/plugins](https://api.example.com/plugins)
- 示例插件仓库：[github.com/example/plugins](https://github.com/example/plugins)

### 社区支持
- 开发者论坛：[forum.example.com](https://forum.example.com)
- Discord社区：[discord.gg/example](https://discord.gg/example)
- Stack Overflow标签：[example-plugin](https://stackoverflow.com/questions/tagged/example-plugin)

### 联系方式
- 邮件：plugins@example.com
- GitHub Issues：[github.com/example/plugin-system/issues](https://github.com/example/plugin-system/issues)
- 技术支持：support@example.com

如果您在开发插件时遇到问题，请先查看文档和常见问题，如果仍无法解决，可以通过上述方式联系开发团队。