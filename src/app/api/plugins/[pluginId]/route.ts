import { NextRequest, NextResponse } from 'next/server';

// 模拟插件数据库
const pluginDatabase = {
  'ai-chat-plugin': {
    id: 'ai-chat-plugin',
    name: 'AI聊天助手',
    description: '一个智能AI聊天插件，支持与AI助手进行对话',
    version: '1.0.0',
    author: 'Plugin Developer',
    homepage: 'https://github.com/example/ai-chat-plugin',
    repository: 'https://github.com/example/ai-chat-plugin',
    keywords: ['ai', 'chat', 'assistant', 'conversation'],
    category: 'productivity',
    dependencies: {
      'react': '>=18.0.0',
      'lucide-react': '>=0.263.0'
    },
    config: {
      maxMessages: 100,
      autoSave: true,
      supportedAIServices: ['openai', 'claude', 'gemini']
    },
    permissions: ['storage', 'network'],
    entry: 'index.tsx',
    minAppVersion: '1.0.0',
    downloadUrl: '/api/plugins/ai-chat-plugin/download',
    installUrl: '/api/plugins/ai-chat-plugin'
  }
};

export async function GET(
  request: NextRequest,
  { params }: { params: { pluginId: string } }
) {
  try {
    const { pluginId } = params;
    
    // 查找插件
    const plugin = pluginDatabase[pluginId as keyof typeof pluginDatabase];
    
    if (!plugin) {
      return NextResponse.json(
        { error: 'Plugin not found' },
        { status: 404 }
      );
    }
    
    // 返回插件信息
    return NextResponse.json(plugin);
  } catch (error) {
    console.error('Error fetching plugin:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { pluginId: string } }
) {
  try {
    const { pluginId } = params;
    const body = await request.json();
    
    // 这里可以处理插件的安装请求
    // 例如验证购买、记录安装统计等
    
    console.log('Install request for plugin:', pluginId, body);
    
    return NextResponse.json({
      success: true,
      message: 'Plugin installation initiated',
      pluginId
    });
  } catch (error) {
    console.error('Error installing plugin:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}