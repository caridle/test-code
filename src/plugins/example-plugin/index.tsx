import React from 'react';
import { Plugin } from '@/lib/plugin-system/types';
import { FileTextIcon, PlusIcon, TrashIcon } from 'lucide-react';

interface ExamplePluginProps {
  context: any;
}

const ExamplePluginComponent: React.FC<ExamplePluginProps> = ({ context }) => {
  const [notes, setNotes] = React.useState<string[]>([]);
  const [newNote, setNewNote] = React.useState('');

  const addNote = () => {
    if (newNote.trim()) {
      setNotes([...notes, newNote.trim()]);
      setNewNote('');
      context.showToast('笔记添加成功！', 'success');
    }
  };

  const deleteNote = (index: number) => {
    setNotes(notes.filter((_, i) => i !== index));
    context.showToast('笔记已删除', 'info');
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center space-x-2 mb-4">
        <FileTextIcon className="w-5 h-5" />
        <h2 className="text-xl font-semibold">示例笔记插件</h2>
      </div>
      
      <div className="flex space-x-2">
        <input
          type="text"
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="输入新笔记..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          onKeyPress={(e) => e.key === 'Enter' && addNote()}
        />
        <button
          onClick={addNote}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center space-x-2"
        >
          <PlusIcon className="w-4 h-4" />
          <span>添加</span>
        </button>
      </div>
      
      <div className="space-y-2">
        {notes.map((note, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
            <span className="flex-1">{note}</span>
            <button
              onClick={() => deleteNote(index)}
              className="p-1 text-red-500 hover:text-red-700"
            >
              <TrashIcon className="w-4 h-4" />
            </button>
          </div>
        ))}
        
        {notes.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            暂无笔记，请添加第一条笔记
          </div>
        )}
      </div>
    </div>
  );
};

export const examplePlugin: Plugin = {
  id: 'example-plugin',
  name: '示例笔记',
  description: '一个简单的笔记管理插件示例',
  version: '1.0.0',
  icon: <FileTextIcon className="w-4 h-4" />,
  component: ExamplePluginComponent,
  enabled: true,
  config: {
    maxNotes: 100
  }
};

export default ExamplePluginComponent;