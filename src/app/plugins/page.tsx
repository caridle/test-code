'use client';

import { useState, useEffect } from 'react';
import { usePluginManager } from '@/lib/plugin-system/plugin-manager';
import { Plugin } from '@/lib/plugin-system/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PuzzleIcon, SettingsIcon, PlusIcon, UploadIcon, FileIcon } from 'lucide-react';

export default function PluginsPage() {
  const pluginManager = usePluginManager();
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [enabledPlugins, setEnabledPlugins] = useState<Plugin[]>([]);
  const [isInstallDialogOpen, setIsInstallDialogOpen] = useState(false);
  const [installMethod, setInstallMethod] = useState<'file' | 'url'>('file');
  const [pluginUrl, setPluginUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    // 获取所有插件
    const updatePlugins = () => {
    const allPlugins = pluginManager.getAllPlugins();
    setPlugins(allPlugins);
    setEnabledPlugins(allPlugins.filter(p => p.enabled));
    console.log('插件列表已更新，插件数量:', allPlugins.length);
    console.log('插件管理器实例:', pluginManager);
    console.log('所有插件详情:', allPlugins);
  };
    
    // 立即更新一次
    updatePlugins();
    
    // 设置轮询，确保插件注册后能正确显示
    const interval = setInterval(() => {
      const currentPlugins = pluginManager.getAllPlugins();
      if (currentPlugins.length !== plugins.length) {
        updatePlugins();
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [pluginManager, plugins.length]);

  const togglePlugin = (pluginId: string) => {
    const plugin = pluginManager.getPlugin(pluginId);
    if (plugin) {
      if (plugin.enabled) {
        pluginManager.disablePlugin(pluginId);
      } else {
        pluginManager.enablePlugin(pluginId);
      }
      // 刷新插件列表
      setPlugins([...pluginManager.getAllPlugins()]);
      setEnabledPlugins(pluginManager.getEnabledPlugins());
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const installPluginFromFile = async () => {
    if (!selectedFile) return;

    try {
      const fileContent = await selectedFile.text();
      // 这里应该有更复杂的插件解析逻辑
      // 简化版本：假设文件内容是插件配置的JSON
      const pluginConfig = JSON.parse(fileContent);
      
      // 创建一个简单的插件对象
      const newPlugin: Plugin = {
        id: pluginConfig.id || `plugin-${Date.now()}`,
        name: pluginConfig.name || '未命名插件',
        description: pluginConfig.description || '无描述',
        version: pluginConfig.version || '1.0.0',
        enabled: true,
        config: pluginConfig.config || {},
        component: () => (
          <div className="p-6">
            <h3 className="text-lg font-semibold">{pluginConfig.name || '未命名插件'}</h3>
            <p className="text-gray-600">{pluginConfig.description || '无描述'}</p>
            <p className="text-sm text-gray-500 mt-2">这是一个通过文件安装的插件</p>
          </div>
        )
      };

      pluginManager.registerPlugin(newPlugin);
      setPlugins([...pluginManager.getAllPlugins()]);
      setEnabledPlugins(pluginManager.getEnabledPlugins());
      setIsInstallDialogOpen(false);
      setSelectedFile(null);
      
      alert('插件安装成功！');
    } catch (error) {
      console.error('插件安装失败:', error);
      alert('插件安装失败：' + (error as Error).message);
    }
  };

  const installPluginFromUrl = async () => {
    if (!pluginUrl.trim()) return;

    try {
      const response = await fetch(pluginUrl);
      const pluginConfig = await response.json();
      
      // 创建一个简单的插件对象
      const newPlugin: Plugin = {
        id: pluginConfig.id || `plugin-${Date.now()}`,
        name: pluginConfig.name || '未命名插件',
        description: pluginConfig.description || '无描述',
        version: pluginConfig.version || '1.0.0',
        enabled: true,
        config: pluginConfig.config || {},
        component: () => (
          <div className="p-6">
            <h3 className="text-lg font-semibold">{pluginConfig.name || '未命名插件'}</h3>
            <p className="text-gray-600">{pluginConfig.description || '无描述'}</p>
            <p className="text-sm text-gray-500 mt-2">这是一个通过URL安装的插件</p>
          </div>
        )
      };

      pluginManager.registerPlugin(newPlugin);
      setPlugins([...pluginManager.getAllPlugins()]);
      setEnabledPlugins(pluginManager.getEnabledPlugins());
      setIsInstallDialogOpen(false);
      setPluginUrl('');
      
      alert('插件安装成功！');
    } catch (error) {
      console.error('插件安装失败:', error);
      alert('插件安装失败：' + (error as Error).message);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">插件管理</h1>
          <p className="text-muted-foreground">
            管理您的应用程序插件，启用或禁用功能模块
          </p>
        </div>
        <Dialog open={isInstallDialogOpen} onOpenChange={setIsInstallDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusIcon className="w-4 h-4 mr-2" />
              安装插件
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>安装新插件</DialogTitle>
              <DialogDescription>
                选择安装方式来添加新的插件到系统中
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="flex space-x-4 mb-4">
                <Button
                  variant={installMethod === 'file' ? 'default' : 'outline'}
                  onClick={() => setInstallMethod('file')}
                  className="flex-1"
                >
                  <FileIcon className="w-4 h-4 mr-2" />
                  文件上传
                </Button>
                <Button
                  variant={installMethod === 'url' ? 'default' : 'outline'}
                  onClick={() => setInstallMethod('url')}
                  className="flex-1"
                >
                  <UploadIcon className="w-4 h-4 mr-2" />
                  URL安装
                </Button>
              </div>
              
              {installMethod === 'file' ? (
                <div className="space-y-4">
                  <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="pluginFile">选择插件文件</Label>
                    <Input
                      id="pluginFile"
                      type="file"
                      accept=".json,.js,.ts"
                      onChange={handleFileSelect}
                    />
                    {selectedFile && (
                      <p className="text-sm text-gray-600">
                        已选择: {selectedFile.name}
                      </p>
                    )}
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setIsInstallDialogOpen(false)}>
                      取消
                    </Button>
                    <Button onClick={installPluginFromFile} disabled={!selectedFile}>
                      安装
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="pluginUrl">插件URL</Label>
                    <Input
                      id="pluginUrl"
                      type="url"
                      placeholder="https://example.com/plugin.json"
                      value={pluginUrl}
                      onChange={(e) => setPluginUrl(e.target.value)}
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setIsInstallDialogOpen(false)}>
                      取消
                    </Button>
                    <Button onClick={installPluginFromUrl} disabled={!pluginUrl.trim()}>
                      安装
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* 统计信息 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总插件数</CardTitle>
            <PuzzleIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{plugins.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">已启用</CardTitle>
            <SettingsIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enabledPlugins.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">已禁用</CardTitle>
            <SettingsIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{plugins.length - enabledPlugins.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">系统状态</CardTitle>
            <SettingsIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <Badge variant="outline" className="bg-green-50 text-green-700">
                正常
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 插件列表 */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">插件列表</h2>
        
        {plugins.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <PuzzleIcon className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">暂无插件</h3>
              <p className="text-muted-foreground text-center mb-4">
                您还没有安装任何插件。点击上方按钮安装新插件。
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {plugins.map((plugin) => (
              <Card key={plugin.id} className="transition-all hover:shadow-md">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {plugin.icon || <PuzzleIcon className="w-5 h-5" />}
                      <CardTitle className="text-lg">{plugin.name}</CardTitle>
                    </div>
                    <Switch
                      checked={plugin.enabled}
                      onCheckedChange={() => togglePlugin(plugin.id)}
                    />
                  </div>
                  <CardDescription>{plugin.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>版本: {plugin.version}</span>
                    <Badge variant={plugin.enabled ? "default" : "secondary"}>
                      {plugin.enabled ? "已启用" : "已禁用"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* 开发者信息 */}
      <Card>
        <CardHeader>
          <CardTitle>开发新插件</CardTitle>
          <CardDescription>
            了解如何为这个应用程序开发自定义插件
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p>
              插件系统允许您扩展应用程序的功能。每个插件都可以：
            </p>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>在导航菜单中显示自己的菜单项</li>
              <li>在主内容区域显示自定义内容</li>
              <li>访问应用程序的上下文和API</li>
              <li>保存和加载配置</li>
              <li>与其他插件交互</li>
            </ul>
            <p>
              查看文档了解如何开发您的第一个插件。
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}