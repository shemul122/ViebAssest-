
import React, { useState, useEffect } from 'react';
import { Project, FileNode, AiAction } from '../types';
import FileExplorer from '../components/FileExplorer';
import CodeEditor from '../components/CodeEditor';
import AiDrawer from '../components/AiDrawer';
import { Menu, X, Bot, ChevronLeft } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';


interface EditorPageProps {
  project: Project;
  onProjectUpdate: (project: Project) => void;
  onExit: () => void;
}

const EditorPage: React.FC<EditorPageProps> = ({ project, onProjectUpdate, onExit }) => {
  const [currentProject, setCurrentProject] = useState<Project>(project);
  const [openFiles, setOpenFiles] = useState<FileNode[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [isExplorerOpen, setIsExplorerOpen] = useState(true);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);

  useEffect(() => {
    onProjectUpdate(currentProject);
  }, [currentProject, onProjectUpdate]);
  
  const handleFileSelect = (file: FileNode) => {
    if (!openFiles.find(f => f.id === file.id)) {
      setOpenFiles([...openFiles, file]);
    }
    setActiveFileId(file.id);
  };

  const handleFileContentChange = (fileId: string, newContent: string) => {
    const updateFile = (files: FileNode[]) => files.map(f => f.id === fileId ? { ...f, content: newContent } : f);
    setCurrentProject(prev => ({ ...prev, files: updateFile(prev.files) }));
    setOpenFiles(updateFile(openFiles));
  };
  
  const handleCloseFile = (fileId: string) => {
    const remainingFiles = openFiles.filter(f => f.id !== fileId);
    setOpenFiles(remainingFiles);
    if (activeFileId === fileId) {
      setActiveFileId(remainingFiles.length > 0 ? remainingFiles[0].id : null);
    }
  };

  const handleAiAction = (action: AiAction) => {
     switch(action.action) {
         case 'WRITE_FILE':
         case 'EDIT_FILE': {
            const { path, content } = action.payload;
            const existingFile = currentProject.files.find(f => f.path === path);
            let updatedFiles: FileNode[];

            if(existingFile) {
                updatedFiles = currentProject.files.map(f => f.path === path ? { ...f, content } : f);
            } else {
                const newFile: FileNode = { id: uuidv4(), name: path.split('/').pop() || path, path, content, type: 'file' };
                updatedFiles = [...currentProject.files, newFile];
            }
            setCurrentProject(p => ({ ...p, files: updatedFiles }));
            break;
         }
        case 'OPEN_FILE': {
            const fileToOpen = currentProject.files.find(f => f.path === action.payload.path);
            if (fileToOpen) {
                handleFileSelect(fileToOpen);
            }
            break;
        }
        case 'DELETE_FILE': {
             const updatedFiles = currentProject.files.filter(f => f.path !== action.payload.path);
             setCurrentProject(p => ({ ...p, files: updatedFiles }));
             setOpenFiles(openFiles.filter(f => f.path !== action.payload.path));
             break;
        }
        // SPEAK action is handled in AiDrawer component
     }
  };

  const activeFile = openFiles.find(f => f.id === activeFileId);

  return (
    <div className="flex h-screen bg-gray-100 text-gray-800">
      <FileExplorer 
        isOpen={isExplorerOpen} 
        project={currentProject} 
        onFileSelect={handleFileSelect}
      />
      
      <main className="flex-1 flex flex-col transition-all duration-300">
        <header className="bg-white border-b border-gray-200 flex items-center justify-between p-2 shadow-sm z-10">
          <div className="flex items-center">
            <button onClick={() => setIsExplorerOpen(!isExplorerOpen)} className="p-2 rounded-md hover:bg-gray-200">
              {isExplorerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button onClick={onExit} className="flex items-center ml-2 p-2 rounded-md hover:bg-gray-200">
                <ChevronLeft className="w-5 h-5" />
                <span className="ml-1 font-semibold text-gray-600">Home</span>
            </button>
            <span className="ml-4 font-bold text-lg text-gray-700">{currentProject.name}</span>
          </div>
          <button onClick={() => setIsAiDrawerOpen(!isAiDrawerOpen)} className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
            <Bot className="w-5 h-5 mr-2"/>
            <span>AI Agent</span>
          </button>
        </header>

        <CodeEditor
          openFiles={openFiles}
          activeFile={activeFile}
          onSelectTab={setActiveFileId}
          onCloseTab={handleCloseFile}
          onContentChange={handleFileContentChange}
        />
      </main>

      <AiDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
        projectFiles={currentProject.files}
        onAction={handleAiAction}
      />
    </div>
  );
};

export default EditorPage;
