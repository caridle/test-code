const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 开始构建备忘录外部插件...');

try {
  // 1. 清理旧的构建文件
  console.log('🧹 清理旧的构建文件...');
  if (fs.existsSync('dist')) {
    fs.rmSync('dist', { recursive: true, force: true });
  }
  
  // 2. 创建dist目录
  console.log('📁 创建构建目录...');
  fs.mkdirSync('dist', { recursive: true });
  
  // 3. 构建TypeScript
  console.log('🔨 编译TypeScript...');
  execSync('npx tsc', { stdio: 'inherit' });
  
  // 4. 复制plugin.json到dist目录
  console.log('📋 复制配置文件...');
  fs.copyFileSync('plugin.json', 'dist/plugin.json');
  
  // 5. 复制assets目录到dist目录
  console.log('🎨 复制资源文件...');
  if (fs.existsSync('assets')) {
    fs.cpSync('assets', 'dist/assets', { recursive: true });
  }
  
  // 6. 创建package.json用于发布
  console.log('📦 创建发布包配置...');
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const publishPackageJson = {
    name: packageJson.name,
    version: packageJson.version,
    description: packageJson.description,
    main: 'index.js',
    types: 'index.d.ts',
    author: packageJson.author,
    homepage: packageJson.homepage,
    peerDependencies: packageJson.peerDependencies
  };
  fs.writeFileSync('dist/package.json', JSON.stringify(publishPackageJson, null, 2));
  
  // 7. 创建README.md副本
  console.log('📖 复制说明文档...');
  fs.copyFileSync('README.md', 'dist/README.md');
  
  console.log('✅ 构建完成！');
  console.log('📂 构建文件位于: ./dist/');
  console.log('📦 发布文件:');
  console.log('   - dist/index.js');
  console.log('   - dist/index.d.ts');
  console.log('   - dist/plugin.json');
  console.log('   - dist/assets/icon.png');
  console.log('   - dist/package.json');
  console.log('   - dist/README.md');
  
} catch (error) {
  console.error('❌ 构建失败:', error.message);
  process.exit(1);
}

console.log('\n🎉 备忘录外部插件构建成功！');