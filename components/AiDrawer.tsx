
import React, { useState, useRef, useEffect } from 'react';
import { Bot, User, Send, X, FilePlus, Loader2 } from 'lucide-react';
import { FileNode, ChatMessage, MessageSender, AiMode, AiAction } from '../types';
import { getAgentResponse, getChatResponse } from '../services/geminiService';

interface AiDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  projectFiles: FileNode[];
  onAction: (action: AiAction) => void;
}

const AiDrawer: React.FC<AiDrawerProps> = ({ isOpen, onClose, projectFiles, onAction }) => {
  const [mode, setMode] = useState<AiMode>(AiMode.AGENT);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { sender: MessageSender.USER, text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    if (mode === AiMode.AGENT) {
      const actions = await getAgentResponse(input, projectFiles);
      for (const action of actions) {
        if(action.action === "SPEAK") {
             setMessages(prev => [...prev, { sender: MessageSender.AGENT, text: action.payload.message }]);
        }
        onAction(action);
      }
    } else { // Chat mode
        const chatHistory = messages.map(msg => ({
            role: msg.sender === MessageSender.USER ? 'user' : 'model',
            parts: [{ text: msg.text }]
        }));
      const responseText = await getChatResponse(input, chatHistory);
      setMessages(prev => [...prev, { sender: MessageSender.AGENT, text: responseText }]);
    }
    setIsLoading(false);
  };

  if (!isOpen) return null;

  return (
    <aside className="w-96 bg-white border-l border-gray-200 flex flex-col shadow-lg">
      <header className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setMode(AiMode.AGENT)}
            className={`px-4 py-1 text-sm font-semibold rounded-md transition-colors ${mode === AiMode.AGENT ? 'bg-white shadow' : 'text-gray-600'}`}
          >
            Agent
          </button>
          <button
            onClick={() => setMode(AiMode.CHAT)}
            className={`px-4 py-1 text-sm font-semibold rounded-md transition-colors ${mode === AiMode.CHAT ? 'bg-white shadow' : 'text-gray-600'}`}
          >
            Chat
          </button>
        </div>
        <button onClick={onClose} className="p-2 rounded-md hover:bg-gray-100">
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-start gap-3 ${msg.sender === MessageSender.USER ? 'justify-end' : ''}`}>
            {msg.sender === MessageSender.AGENT && (
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
            )}
            <div className={`p-3 rounded-lg max-w-xs ${msg.sender === MessageSender.USER ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'}`}>
              <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
            </div>
             {msg.sender === MessageSender.USER && (
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-gray-600" />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
            <div className="flex items-start gap-3">
                 <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-white" />
                 </div>
                 <div className="p-3 rounded-lg bg-gray-100 flex items-center">
                    <Loader2 className="w-5 h-5 text-gray-500 animate-spin" />
                 </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <footer className="p-4 border-t">
        <form onSubmit={handleSubmit} className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder={mode === AiMode.AGENT ? 'e.g., "Create a navbar component"' : 'Ask me anything...'}
            className="w-full p-2 pr-20 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={2}
          />
          <div className="absolute right-2 bottom-2 flex items-center">
             <button type="button" className="p-2 text-gray-500 hover:text-gray-800">
                <FilePlus className="w-5 h-5" />
             </button>
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-2 bg-blue-600 text-white rounded-full disabled:bg-gray-400 hover:bg-blue-700 transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </footer>
    </aside>
  );
};

export default AiDrawer;
