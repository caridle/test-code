import React from 'react';
import { Plugin } from '@/lib/plugin-system/types';
import { MessageSquareIcon, SendIcon, BotIcon, UserIcon } from 'lucide-react';

interface AIChatPluginProps {
  context: any;
}

interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

const AIChatPluginComponent: React.FC<AIChatPluginProps> = ({ context }) => {
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [apiKey, setApiKey] = React.useState('');
  const [showSettings, setShowSettings] = React.useState(false);

  React.useEffect(() => {
    // 从配置中加载API密钥
    const savedApiKey = context.getConfig('ai-chat-api-key');
    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
    
    // 加载历史消息
    const savedMessages = context.getConfig('ai-chat-messages');
    if (savedMessages) {
      try {
        const parsedMessages = JSON.parse(savedMessages);
        setMessages(parsedMessages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        })));
      } catch (error) {
        console.error('Failed to load chat history:', error);
      }
    }
  }, [context]);

  const saveMessages = (newMessages: ChatMessage[]) => {
    context.setConfig('ai-chat-messages', JSON.stringify(newMessages));
  };

  const saveApiKey = (key: string) => {
    context.setConfig('ai-chat-api-key', key);
    setApiKey(key);
  };

  const generateAIResponse = async (userMessage: string): Promise<string> => {
    // 这里使用模拟的AI响应，实际项目中可以集成真实的AI服务
    // 如 OpenAI、Claude、Gemini 等
    
    const responses = [
      `我理解你说的是："${userMessage}"。这是一个很有趣的话题！`,
      `关于"${userMessage}"，我认为这需要从多个角度来考虑。`,
      `你提到的"${userMessage}"确实值得深入探讨。`,
      `对于"${userMessage}"，我的看法是...`,
      `"${userMessage}"这个问题很好，让我来为你解答。`
    ];
    
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;
    
    if (!apiKey) {
      context.showToast('请先设置API密钥', 'error');
      setShowSettings(true);
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputMessage.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputMessage('');
    setIsLoading(true);

    try {
      const aiResponse = await generateAIResponse(inputMessage);
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: aiResponse,
        sender: 'ai',
        timestamp: new Date()
      };

      const updatedMessages = [...newMessages, aiMessage];
      setMessages(updatedMessages);
      saveMessages(updatedMessages);
      
      context.showToast('消息发送成功', 'success');
    } catch (error) {
      context.showToast('发送消息失败，请重试', 'error');
      console.error('Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    saveMessages([]);
    context.showToast('聊天记录已清除', 'info');
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="p-6 space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <MessageSquareIcon className="w-5 h-5" />
          <h2 className="text-xl font-semibold">AI聊天助手</h2>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md"
          >
            设置
          </button>
          <button
            onClick={clearChat}
            className="px-3 py-1 text-sm bg-red-100 hover:bg-red-200 text-red-600 rounded-md"
          >
            清除
          </button>
        </div>
      </div>

      {showSettings && (
        <div className="p-4 bg-gray-50 rounded-lg space-y-3">
          <h3 className="font-medium">API设置</h3>
          <div className="flex space-x-2">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="输入AI服务API密钥"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => saveApiKey(apiKey)}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              保存
            </button>
          </div>
          <p className="text-sm text-gray-600">
            支持OpenAI、Claude等AI服务。请输入您的API密钥以启用聊天功能。
          </p>
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-4 min-h-0">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                message.sender === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-800'
              }`}
            >
              <div className="flex items-center space-x-2 mb-1">
                {message.sender === 'user' ? (
                  <UserIcon className="w-4 h-4" />
                ) : (
                  <BotIcon className="w-4 h-4" />
                )}
                <span className="text-xs opacity-75">
                  {formatTime(message.timestamp)}
                </span>
              </div>
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg">
              <div className="flex items-center space-x-2">
                <BotIcon className="w-4 h-4" />
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {messages.length === 0 && !isLoading && (
          <div className="text-center text-gray-500 py-8">
            <MessageSquareIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>开始与AI助手聊天吧！</p>
            {!apiKey && (
              <p className="text-sm mt-2 text-red-500">
                请先在设置中配置API密钥
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex space-x-2">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="输入消息..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          disabled={isLoading}
        />
        <button
          onClick={sendMessage}
          disabled={isLoading || !inputMessage.trim()}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
        >
          <SendIcon className="w-4 h-4" />
          <span>发送</span>
        </button>
      </div>
    </div>
  );
};

export const aiChatPlugin: Plugin = {
  id: 'ai-chat-plugin',
  name: 'AI聊天助手',
  description: '一个智能AI聊天插件，支持与AI助手进行对话',
  version: '1.0.0',
  icon: <MessageSquareIcon className="w-4 h-4" />, 
  component: AIChatPluginComponent,
  enabled: true,
  config: {
    maxMessages: 100,
    autoSave: true
  }
};

export default AIChatPluginComponent;