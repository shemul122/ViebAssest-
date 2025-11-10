
import React from 'react';
import { FileNode } from '../types';
import { X } from 'lucide-react';

interface CodeEditorProps {
  openFiles: FileNode[];
  activeFile: FileNode | undefined;
  onSelectTab: (fileId: string) => void;
  onCloseTab: (fileId: string) => void;
  onContentChange: (fileId: string, content: string) => void;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ openFiles, activeFile, onSelectTab, onCloseTab, onContentChange }) => {
  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* File Tabs */}
      <div className="flex border-b border-gray-200 bg-gray-50">
        {openFiles.map((file) => (
          <div
            key={file.id}
            className={`flex items-center justify-between p-2 px-4 border-r border-gray-200 cursor-pointer ${
              activeFile?.id === file.id ? 'bg-white border-t-2 border-t-blue-500' : 'text-gray-500'
            }`}
          >
            <span onClick={() => onSelectTab(file.id)} className="text-sm select-none">
              {file.name}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(file.id);
              }}
              className="ml-3 p-1 rounded-full hover:bg-gray-300"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Editor Area */}
      <div className="flex-1 p-2 bg-gray-50">
        {activeFile ? (
          <textarea
            value={activeFile.content}
            onChange={(e) => onContentChange(activeFile.id, e.target.value)}
            className="w-full h-full p-4 font-mono text-sm bg-white border border-gray-200 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder={`// Start coding in ${activeFile.name}...`}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <p>Select a file to start editing or ask the AI Agent to create one.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CodeEditor;
