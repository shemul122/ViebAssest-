import React, { useState } from 'react';
import { Project } from '../types';
import Header from '../components/Header';
import NewProjectModal from '../components/NewProjectModal';
import { FileText, Plus, Loader } from 'lucide-react';

interface HomePageProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onCreateProject: (name: string, language: string) => void;
  loading: boolean;
}

const HomePage: React.FC<HomePageProps> = ({ projects, onSelectProject, onCreateProject, loading }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">My Projects</h1>
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader className="w-12 h-12 animate-spin text-blue-600" />
          </div>
        ) : projects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {projects.map((project) => (
              <div
                key={project.id}
                onClick={() => onSelectProject(project)}
                className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer border border-gray-200"
              >
                <FileText className="w-10 h-10 text-blue-500 mb-4" />
                <h2 className="text-xl font-semibold text-gray-700 truncate">{project.name}</h2>
                <p className="text-gray-500">{project.language}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md border border-gray-200">
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">No Projects Found</h2>
            <p className="text-gray-500">Click the '+' button to create your first project.</p>
          </div>
        )}
      </main>
      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-8 right-8 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        aria-label="Create new project"
      >
        <Plus className="w-8 h-8" />
      </button>
      <NewProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={onCreateProject}
      />
    </div>
  );
};

export default HomePage;