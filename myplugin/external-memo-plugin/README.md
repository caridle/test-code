# 备忘录外部插件

一个简单易用的备忘录外部插件，支持创建、编辑、删除和查看备忘录。

## 功能特性

- ✅ 创建、编辑、删除备忘录
- ✅ 本地存储数据持久化
- ✅ 自动保存功能
- ✅ 深色/浅色主题切换
- ✅ 响应式设计
- ✅ 配置管理
- ✅ 插件信息展示

## 技术栈

- React 18+
- TypeScript
- localStorage
- CSS3

## 项目结构

```
external-memo-plugin/
├── package.json          # 项目配置
├── plugin.json           # 插件配置
├── tsconfig.json         # TypeScript配置
├── index.ts             # 插件主文件
├── assets/
│   └── icon.png         # 插件图标
├── dist/                 # 构建输出目录
│   ├── index.js         # 编译后的JavaScript
│   └── index.d.ts       # 类型定义文件
└── README.md            # 说明文档
```

## 安装使用

### 1. 构建插件

```bash
# 安装依赖
npm install

# 构建插件
npm run build
```

### 2. 安装到主应用

构建完成后，将 `dist/index.js` 和 `plugin.json` 文件打包成zip文件，然后通过主应用的插件管理界面上传安装。

### 3. 使用插件

1. 在主应用中启用备忘录插件
2. 点击插件菜单打开备忘录界面
3. 创建、编辑、删除备忘录
4. 在配置面板中调整插件设置

## 配置选项

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| autoSave | boolean | true | 是否启用自动保存 |
| maxMemos | number | 100 | 最大备忘录数量 |
| theme | 'light' \| 'dark' | 'light' | 主题模式 |

## 开发指南

### 本地开发

```bash
# 安装依赖
npm install

# 开发模式（监听文件变化）
npm run dev

# 构建生产版本
npm run build
```

### 插件开发规范

1. **唯一ID**: 确保插件ID是唯一的，避免冲突
2. **权限声明**: 在 `plugin.json` 中正确声明所需权限
3. **版本管理**: 使用语义化版本控制（SemVer）
4. **错误处理**: 在插件组件中添加适当的错误处理
5. **样式隔离**: 使用CSS类名避免样式冲突

### 插件接口

```typescript
interface Memo {
  id: string;           // 备忘录唯一标识
  title: string;        // 标题
  content: string;      // 内容
  createdAt: string;    // 创建时间
  updatedAt: string;    // 更新时间
}

interface MemoPluginConfig {
  autoSave: boolean;    // 自动保存
  maxMemos: number;     // 最大数量
  theme: 'light' | 'dark'; // 主题
}
```

## 发布插件

### 1. 版本管理

```bash
# 更新版本号
npm version patch  # 或 minor/major

# 构建插件
npm run build
```

### 2. 打包发布

将以下文件打包成zip文件：
- `dist/index.js`
- `dist/index.d.ts`
- `plugin.json`
- `assets/icon.png`

### 3. 发布到插件市场

将打包好的zip文件上传到插件市场，填写插件信息：
- 插件名称：备忘录插件
- 插件描述：一个简单易用的备忘录外部插件
- 插件版本：当前版本号
- 插件作者：插件开发者
- 插件标签：备忘录、笔记、工具

## 常见问题

### Q: 插件无法加载？
A: 检查 `plugin.json` 文件格式是否正确，确保所有必需字段都已填写。

### Q: 备忘录数据丢失？
A: 确保浏览器支持localStorage，并且没有清除浏览器数据。

### Q: 自动保存不工作？
A: 检查配置中是否启用了自动保存功能。

### Q: 插件样式冲突？
A: 检查CSS类名是否与其他插件冲突，建议使用唯一的前缀。

### Q: 动态导入路径配置问题？
A: 由于此插件位于项目根目录的 `myplugin/external-memo-plugin` 目录中，主应用需要正确配置动态导入路径。在 `src/plugins/registry.ts` 中，应使用相对路径：

```typescript
// 正确的路径配置
const pluginModule = await import('../../myplugin/external-memo-plugin/dist/index.js');
```

路径说明：
- 从 `src/plugins/registry.ts` 开始
- 使用 `../../../` 向上导航到项目根目录
- 然后进入 `myplugin/external-memo-plugin/dist/index.js`

避免使用 `@/` 别名路径，因为它可能无法正确解析项目根目录外部的文件。

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！

## 联系方式

- 作者：插件开发者
- 邮箱：developer@example.com
- 主页：https://github.com/developer/external-memo-plugin