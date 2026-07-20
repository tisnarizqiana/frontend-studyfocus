import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Bot, User as UserIcon, Loader2, Paperclip, ArrowUp, Sparkles, PanelRightOpen, PanelRightClose } from 'lucide-react';
import useAIStore from '../store/aiStore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { playMessageSound } from '../lib/audio';

export default function AIChat() {
  const { isOpen, isDocked, toggleChat, toggleDock, messages, isLoading, sendMessage } = useAIStore();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);
  const previousMessagesLength = useRef(messages.length);

  useEffect(() => {
    if (isLoading) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      const element = document.getElementById(`message-${lastMessage.id}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      
      // Play sound when AI sends a new message
      if (messages.length > previousMessagesLength.current && lastMessage.role !== 'user') {
        playMessageSound();
      }
    }
    previousMessagesLength.current = messages.length;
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
      {/* ── Floating Button ── */}
      {!isOpen && !isDocked && (
        <div className="hidden md:block fixed bottom-8 right-8 z-50 flex items-center justify-end animate-bounce">
          <button 
            onClick={toggleChat}
            className="group flex items-center bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-full h-14 px-4 shadow-[0_8px_24px_rgba(37,99,235,0.3)] hover:pr-5 transition-all duration-300"
          >
            <MessageCircle size={24} className="shrink-0" />
            <span className="max-w-0 overflow-hidden whitespace-nowrap text-[14px] font-bold opacity-0 group-hover:max-w-xs group-hover:opacity-100 group-hover:ml-2 group-hover:mr-1 transition-all duration-300 ease-in-out">
              Tanya AI
            </span>
          </button>
        </div>
      )}

      {/* ── Chat Window (Dynamic Popup / Docked) ── */}
      <div 
        className={`${
          isDocked
            ? `relative h-screen border-l border-[#eceef0] shadow-[-10px_0_30px_rgba(0,0,0,0.02)] z-40 ${isOpen ? 'w-[380px] opacity-100' : 'w-0 opacity-0 border-none'}`
            : `fixed bottom-4 md:bottom-8 right-4 md:right-8 h-[80vh] md:h-[600px] w-[calc(100vw-32px)] md:w-[380px] rounded-[24px] md:rounded-[32px] shadow-[0_20px_60px_rgba(0,0,0,0.15)] border border-[#eceef0] z-[70] origin-bottom-right ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`
        } bg-[#f7f9fb] flex flex-col overflow-hidden transition-all duration-300 ease-in-out shrink-0`}
      >
        {/* Header */}
        <div className="bg-white/90 backdrop-blur-md px-6 py-5 border-b border-[#eceef0] flex justify-between items-center shrink-0 w-[380px]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#DBEAFE] text-[#2563EB] rounded-full flex items-center justify-center">
              <Bot size={22} />
            </div>
            <div>
              <h3 className="font-bold text-[#0F172A] text-[15px] leading-tight">StudyFocus AI</h3>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mt-0.5">Always Ready</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button 
              onClick={toggleDock}
              title={isDocked ? "Switch to Popup" : "Dock to Side"}
              className="w-8 h-8 flex items-center justify-center text-[#424754] hover:bg-[#f2f4f6] hover:text-[#2563EB] rounded-full transition-colors"
            >
              {isDocked ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
            </button>
            <button 
              onClick={toggleChat}
              className="w-8 h-8 flex items-center justify-center text-[#424754] hover:bg-[#f2f4f6] hover:text-[#ba1a1a] rounded-full transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 w-[380px]">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-80">
              <div className="w-16 h-16 bg-[#DBEAFE] text-[#2563EB] rounded-full flex items-center justify-center mb-4">
                <Sparkles size={32} />
              </div>
              <p className="text-[14px] font-bold text-[#0F172A]">Hello! I'm your AI Tutor.</p>
              <p className="text-[13px] text-[#64748B] mt-2 max-w-[200px] leading-relaxed">
                Stuck on a problem or need help breaking down a task? Just ask!
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div 
                key={msg.id} 
                id={`message-${msg.id}`}
                className={`flex gap-3 max-w-[90%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 shadow-sm ${
                  msg.role === 'user' ? 'bg-white border border-[#eceef0] text-[#0F172A]' : 'bg-[#DBEAFE] text-[#2563EB]'
                }`}>
                  {msg.role === 'user' ? <UserIcon size={14} strokeWidth={2.5} /> : <Sparkles size={14} strokeWidth={2.5} />}
                </div>
                
                <div className={`px-4 py-3 text-[13px] leading-relaxed overflow-x-auto ${
                  msg.role === 'user' 
                    ? 'bg-[#2563EB] text-white rounded-[20px] rounded-tr-[4px] shadow-[0_4px_12px_rgba(37,99,235,0.2)]' 
                    : 'bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] text-[#424754] rounded-[20px] rounded-tl-[4px] border border-[#eceef0]'
                }`}>
                  {msg.role === 'user' ? (
                    <span className="whitespace-pre-wrap">{msg.content}</span>
                  ) : (
                    <ReactMarkdown 
                      remarkPlugins={[remarkGfm]}
                      components={{
                        table: ({node, ...props}) => <div className="overflow-x-auto w-full my-3 rounded-xl border border-[#eceef0]"><table className="w-full text-left border-collapse min-w-[400px]" {...props} /></div>,
                        th: ({node, ...props}) => <th className="border-b-2 border-[#eceef0] py-3 px-4 font-bold text-[#0F172A] bg-[#f7f9fb] text-[11px] uppercase tracking-wider" {...props} />,
                        td: ({node, ...props}) => <td className="border-b border-[#eceef0] py-3 px-4 text-[13px] text-[#424754]" {...props} />,
                        p: ({node, ...props}) => <p className="mb-3 last:mb-0 leading-relaxed whitespace-pre-wrap" {...props} />,
                        ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-3 space-y-1" {...props} />,
                        ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-3 space-y-1" {...props} />,
                        li: ({node, ...props}) => <li className="text-[#424754]" {...props} />,
                        strong: ({node, ...props}) => <strong className="font-bold text-[#0F172A]" {...props} />,
                        a: ({node, ...props}) => <a className="text-[#2563EB] font-medium hover:underline" {...props} />,
                        code: ({node, inline, ...props}) => inline 
                          ? <code className="bg-[#f2f4f6] px-1.5 py-0.5 rounded-md text-[#ba1a1a] text-[12px] font-mono font-medium" {...props} />
                          : <pre className="bg-[#0F172A] text-[#eceef0] p-4 rounded-xl overflow-x-auto text-[12px] font-mono my-3 shadow-inner"><code {...props} /></pre>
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
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 bg-[#DBEAFE] text-[#2563EB]">
                <Sparkles size={14} strokeWidth={2.5} />
              </div>
              <div className="px-4 py-3 rounded-[20px] rounded-tl-[4px] bg-white border border-[#eceef0] shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center gap-2">
                <Loader2 size={14} className="animate-spin text-[#2563EB]" />
                <span className="text-[12px] font-medium text-[#64748B]">Thinking...</span>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* ── Input Area (Matched with Reference Image) ── */}
        <div className="p-4 bg-gradient-to-t from-[#f7f9fb] via-[#f7f9fb] to-transparent shrink-0 w-[380px]">
          <form 
            onSubmit={handleSend} 
            className="bg-white rounded-[28px] shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-[#eceef0] p-1.5 flex flex-col"
          >
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Message AI Tutor..."
              className="w-full bg-transparent px-4 pt-3 pb-2 text-[14px] font-medium text-[#0F172A] placeholder:text-[#a0aab8] placeholder:font-medium outline-none"
              disabled={isLoading}
            />
            
            <div className="flex items-center justify-between px-3 pb-2 pt-2 border-t border-[#f2f4f6] mt-1">
              {/* Left Action Icons */}
              <div className="flex items-center gap-3 text-[#0F172A] opacity-70">
                <button type="button" className="hover:text-[#2563EB] transition-colors" title="Attach file">
                  <Paperclip size={18} strokeWidth={1.5} />
                </button>
              </div>

              {/* Gradient Send Button */}
              <button 
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className="w-14 h-8 rounded-full bg-gradient-to-r from-[#38bdf8] to-[#3b82f6] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(56,189,248,0.3)] hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
              >
                <ArrowUp size={18} strokeWidth={2} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
