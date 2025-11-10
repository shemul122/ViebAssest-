
import React from 'react';
import { Project, FileNode } from '../types';
import { File } from 'lucide-react';

interface FileExplorerProps {
  isOpen: boolean;
  project: Project;
  onFileSelect: (file: FileNode) => void;
}

const FileExplorer: React.FC<FileExplorerProps> = ({ isOpen, project, onFileSelect }) => {
  if (!isOpen) return null;

  return (
    <aside className="w-64 bg-gray-50 border-r border-gray-200 flex-shrink-0 p-4 overflow-y-auto">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Files</h3>
      <ul>
        {project.files.map((file) => (
          <li key={file.id}>
            <button
              onClick={() => onFileSelect(file)}
              className="w-full flex items-center text-left p-2 rounded-md hover:bg-gray-200 text-sm text-gray-700"
            >
              <File className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
              <span className="truncate">{file.name}</span>
            </button>
          </li>
        ))}
        {project.files.length === 0 && (
             <p className="text-xs text-gray-400 px-2">No files in this project yet.</p>
        )}
      </ul>
    </aside>
  );
};

export default FileExplorer;
