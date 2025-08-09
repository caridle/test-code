import React from 'react';
import { Plugin } from '@/lib/plugin-system/types';
import { FileIcon, DownloadIcon, MusicIcon, FileTextIcon, UploadIcon } from 'lucide-react';

interface MediaProcessingPluginProps {
  context: any;
}

const MediaProcessingPluginComponent: React.FC<MediaProcessingPluginProps> = ({ context }) => {
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [processing, setProcessing] = React.useState(false);
  const [results, setResults] = React.useState<{
    audioUrl?: string;
    transcript?: string;
    fileName: string;
    fileType: string;
  }[]>([]);
  const [processingType, setProcessingType] = React.useState<'audio' | 'transcript' | 'both'>('both');

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && (file.type === 'video/mp4' || file.type === 'audio/mp3' || file.type === 'audio/mpeg')) {
      setSelectedFile(file);
    } else {
      context.showToast('请选择MP4或MP3文件', 'error');
    }
  };

  const processFile = async () => {
    if (!selectedFile) return;

    setProcessing(true);
    try {
      // 模拟处理过程
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const result = {
        fileName: selectedFile.name,
        fileType: selectedFile.type,
      } as any;

      // 如果是MP4文件，可以提取音频
      if (selectedFile.type === 'video/mp4' && (processingType === 'audio' || processingType === 'both')) {
        // 模拟音频提取结果
        result.audioUrl = URL.createObjectURL(new Blob(['模拟音频数据'], { type: 'audio/mp3' }));
      }

      // 文字提取功能
      if (processingType === 'transcript' || processingType === 'both') {
        // 模拟文字提取结果
        result.transcript = `这是从${selectedFile.name}中提取的文字内容。\n这是一个模拟的文字转录结果。\n在实际应用中，这里会包含从音频或视频中提取的实际文字内容。`;
      }

      setResults(prev => [result, ...prev]);
      context.showToast('文件处理完成！', 'success');
      setSelectedFile(null);
      
      // 重置文件输入
      const fileInput = document.getElementById('file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    } catch (error) {
      context.showToast('处理失败：' + (error as Error).message, 'error');
    } finally {
      setProcessing(false);
    }
  };

  const downloadAudio = (audioUrl: string, fileName: string) => {
    const a = document.createElement('a');
    a.href = audioUrl;
    a.download = fileName.replace(/\.mp4$/, '.mp3');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const copyTranscript = (transcript: string) => {
    navigator.clipboard.writeText(transcript).then(() => {
      context.showToast('文字内容已复制到剪贴板', 'success');
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center space-x-2 mb-4">
        <FileIcon className="w-5 h-5" />
        <h2 className="text-xl font-semibold">媒体处理插件</h2>
      </div>
      
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-900 mb-2">功能说明</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• 从MP4视频文件中提取音频并保存为MP3格式</li>
          <li>• 从MP3音频文件中提取文字内容</li>
          <li>• 从MP4视频文件中直接提取文字内容</li>
        </ul>
      </div>

      {/* 处理类型选择 */}
      <div className="space-y-3">
        <h3 className="font-medium">选择处理类型</h3>
        <div className="flex space-x-4">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="radio"
              name="processingType"
              value="audio"
              checked={processingType === 'audio'}
              onChange={(e) => setProcessingType(e.target.value as any)}
              className="text-blue-600"
            />
            <MusicIcon className="w-4 h-4" />
            <span>仅提取音频</span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="radio"
              name="processingType"
              value="transcript"
              checked={processingType === 'transcript'}
              onChange={(e) => setProcessingType(e.target.value as any)}
              className="text-blue-600"
            />
            <FileTextIcon className="w-4 h-4" />
            <span>仅提取文字</span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="radio"
              name="processingType"
              value="both"
              checked={processingType === 'both'}
              onChange={(e) => setProcessingType(e.target.value as any)}
              className="text-blue-600"
            />
            <span>提取全部</span>
          </label>
        </div>
      </div>

      {/* 文件上传区域 */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
        <UploadIcon className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <input
          id="file-input"
          type="file"
          accept=".mp4,.mp3,audio/mp3,video/mp4,audio/mpeg"
          onChange={handleFileSelect}
          className="hidden"
        />
        <label
          htmlFor="file-input"
          className="cursor-pointer inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
        >
          选择文件
        </label>
        <p className="text-sm text-gray-500 mt-2">支持MP4和MP3格式</p>
        
        {selectedFile && (
          <div className="mt-4 p-3 bg-gray-50 rounded-md">
            <p className="font-medium">已选择文件：{selectedFile.name}</p>
            <p className="text-sm text-gray-500">大小：{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
            <button
              onClick={processFile}
              disabled={processing}
              className="mt-3 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50"
            >
              {processing ? '处理中...' : '开始处理'}
            </button>
          </div>
        )}
      </div>

      {/* 处理结果 */}
      {results.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-medium text-lg">处理结果</h3>
          {results.map((result, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">{result.fileName}</h4>
                <span className="text-sm text-gray-500">{result.fileType}</span>
              </div>
              
              {result.audioUrl && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm font-medium text-green-700">
                    <MusicIcon className="w-4 h-4" />
                    <span>音频提取完成</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <audio controls className="flex-1">
                      <source src={result.audioUrl} type="audio/mp3" />
                      您的浏览器不支持音频播放
                    </audio>
                    <button
                      onClick={() => downloadAudio(result.audioUrl!, result.fileName)}
                      className="p-2 text-blue-600 hover:text-blue-800"
                      title="下载音频"
                    >
                      <DownloadIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
              
              {result.transcript && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-sm font-medium text-purple-700">
                      <FileTextIcon className="w-4 h-4" />
                      <span>文字提取完成</span>
                    </div>
                    <button
                      onClick={() => copyTranscript(result.transcript!)}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      复制文字
                    </button>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-md max-h-40 overflow-y-auto">
                    <pre className="whitespace-pre-wrap text-sm">{result.transcript}</pre>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const mediaProcessingPlugin: Plugin = {
  id: 'media-processing-plugin',
  name: '媒体处理工具',
  description: '从MP4提取音频为MP3，从MP3、MP4文件中提取文字内容',
  version: '1.0.0',
  icon: <FileIcon className="w-4 h-4" />,
  component: MediaProcessingPluginComponent,
  enabled: true,
  config: {
    maxFileSize: 100, // MB
    supportedFormats: ['mp4', 'mp3']
  }
};

export default MediaProcessingPluginComponent;