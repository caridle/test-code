import { NextResponse } from 'next/server';

// 可用插件列表
const availablePlugins = [
  {
    id: 'ai-chat-plugin',
    name: 'AI聊天助手',
    description: '一个智能AI聊天插件，支持与AI助手进行对话',
    version: '1.0.0',
    author: 'Plugin Developer',
    category: 'productivity',
    rating: 4.5,
    downloads: 1250,
    tags: ['ai', 'chat', 'assistant'],
    featured: true,
    installUrl: '/api/plugins/ai-chat-plugin',
    homepage: 'https://github.com/example/ai-chat-plugin'
  },
  {
    id: 'code-editor-plugin',
    name: '代码编辑器',
    description: '一个功能强大的在线代码编辑器插件',
    version: '2.1.0',
    author: 'Code Team',
    category: 'development',
    rating: 4.8,
    downloads: 3420,
    tags: ['code', 'editor', 'development'],
    featured: true,
    installUrl: '/api/plugins/code-editor-plugin',
    homepage: 'https://github.com/example/code-editor-plugin'
  },
  {
    id: 'weather-widget',
    name: '天气小部件',
    description: '显示当前天气和天气预报的小部件',
    version: '1.2.0',
    author: 'Weather Inc',
    category: 'lifestyle',
    rating: 4.2,
    downloads: 890,
    tags: ['weather', 'widget', 'forecast'],
    featured: false,
    installUrl: '/api/plugins/weather-widget',
    homepage: 'https://github.com/example/weather-widget'
  }
];

export async function GET() {
  try {
    // 返回所有可用插件
    return NextResponse.json({
      plugins: availablePlugins,
      total: availablePlugins.length,
      featured: availablePlugins.filter(p => p.featured)
    });
  } catch (error) {
    console.error('Error fetching plugins:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { query, category, tags } = body;
    
    let filteredPlugins = availablePlugins;
    
    // 按名称或描述搜索
    if (query) {
      const searchQuery = query.toLowerCase();
      filteredPlugins = filteredPlugins.filter(plugin => 
        plugin.name.toLowerCase().includes(searchQuery) ||
        plugin.description.toLowerCase().includes(searchQuery)
      );
    }
    
    // 按类别筛选
    if (category) {
      filteredPlugins = filteredPlugins.filter(plugin => 
        plugin.category === category
      );
    }
    
    // 按标签筛选
    if (tags && Array.isArray(tags)) {
      filteredPlugins = filteredPlugins.filter(plugin => 
        tags.some((tag: string) => plugin.tags.includes(tag))
      );
    }
    
    return NextResponse.json({
      plugins: filteredPlugins,
      total: filteredPlugins.length,
      query,
      category,
      tags
    });
  } catch (error) {
    console.error('Error searching plugins:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}