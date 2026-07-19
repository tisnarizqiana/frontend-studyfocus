import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User as UserIcon, Loader2 } from 'lucide-react';
import useAIStore from '../store/aiStore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function AIChat() {
  const { isOpen, toggleChat, messages, isLoading, sendMessage } = useAIStore();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  // Auto-scroll logic: Saat loading scroll ke bawah, saat selesai scroll ke awal pesan AI
  useEffect(() => {
    if (isLoading) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      const element = document.getElementById(`message-${lastMessage.id}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [messages, isLoading]);

  const handleSend = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      sendMessage(inputValue);
      setInputValue('');
    }
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button 
          onClick={toggleChat}
          className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30 hover:scale-110 transition-transform z-50 animate-bounce-slight"
        >
          <MessageCircle size={28} />
        </button>
      )}

      {/* Chat Window */}
      <div 
        className={`fixed bottom-6 right-6 w-[360px] h-[550px] bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden z-50 transition-all duration-300 origin-bottom-right ${
          isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
              <Bot size={20} />
            </div>
            <div>
              <h3 className="font-bold leading-tight">StudyFocus AI Tutor</h3>
              <p className="text-xs text-blue-100">Powered by Gemini</p>
            </div>
          </div>
          <button 
            onClick={toggleChat}
            className="p-1 hover:bg-white/20 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-60">
              <Bot size={48} className="text-blue-300 mb-4" />
              <p className="text-sm font-medium text-gray-500">
                Halo! Saya AI Tutor Anda.<br/>Ada materi yang belum dipahami? Tanyakan saja!
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div 
                key={msg.id} 
                id={`message-${msg.id}`}
                className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${
                  msg.role === 'user' ? 'bg-gray-200 text-gray-600' : 'bg-blue-100 text-blue-600'
                }`}>
                  {msg.role === 'user' ? <UserIcon size={16} /> : <Bot size={16} />}
                </div>
                
                <div className={`p-3 rounded-2xl text-sm leading-relaxed overflow-x-auto ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-sm' 
                    : 'bg-white border border-gray-100 shadow-sm text-gray-700 rounded-tl-sm'
                }`}>
                  {msg.role === 'user' ? (
                    <span className="whitespace-pre-wrap">{msg.content}</span>
                  ) : (
                    <ReactMarkdown 
                      remarkPlugins={[remarkGfm]}
                      components={{
                        table: ({node, ...props}) => <div className="overflow-x-auto w-full my-3 rounded-lg border border-gray-100"><table className="w-full text-left border-collapse min-w-[400px]" {...props} /></div>,
                        th: ({node, ...props}) => <th className="border-b-2 border-gray-200 py-2.5 px-3 font-bold text-gray-800 bg-gray-50/80 text-xs uppercase tracking-wider" {...props} />,
                        td: ({node, ...props}) => <td className="border-b border-gray-100 py-2.5 px-3 text-sm text-gray-600" {...props} />,
                        p: ({node, ...props}) => <p className="mb-2 last:mb-0 leading-relaxed whitespace-pre-wrap" {...props} />,
                        ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-2 space-y-1" {...props} />,
                        ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-2 space-y-1" {...props} />,
                        li: ({node, ...props}) => <li className="text-gray-700" {...props} />,
                        strong: ({node, ...props}) => <strong className="font-bold text-gray-900" {...props} />,
                        a: ({node, ...props}) => <a className="text-blue-600 hover:underline" {...props} />,
                        code: ({node, inline, ...props}) => inline 
                          ? <code className="bg-gray-100 px-1.5 py-0.5 rounded text-pink-600 text-xs font-mono" {...props} />
                          : <pre className="bg-gray-800 text-gray-100 p-3 rounded-lg overflow-x-auto text-xs font-mono my-2"><code {...props} /></pre>
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  )}
                </div>
              </div>
            ))
          )}
          
          {isLoading && (
            <div className="flex gap-3 max-w-[85%]">
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 bg-blue-100 text-blue-600">
                <Bot size={16} />
              </div>
              <div className="p-3 rounded-2xl bg-white border border-gray-100 shadow-sm text-gray-700 rounded-tl-sm flex items-center gap-2">
                <Loader2 size={14} className="animate-spin text-blue-500" />
                <span className="text-xs text-gray-400">Gemini is typing...</span>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100">
          <div className="relative flex items-center">
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask anything..."
              className="w-full bg-gray-100 border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-full pl-4 pr-12 py-3 text-sm outline-none transition-all"
              disabled={isLoading}
            />
            <button 
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="absolute right-1 w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center disabled:opacity-50 disabled:bg-gray-400 hover:bg-blue-700 transition-colors"
            >
              <Send size={16} className="ml-1" />
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
