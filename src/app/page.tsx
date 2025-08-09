'use client';

import { SidebarProvider, Sidebar, SidebarContent, SidebarTrigger, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar"
import { HomeIcon, SettingsIcon, PuzzleIcon } from "lucide-react"
import { usePluginManager } from '@/lib/plugin-system/plugin-manager';
import { registerPlugins } from '@/plugins/registry';
import { Plugin } from '@/lib/plugin-system/types';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

// 动态导入插件管理页面
const PluginManagementPage = dynamic(() => import('./plugins/page').then(mod => mod.default), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center h-full">加载中...</div>
});

export default function Home() {
  const [pluginManager, setPluginManager] = useState<any>(null);
  const [activePlugin, setActivePlugin] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'home' | 'settings' | 'plugins'>('home');
  const [isInitialized, setIsInitialized] = useState(false);
  const [pluginUpdateTrigger, setPluginUpdateTrigger] = useState(0);

  useEffect(() => {
    // 在客户端获取插件管理器
    console.log('开始获取插件管理器');
    const manager = usePluginManager();
    setPluginManager(manager);
    
    // 初始化插件系统
    console.log('开始初始化插件系统，pluginManager:', manager);
    // 检查manager是否有实际的registerPlugin方法（空管理器的方法是空函数）
    const isRealManager = manager && manager.registerPlugin.toString() !== '() => {}';
    console.log('是否为真实的插件管理器:', isRealManager);
    
    if (isRealManager) {
      registerPlugins(manager);
      console.log('插件注册完成，插件数量:', manager.getAllPlugins().length);
      setIsInitialized(true);
    } else {
      // 等待一段时间再尝试注册插件
      const timer = setTimeout(() => {
        console.log('延迟后重新尝试注册插件');
        const updatedManager = usePluginManager();
        const isUpdatedRealManager = updatedManager && updatedManager.registerPlugin.toString() !== '() => {}';
        if (isUpdatedRealManager) {
          registerPlugins(updatedManager);
          console.log('插件注册完成，插件数量:', updatedManager.getAllPlugins().length);
          setPluginManager(updatedManager);
        }
        setIsInitialized(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const enabledPlugins = pluginManager ? pluginManager.getEnabledPlugins() : [];

  // 监听插件状态变化
  useEffect(() => {
    if (!pluginManager) return;

    const handlePluginChange = () => {
      console.log('插件状态发生变化，刷新导航菜单');
      setPluginUpdateTrigger(prev => prev + 1);
    };

    pluginManager.addListener(handlePluginChange);

    return () => {
      pluginManager.removeListener(handlePluginChange);
    };
  }, [pluginManager]);

  // 当pluginUpdateTrigger变化时，强制重新获取enabledPlugins
  const [currentEnabledPlugins, setCurrentEnabledPlugins] = useState<Plugin[]>([]);
  useEffect(() => {
    if (pluginManager) {
      setCurrentEnabledPlugins(pluginManager.getEnabledPlugins());
    }
  }, [pluginManager, pluginUpdateTrigger]);

  const renderContent = () => {
    // 如果有激活的插件，显示插件内容
    if (activePlugin && pluginManager) {
      const plugin = pluginManager.getPlugin(activePlugin);
      if (!plugin) {
        return (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-500">插件未找到</p>
            </div>
          </div>
        );
      }

      const PluginComponent = plugin.component;
      return (
        <div className="flex-1 overflow-auto">
          <PluginComponent context={pluginManager} />
        </div>
      );
    } else if (activePlugin && !pluginManager) {
      return (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500">插件管理器未初始化</p>
          </div>
        </div>
      );
    }

    // 根据activeView显示不同的内容
    switch (activeView) {
      case 'home':
        return (
          <div className="flex-1 flex flex-col items-center justify-center gap-8 p-4">
            <div className="relative w-24 h-24 md:w-32 md:h-32">
              <img
                src="/logo.svg"
                alt="Z.ai 标志"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-2">欢迎使用 Z.ai 代码脚手架</h1>
              <p className="text-gray-600">支持插件系统的现代化 Next.js 应用</p>
            </div>
          </div>
        );
      
      case 'settings':
        return (
          <div className="flex-1 flex flex-col items-center justify-center gap-8 p-4">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">设置</h1>
              <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">深色模式</span>
                    <div className="w-12 h-6 bg-gray-200 rounded-full relative">
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">通知</span>
                    <div className="w-12 h-6 bg-blue-500 rounded-full relative">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">自动保存</span>
                    <div className="w-12 h-6 bg-blue-500 rounded-full relative">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'plugins':
        return (
          <div className="flex-1 overflow-auto">
            <PluginManagementPage />
          </div>
        );
      
      default:
        return null;
    }
  };

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>正在初始化插件系统...</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex w-full min-h-screen">
        <Sidebar>
          <SidebarHeader className="border-b p-4">
            <h2 className="text-lg font-semibold">导航菜单</h2>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  onClick={() => {
                    setActiveView('home');
                    setActivePlugin(null);
                  }}
                  isActive={activeView === 'home' && !activePlugin}
                >
                  <HomeIcon />
                  <span>首页</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              
              {/* 插件菜单项 */}
              {currentEnabledPlugins.length > 0 && (
                <>
                  <div className="px-3 py-2 text-sm font-medium text-gray-500 border-t border-b">
                    插件
                  </div>
                  {currentEnabledPlugins.map((plugin) => (
                    <SidebarMenuItem key={plugin.id}>
                      <SidebarMenuButton 
                        onClick={() => {
                          setActivePlugin(plugin.id);
                          setActiveView('home'); // 重置视图状态
                        }}
                        isActive={activePlugin === plugin.id}
                      >
                        {plugin.icon || <PuzzleIcon className="w-4 h-4" />}
                        <span>{plugin.name}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </>
              )}
              
              <SidebarMenuItem>
                <SidebarMenuButton 
                  onClick={() => {
                    setActiveView('settings');
                    setActivePlugin(null);
                  }}
                  isActive={activeView === 'settings' && !activePlugin}
                >
                  <SettingsIcon />
                  <span>设置</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  onClick={() => {
                    setActiveView('plugins');
                    setActivePlugin(null);
                  }}
                  isActive={activeView === 'plugins' && !activePlugin}
                >
                  <PuzzleIcon />
                  <span>插件管理</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="border-t p-4">
            <p className="text-sm text-muted-foreground">© 2024 Z.ai</p>
          </SidebarFooter>
        </Sidebar>
        
        {renderContent()}
      </div>
    </SidebarProvider>
  )
}