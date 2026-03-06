import React, { useState, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import axios from 'axios';
import {
  FolderTree,
  MessageSquare,
  Settings,
  Play,
  Terminal as TerminalIcon,
  Cpu,
  FileCode,
  Search,
  ChevronRight,
  Send,
  Sparkles,
  Loader2
} from 'lucide-react';

const API_URL = 'http://localhost:8000';

function App() {
  const [code, setCode] = useState('// Welcome to OFFLINE MIND\n\nfunction hello() {\n  console.log("Hello, Local AI!");\n}\n');
  const [chatInput, setChatInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'system', content: 'Welcome to OFFLINE MIND. I am your local AI assistant.' }
  ]);

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage = { role: 'user', content: chatInput };
    setMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_URL}/ai/generate`, {
        prompt: chatInput,
        model: "llama3", // Default model
        context: code
      });

      const aiMessage = { role: 'assistant', content: response.data.response };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error calling AI:', error);
      setMessages(prev => [...prev, { role: 'error', content: 'Failed to connect to local AI. Is the backend running?' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateAI = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${API_URL}/ai/generate`, {
        prompt: `Complete the following code:\n\n${code}`,
        model: "llama3",
        context: code
      });

      const completion = response.data.response;
      setCode(prev => prev + '\n' + completion);
    } catch (error) {
      console.error('Error generating code:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#0d1117] text-gray-300 font-sans overflow-hidden">
      {/* Sidebar - Narrow icons */}
      <div className="w-12 border-r border-gray-800 flex flex-col items-center py-4 space-y-4">
        <div className="p-2 text-blue-400 cursor-pointer hover:bg-gray-800 rounded-lg">
          <FolderTree size={24} />
        </div>
        <div className="p-2 text-gray-500 cursor-pointer hover:bg-gray-800 rounded-lg">
          <Search size={24} />
        </div>
        <div className="p-2 text-gray-500 cursor-pointer hover:bg-gray-800 rounded-lg">
          <MessageSquare size={24} />
        </div>
        <div className="mt-auto p-2 text-gray-500 cursor-pointer hover:bg-gray-800 rounded-lg">
          <Settings size={24} />
        </div>
      </div>

      {/* Explorer / File Tree (Mocked) */}
      <div className="w-64 border-r border-gray-800 flex flex-col">
        <div className="p-4 uppercase text-xs font-bold tracking-wider text-gray-500 flex justify-between items-center">
          Explorer
          <ChevronRight size={14} />
        </div>
        <div className="flex-1 px-2 overflow-y-auto">
          <div className="flex items-center space-x-2 p-2 hover:bg-gray-800 rounded cursor-pointer text-sm">
            <FileCode size={16} className="text-blue-400" />
            <span>main.py</span>
          </div>
          <div className="flex items-center space-x-2 p-2 hover:bg-gray-800 rounded cursor-pointer text-sm">
            <FileCode size={16} className="text-yellow-400" />
            <span>index.html</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="h-10 border-bottom border-gray-800 bg-[#161b22] flex items-center px-4 justify-between shrink-0">
          <div className="flex items-center space-x-4 text-sm h-full">
            <span className="text-gray-100 border-b-2 border-blue-500 px-2 h-full flex items-center">main.py</span>
          </div>
          <div className="flex items-center space-x-2">
            <button className="flex items-center space-x-1 px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-xs font-medium transition cursor-pointer">
              <Play size={14} />
              <span>Run</span>
            </button>
            <button
              onClick={handleGenerateAI}
              disabled={isLoading}
              className="flex items-center space-x-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              <span>Generate AI</span>
            </button>
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 relative overflow-hidden bg-[#1e1e1e]">
          <Editor
            height="100%"
            defaultLanguage="python"
            theme="vs-dark"
            value={code}
            onChange={(value) => setCode(value || '')}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              padding: { top: 10 },
              automaticLayout: true,
            }}
          />
        </div>

        {/* Bottom Panel (Terminal/Console) */}
        <div className="h-48 border-t border-gray-800 bg-[#0d1117] flex flex-col shrink-0">
          <div className="flex items-center space-x-4 px-4 h-8 bg-[#161b22] text-xs">
            <span className="text-gray-100 font-bold border-b border-blue-500 h-full flex items-center">Terminal</span>
            <span className="text-gray-500 h-full flex items-center">Output</span>
            <span className="text-gray-500 h-full flex items-center">Debug</span>
          </div>
          <div className="flex-1 p-4 font-mono text-sm overflow-auto text-green-400">
            <div>$ python3 main.py</div>
            <div className="text-gray-300 mt-1">Starting OFFLINE MIND...</div>
            <div className="text-gray-300">Loading local AI models...</div>
            <div className="text-blue-400">Model loaded: llama3</div>
          </div>
        </div>
      </div>

      {/* AI Chat Panel */}
      <div className="w-80 border-l border-gray-800 bg-[#161b22] flex flex-col">
        <div className="p-4 border-b border-gray-800 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <Cpu size={20} className="text-purple-400" />
            <span className="font-bold text-sm">AI Assistant</span>
          </div>
          {isLoading && <Loader2 size={16} className="text-blue-500 animate-spin" />}
        </div>

        <div className="flex-1 p-4 space-y-4 overflow-auto text-sm">
          {messages.map((m, i) => (
            <div key={i} className={`p-3 rounded-lg ${
              m.role === 'user' ? 'bg-blue-900/30 ml-4' :
              m.role === 'error' ? 'bg-red-900/30 text-red-200' : 'bg-gray-800 mr-4'
            }`}>
              <div className="text-[10px] uppercase font-bold text-gray-500 mb-1">{m.role}</div>
              <div className="text-gray-200 whitespace-pre-wrap">{m.content}</div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-800 shrink-0 bg-[#161b22]">
          <div className="relative">
            <textarea
              rows={3}
              className="w-full bg-[#0d1117] border border-gray-700 rounded-lg p-3 pr-10 text-sm focus:outline-none focus:border-blue-500 transition resize-none text-gray-200"
              placeholder="Ask AI for help..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !chatInput.trim()}
              className="absolute bottom-3 right-3 p-1.5 bg-blue-600 rounded-md text-white hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
