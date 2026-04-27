import { useState, useRef, useEffect } from 'react';
import { Send, X, Minimize2, RefreshCw } from 'react-feather';
import api from '../services/api';

const RobotIcon = ({ className }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Head */}
    <rect x="20" y="30" width="60" height="50" rx="16" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="6" />
    {/* Antenna */}
    <line x1="50" y1="30" x2="50" y2="12" stroke="#4F46E5" strokeWidth="6" strokeLinecap="round" />
    <circle cx="50" cy="12" r="6" fill="#8B5CF6" className="animate-pulse" />
    {/* Eyes */}
    <circle cx="35" cy="52" r="5" fill="#4F46E5" />
    <circle cx="65" cy="52" r="5" fill="#4F46E5" />
    {/* Smile */}
    <path d="M40 68 Q50 76 60 68" stroke="#4F46E5" strokeWidth="4" strokeLinecap="round" />
    {/* Ears */}
    <rect x="12" y="48" width="8" height="16" rx="4" fill="#4F46E5" />
    <rect x="80" y="48" width="8" height="16" rx="4" fill="#4F46E5" />
  </svg>
);

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: "Hi! 👋 I'm your Intelligent Assistant. How can I help you today?",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen, isMinimized]);

  // Intelligent response system with API call and Fallback
  const generateResponse = async (userMessage) => {
    try {
      // Attempt to call the backend AI/Chatbot route
      const res = await api.post('/chatbot', { message: userMessage });
      if (res.data && res.data.response) {
        return res.data.response;
      }
    } catch (error) {
      console.warn("Chatbot API unavailable, using local fallback responses.", error);
    }

    // Fallback logic if API fails
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi ') || lowerMessage === 'hi') {
      return "Hello! How can I assist you with your API Gateway experience today?";
    }
    if (lowerMessage.includes('api') && (lowerMessage.includes('document') || lowerMessage.includes('how to use'))) {
      return "📚 I can help you with API documentation! You can access our complete API documentation from the Quick Access section in your dashboard.";
    }
    if (lowerMessage.includes('api key') || lowerMessage.includes('authentication') || lowerMessage.includes('token')) {
      return "🔐 API Key Management: Keys are used for authentication. Keep them secure, rotate them regularly, and always use environment variables. You can generate new ones in the API Keys tab.";
    }
    if (lowerMessage.includes('rate limit') || lowerMessage.includes('limit') || lowerMessage.includes('quota')) {
      return "⚡ Rate Limiting Information: You can monitor your usage in the Dashboard stats section to prevent hitting limits.";
    }
    if (userMessage.trim().length === 0) {
      return "Please ask me a question! I can help with API documentation, authentication, rate limits, support, and more.";
    }
    return "Thanks for your question! 🤔 I am currently operating in offline fallback mode, but I can help you with standard queries like documentation, keys, or limits. For complex issues, please visit our Customer Service page.";
  };

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      text: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    const botReplyText = await generateResponse(userMessage.text);

    const botResponse = {
      id: Date.now() + 1,
      type: 'bot',
      text: botReplyText,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, botResponse]);
    setIsLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: Date.now(),
        type: 'bot',
        text: "Hi! 👋 I'm your Intelligent Assistant. How can I help you today?",
        timestamp: new Date(),
      },
    ]);
  };

  return (
    <>
      {/* Robot Trigger Button */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50 group">
          {/* Tooltip */}
          <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-white text-indigo-900 text-sm font-bold px-4 py-2 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap border border-indigo-50">
            Need help? 👋
            <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rotate-45 border-b border-r border-indigo-50"></div>
          </div>
          
          <button
            onClick={() => setIsOpen(true)}
            className="w-16 h-16 bg-white rounded-full shadow-2xl shadow-indigo-200 border-2 border-indigo-50 flex items-center justify-center hover:scale-110 hover:shadow-indigo-300 transition-all duration-300 animate-[bounce_3s_ease-in-out_infinite]"
            title="Open Robot Assistant"
          >
            <div className="absolute inset-0 bg-indigo-50 rounded-full scale-0 group-hover:scale-100 transition-transform duration-300 ease-out z-0"></div>
            <RobotIcon className="w-10 h-10 relative z-10 drop-shadow-sm" />
          </button>
        </div>
      )}

      {/* Chat Window */}
      <div 
        className={`fixed z-50 transition-all duration-500 ease-out origin-bottom-right
          ${isOpen ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}
          ${isMinimized ? 'bottom-6 right-6 w-80 h-[4.5rem]' : 'bottom-6 right-6 sm:bottom-24 sm:right-8 w-[calc(100vw-2rem)] sm:w-[24rem] h-[36rem] sm:h-[38rem]'} 
          flex flex-col bg-white rounded-[2rem] shadow-2xl shadow-indigo-100/50 border border-slate-100 overflow-hidden`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 border-b border-indigo-100/50 flex items-center justify-between shrink-0 relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-full shadow-sm border border-indigo-50 flex items-center justify-center shrink-0">
              <RobotIcon className="w-7 h-7 drop-shadow-sm" />
            </div>
            <div>
              <h3 className="font-extrabold text-indigo-950 tracking-tight">Support Assistant</h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-2 h-2 bg-emerald-400 rounded-full shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse"></div>
                <p className="text-[11px] text-indigo-400 font-bold uppercase tracking-widest">Online</p>
              </div>
            </div>
          </div>
          <div className="flex gap-1 text-indigo-400">
            {!isMinimized && (
              <button onClick={handleResetChat} className="p-2 hover:bg-white hover:text-indigo-600 rounded-xl transition-all shadow-sm" title="Reset Chat">
                <RefreshCw size={16} />
              </button>
            )}
            <button onClick={() => setIsMinimized(!isMinimized)} className="p-2 hover:bg-white hover:text-indigo-600 rounded-xl transition-all shadow-sm" title={isMinimized ? 'Expand' : 'Minimize'}>
              {isMinimized ? <RobotIcon className="w-4 h-4" /> : <Minimize2 size={16} />}
            </button>
            <button onClick={() => { setIsOpen(false); setIsMinimized(false); }} className="p-2 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all shadow-sm" title="Close">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Body */}
        {!isMinimized && (
          <div className="flex-1 bg-[#fcfcfd] flex flex-col overflow-hidden relative">
            <div className="flex-1 overflow-y-auto p-5 space-y-6 scroll-smooth">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`} style={{ animationDuration: '0.3s' }}>
                  {message.type === 'bot' && (
                    <div className="w-8 h-8 rounded-full bg-white border border-indigo-50 shadow-sm flex items-center justify-center shrink-0 mr-2 z-10 self-end mb-4">
                      <RobotIcon className="w-5 h-5" />
                    </div>
                  )}
                  
                  <div className={`flex flex-col ${message.type === 'user' ? 'items-end' : 'items-start'} max-w-[80%]`}>
                    <div className={`px-5 py-3.5 text-[15px] shadow-sm leading-relaxed ${
                      message.type === 'user'
                        ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-2xl rounded-tr-sm shadow-indigo-200'
                        : 'bg-white text-slate-700 border border-slate-100 rounded-2xl rounded-tl-sm shadow-slate-100'
                    }`}>
                      {message.text}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1.5 font-medium px-1">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start items-end animate-fade-in">
                  <div className="w-8 h-8 rounded-full bg-white border border-indigo-50 shadow-sm flex items-center justify-center shrink-0 mr-2 mb-4">
                    <RobotIcon className="w-5 h-5" />
                  </div>
                  <div className="bg-white border border-slate-100 px-5 py-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1.5 mb-4">
                    <div className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-200"></div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="bg-white p-4 border-t border-slate-100 shrink-0 shadow-[0_-10px_20px_-10px_rgba(0,0,0,0.02)]">
              <div className="flex gap-2 relative items-center">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask the assistant..."
                  className="flex-1 bg-[#f8fafc] border border-slate-200 rounded-2xl pl-5 pr-12 py-3.5 text-[15px] text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100 transition-all shadow-inner"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isLoading}
                  className="absolute right-2 aspect-square w-10 h-10 bg-indigo-500 text-white rounded-xl flex items-center justify-center hover:bg-indigo-600 disabled:opacity-50 disabled:hover:bg-indigo-500 transition-all duration-300 shadow-md shadow-indigo-200 active:scale-95"
                >
                  <Send size={18} className="ml-[-2px]" />
                </button>
              </div>
              <p className="text-[10px] text-center text-slate-400 mt-3 font-medium">Powered by Intelligent API Gateway</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Chatbot;
