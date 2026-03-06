import React, { useState, useEffect, useRef } from 'react';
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
  Loader2,
  History,
  BookOpen,
  Zap
} from 'lucide-react';

const API_URL = 'http://localhost:8000';

function App() {
  const [code, setCode] = useState('// Welcome to OFFLINE MIND\n\nfunction hello() {\n  console.log("Hello, Local AI!");\n}\n');
  const [currentFile, setCurrentFile] = useState('main.py');
  const [chatInput, setChatInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'system', content: 'OFFLINE MIND v1.0 - Mode Lion activé. Je suis prêt à optimiser votre code.' }
  ]);
  const [terminalOutput, setTerminalOutput] = useState([
    { type: 'cmd', content: 'python3 main.py' },
    { type: 'info', content: 'Starting OFFLINE MIND...' },
    { type: 'success', content: 'Local AI Bridge connected (Ollama)' }
  ]);
  const [projectFiles, setProjectFiles] = useState([]);

  const editorRef = useRef(null);

  useEffect(() => {
    fetchProjectFiles();
  }, []);

  const fetchProjectFiles = async () => {
    try {
      const response = await axios.get(`${API_URL}/files`);
      setProjectFiles(response.data.files || []);
    } catch (error) {
      console.error('Failed to fetch project files:', error);
    }
  };

  const handleOpenFile = async (path) => {
    try {
      const response = await axios.get(`${API_URL}/file`, { params: { path } });
      setCode(response.data.content);
      setCurrentFile(path);
      setTerminalOutput(prev => [...prev, { type: 'info', content: `Opened file: ${path}` }]);
    } catch (error) {
      console.error('Failed to read file:', error);
      setTerminalOutput(prev => [...prev, { type: 'error', content: `Error opening file ${path}` }]);
    }
  };

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;

    // Windsurfing feature: Inline AI Suggestion Trigger (Shift+Alt+G)
    editor.addCommand(monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyG, () => {
      const selection = editor.getSelection();
      const text = editor.getModel().getValueInRange(selection);
      if (text) {
        setChatInput(`Analyze this selection and suggest an optimization: ${text}`);
      }
    });
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage = { role: 'user', content: chatInput };
    setMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsLoading(true);

    try {
      const context = `
Current File: ${currentFile}
Current Code:
${code}

Project Files Structure:
${projectFiles.join('\n')}
      `;

      const response = await axios.post(`${API_URL}/ai/generate`, {
        prompt: chatInput,
        model: "llama3",
        context: context
      });

      const aiMessage = { role: 'assistant', content: response.data.response };
      setMessages(prev => [...prev, aiMessage]);

      setTerminalOutput(prev => [...prev, { type: 'success', content: `AI context analyzed for: ${chatInput.substring(0, 20)}...` }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'error', content: 'Connection to local AI failed. Ensure Ollama is running.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Determine file language based on extension
  const getLanguage = (filename) => {
    if (filename.endsWith('.py')) return 'python';
    if (filename.endsWith('.js') || filename.endsWith('.jsx')) return 'javascript';
    if (filename.endsWith('.ts') || filename.endsWith('.tsx')) return 'typescript';
    if (filename.endsWith('.html')) return 'html';
    if (filename.endsWith('.css')) return 'css';
    if (filename.endsWith('.json')) return 'json';
    if (filename.endsWith('.md')) return 'markdown';
    return 'plaintext';
  };

  return (
    <div className="flex h-screen bg-[#050505] text-gray-300 font-sans overflow-hidden">
      {/* Sidebar - Lion Gold Theme */}
      <div className="w-14 border-r border-yellow-900/20 flex flex-col items-center py-6 space-y-6 bg-[#0a0a0a]">
        <div className="p-2 text-yellow-500 cursor-pointer mb-4">
          <Zap size={28} fill="currentColor" />
        </div>
        <div className="p-2 text-gray-500 cursor-pointer hover:text-yellow-500 transition">
          <FolderTree size={24} />
        </div>
        <div className="p-2 text-gray-500 cursor-pointer hover:text-yellow-500 transition">
          <Search size={24} />
        </div>
        <div className="p-2 text-gray-500 cursor-pointer hover:text-yellow-500 transition">
          <History size={24} />
        </div>
        <div className="mt-auto p-2 text-gray-500 cursor-pointer hover:text-yellow-500 transition">
          <BookOpen size={24} />
        </div>
        <div className="p-2 text-gray-500 cursor-pointer hover:text-yellow-500 transition">
          <Settings size={24} />
        </div>
      </div>

      {/* Explorer */}
      <div className="w-64 border-r border-yellow-900/10 flex flex-col bg-[#080808]">
        <div className="p-4 uppercase text-[10px] font-black tracking-widest text-yellow-600/50 flex justify-between items-center">
          Workspace
          <ChevronRight size={14} />
        </div>
        <div className="flex-1 px-2 overflow-y-auto scrollbar-hide">
          {projectFiles.map((file, i) => (
            <div
              key={i}
              onClick={() => handleOpenFile(file)}
              className={`flex items-center space-x-2 p-2 hover:bg-white/5 rounded cursor-pointer text-xs transition mt-1 ${currentFile === file ? 'bg-yellow-900/10 border-l-2 border-yellow-600 text-yellow-100' : 'text-gray-500'}`}
            >
              <FileCode size={14} className={file.includes('.py') ? 'text-blue-400' : file.includes('.tsx') ? 'text-blue-500' : 'text-yellow-400'} />
              <span className="truncate">{file}</span>
            </div>
          ))}
          {projectFiles.length === 0 && <div className="p-4 text-xs text-gray-600 italic">No files found.</div>}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="h-12 border-b border-yellow-900/10 bg-[#0a0a0a] flex items-center px-6 justify-between shrink-0">
          <div className="flex items-center space-x-6 text-xs font-medium h-full uppercase tracking-tighter">
            <span className="text-yellow-500 border-b-2 border-yellow-500 h-full flex items-center">{currentFile}</span>
          </div>
          <div className="flex items-center space-x-3">
            <button className="flex items-center space-x-2 px-4 py-1.5 bg-yellow-600 hover:bg-yellow-500 text-black font-bold rounded text-[10px] transition uppercase tracking-widest cursor-pointer shadow-lg shadow-yellow-900/20">
              <Play size={14} fill="black" />
              <span>Execute</span>
            </button>
            <button
              onClick={() => setChatInput(`Improve this code:\n\n${code}`)}
              className="flex items-center space-x-2 px-4 py-1.5 bg-white/5 hover:bg-white/10 text-white rounded text-[10px] transition uppercase tracking-widest cursor-pointer border border-white/10"
            >
              <Sparkles size={14} className="text-yellow-500" />
              <span>Optimize</span>
            </button>
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 relative overflow-hidden bg-[#0d0d0d]">
          <Editor
            height="100%"
            language={getLanguage(currentFile)}
            theme="vs-dark"
            value={code}
            onMount={handleEditorDidMount}
            onChange={(value) => setCode(value || '')}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              lineHeight: 24,
              padding: { top: 20 },
              fontFamily: 'Fira Code, monospace',
              cursorBlinking: 'smooth',
              cursorSmoothCaretAnimation: 'on',
              renderLineHighlight: 'all',
              backgroundColor: '#0d0d0d',
              glyphMargin: true,
              lightbulb: { enabled: true }
            }}
          />
        </div>

        {/* Terminal - Integrated Look */}
        <div className="h-56 border-t border-yellow-900/10 bg-[#050505] flex flex-col shrink-0">
          <div className="flex items-center space-x-6 px-6 h-10 bg-[#080808] text-[10px] font-black uppercase tracking-widest">
            <span className="text-yellow-500 border-b border-yellow-500 h-full flex items-center">Terminal</span>
            <span className="text-gray-600 h-full flex items-center">Output</span>
            <span className="text-gray-600 h-full flex items-center">Debug Console</span>
          </div>
          <div className="flex-1 p-6 font-mono text-xs overflow-auto">
            {terminalOutput.map((line, i) => (
              <div key={i} className="mb-1 flex space-x-2">
                <span className="text-yellow-900 opacity-50">[{i}]</span>
                <span className={
                  line.type === 'cmd' ? 'text-blue-400' :
                  line.type === 'success' ? 'text-yellow-500 font-bold' :
                  line.type === 'error' ? 'text-red-400 font-bold' : 'text-gray-500'
                }>
                  {line.type === 'cmd' ? '$ ' : ''}{line.content}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Chat Panel - Professional Gold Dark */}
      <div className="w-80 border-l border-yellow-900/10 bg-[#0a0a0a] flex flex-col shadow-2xl">
        <div className="p-5 border-b border-yellow-900/10 flex items-center justify-between shrink-0 bg-[#080808]">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-yellow-600 rounded flex items-center justify-center shadow-lg shadow-yellow-900/40">
              <Cpu size={18} className="text-black" />
            </div>
            <div>
              <div className="font-black text-[10px] uppercase tracking-widest text-yellow-600">MIND AI</div>
              <div className="text-[10px] text-gray-600">Local Llama3 Engine</div>
            </div>
          </div>
          {isLoading && <Loader2 size={16} className="text-yellow-500 animate-spin" />}
        </div>

        <div className="flex-1 p-5 space-y-6 overflow-auto text-sm scrollbar-hide">
          {messages.map((m, i) => (
            <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[95%] p-4 rounded-xl shadow-lg ${
                m.role === 'user' ? 'bg-yellow-600 text-black font-medium' :
                m.role === 'error' ? 'bg-red-900/20 text-red-400 border border-red-900/50' : 'bg-[#121212] text-gray-300 border border-white/5'
              }`}>
                <div className="text-[9px] uppercase font-black opacity-40 mb-2">{m.role}</div>
                <div className="text-xs leading-relaxed whitespace-pre-wrap">{m.content}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-5 border-t border-yellow-900/10 bg-[#080808]">
          <div className="relative">
            <textarea
              rows={3}
              className="w-full bg-[#050505] border border-white/5 rounded-xl p-4 pr-12 text-xs focus:outline-none focus:border-yellow-600/50 transition resize-none text-gray-200 placeholder:text-gray-700 shadow-inner"
              placeholder="Query the local MIND..."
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
              className="absolute bottom-4 right-4 p-2 bg-yellow-600 rounded-lg text-black hover:bg-yellow-500 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-yellow-900/20"
            >
              <Send size={14} fill="currentColor" />
            </button>
          </div>
          <div className="mt-4 text-[9px] text-center text-gray-700 uppercase font-black tracking-[0.2em]">
            Offline Mind • Local Intelligence
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
