const fs = require('fs');
const path = require('path');

// 读取外部插件的plugin.json文件
const pluginJsonPath = path.join(__dirname, 'myplugin', 'external-memo-plugin', 'plugin.json');

try {
  const pluginData = JSON.parse(fs.readFileSync(pluginJsonPath, 'utf8'));
  console.log('读取插件配置成功:', pluginData.name);
  
  // 模拟安装过程
  console.log('正在安装插件...');
  console.log('插件ID:', pluginData.id);
  console.log('插件名称:', pluginData.name);
  console.log('插件版本:', pluginData.version);
  console.log('插件描述:', pluginData.description);
  console.log('入口文件:', pluginData.entry);
  
  // 检查入口文件是否存在
  const entryPath = path.join(__dirname, 'myplugin', 'external-memo-plugin', pluginData.entry);
  if (fs.existsSync(entryPath)) {
    console.log('入口文件存在:', entryPath);
  } else {
    console.error('入口文件不存在:', entryPath);
    console.log('请先运行构建命令: cd myplugin/external-memo-plugin && npm run build');
  }
  
  console.log('\n安装说明:');
  console.log('1. 确保插件已构建: cd myplugin/external-memo-plugin && npm run build');
  console.log('2. 在应用中打开插件管理器');
  console.log('3. 点击"从文件安装"按钮');
  console.log('4. 选择文件: myplugin/external-memo-plugin/plugin.json');
  console.log('5. 安装完成后，重启应用以加载插件');
  
} catch (error) {
  console.error('读取插件配置失败:', error.message);
}