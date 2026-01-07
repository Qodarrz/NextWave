import { useState, useEffect, useRef, useCallback } from "react";
import { FaComments, FaTimes, FaPaperPlane, FaRobot, FaUser } from "react-icons/fa";

export default function ChatbotButton() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Halo! Saya adalah asisten virtual NeoWest. Ada yang bisa saya bantu?",
      sender: "bot"
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const chatContainerRef = useRef(null);

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3001";

  // Smooth scroll to bottom dengan throttling
  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;

      if (isNearBottom) {
        messagesEndRef.current.scrollIntoView({
          behavior: "smooth",
          block: "nearest"
        });
      }
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (isChatOpen && inputRef.current) {
      const timer = setTimeout(() => {
        inputRef.current.focus();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [isChatOpen]);

  useEffect(() => {
    const handleEscKey = (e) => {
      if (e.key === 'Escape' && isChatOpen) {
        setIsChatOpen(false);
      }
    };

    window.addEventListener('keydown', handleEscKey);
    return () => window.removeEventListener('keydown', handleEscKey);
  }, [isChatOpen]);

  const simulateTyping = useCallback(async (responseText) => {
    setIsTyping(true);

    const words = responseText.split(' ');
    let displayedText = '';

    for (let i = 0; i < words.length; i++) {
      displayedText += (i === 0 ? '' : ' ') + words[i];

      // Update message dengan efek ketik
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMessage = newMessages[newMessages.length - 1];

        if (lastMessage.sender === 'bot' && lastMessage.isTyping) {
          return [...newMessages.slice(0, -1), { ...lastMessage, text: displayedText }];
        }

        return newMessages;
      });

      // Random delay untuk efek mengetik natural
      await new Promise(resolve =>
        setTimeout(resolve, 50 + Math.random() * 100)
      );
    }

    setIsTyping(false);
  }, []);

  const handleSendMessage = async () => {
    if (inputMessage.trim() === "" || isLoading || isTyping) return;

    // Add user message dengan animasi
    const newUserMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: "user"
    };

    setMessages(prev => [...prev, newUserMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      // Send message to backend API
      const response = await fetch(`${apiUrl}/bot`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: inputMessage }),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data = await response.json();

      // Add typing indicator
      const typingMessage = {
        id: Date.now() + 1,
        text: "",
        sender: "bot",
        isTyping: true
      };

      setMessages(prev => [...prev, typingMessage]);

      // Simulate typing effect
      await simulateTyping(data.reply);

      // Update dengan pesan final
      setMessages(prev => {
        const withoutTyping = prev.filter(msg => !msg.isTyping);
        return [...withoutTyping, {
          id: Date.now() + 2,
          text: data.reply,
          sender: "bot"
        }];
      });

    } catch (error) {
      console.error("Error fetching bot response:", error);

      // Fallback response dengan typing effect
      const errorMessage = "Maaf, saya sedang mengalami gangguan teknis. Silakan coba lagi nanti.";

      const typingMessage = {
        id: Date.now() + 1,
        text: "",
        sender: "bot",
        isTyping: true
      };

      setMessages(prev => [...prev, typingMessage]);
      await simulateTyping(errorMessage);

      setMessages(prev => {
        const withoutTyping = prev.filter(msg => !msg.isTyping);
        return [...withoutTyping, {
          id: Date.now() + 2,
          text: errorMessage,
          sender: "bot"
        }];
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickQuestions = [
    "Apa itu NeoWest?",
    "Bagaimana cara mendaftar event?",
    "Bagaimana sistem absensi bekerja?",
    "Bagaimana mendapatkan sertifikat?"
  ];

  const handleQuickQuestion = (question) => {
    setInputMessage(question);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 150);
  };

  const clearChat = () => {
    setMessages([
      {
        id: Date.now(),
        text: "Halo! Saya adalah asisten virtual NeoWest. Ada yang bisa saya bantu?",
        sender: "bot"
      }
    ]);
  };

  return (
    <>
      <div className={`
                fixed bottom-30 right-11 z-40 transition-all duration-500 ease-in-out
        ${isChatOpen ? 'scale-0 rotate-90' : 'scale-100 rotate-0'}
      `}>
        <button
          onClick={() => setIsChatOpen(true)}
          className={`
            relative p-4 rounded-full bg-gradient-to-br from-[#6D4FC4] via-[#5A3FB2] to-[#4B3483] 
            hover:from-[#7D5FD4] hover:via-[#6A4FC2] hover:to-[#5B4493] 
            text-white shadow-2xl transform transition-all duration-500 ease-out 
            hover:scale-110 hover:rotate-12 hover:shadow-2xl
            flex items-center justify-center group
            backdrop-blur-sm bg-opacity-90
          `}
          aria-label="Buka chatbot"
        >
          <FaComments className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />

          <span className="absolute -top-1 -right-1 h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full mt-0.5 rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500 border-2 border-white"></span>
          </span>

          <div className="absolute -top-12 right-0 bg-gray-800 text-white text-sm px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap">
            Butuh bantuan?
          </div>
        </button>
      </div>

      {isChatOpen && (
        <div
          onClick={() => setIsChatOpen(false)}
          className="fixed inset-0 z-40 transition-opacity duration-300"
        />
      )}

      <div className={`
        fixed bottom-20 right-6 w-80 h-[480px] bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl z-50 
        flex flex-col border border-white/20 transform transition-all duration-500 ease-out
        ${isChatOpen
          ? 'opacity-100 translate-y-0 scale-100 rotate-0'
          : 'opacity-0 translate-y-10 scale-95 rotate-2 pointer-events-none'
        }
      `}>
        <div className="bg-gradient-to-r from-[#6D4FC4] to-[#4B3483] text-white p-4 rounded-t-2xl flex justify-between items-center shadow-lg">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm">
                <FaRobot className="h-6 w-6" />
              </div>
              <span className="absolute -bottom-1 -right-1 h-3 w-3 bg-green-400 rounded-full border-2 border-white"></span>
            </div>
            <div>
              <h3 className="font-bold text-sm">NeoWest Assistant</h3>
              <p className="text-xs opacity-90 flex items-center">
                Siap membantu
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={clearChat}
              className="text-white/80 hover:text-white transition-all duration-300 transform hover:scale-110 p-1"
              title="Bersihkan chat"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
            <button
              onClick={() => setIsChatOpen(false)}
              className="text-white/80 hover:text-white transition-all duration-300 transform hover:rotate-90 p-1"
            >
              <FaTimes className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div
          ref={chatContainerRef}
          className="flex-1 p-4 overflow-y-auto bg-gradient-to-b from-gray-50/80 to-white/80 scroll-smooth"
        >
          <div className="space-y-3">
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"} animate-message-in`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-end space-x-2 max-w-[85%]">
                  {message.sender === "bot" && (
                    <div className="flex-shrink-0 w-6 h-6 bg-gradient-to-r from-[#6D4FC4] to-[#4B3483] rounded-full flex items-center justify-center">
                      <FaRobot className="text-white text-xs" />
                    </div>
                  )}

                  <div
                    className={`p-3 rounded-2xl ${message.sender === "user"
                        ? "bg-gradient-to-br from-[#6D4FC4] to-[#4B3483] text-white rounded-br-none shadow-lg"
                        : "bg-white/90 text-gray-800 border border-white/20 rounded-bl-none shadow-lg backdrop-blur-sm"
                      } ${message.isTyping ? 'typing-indicator' : ''}`}
                  >
                    {message.isTyping ? (
                      <div className="flex space-x-1 items-center">
                        <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                        <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                      </div>
                    ) : (
                      <p className="text-sm leading-relaxed">{message.text}</p>
                    )}
                  </div>

                  {message.sender === "user" && (
                    <div className="flex-shrink-0 w-6 h-6 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                      <FaUser className="text-white text-xs" />
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Enhanced Quick Questions */}
        <div className="px-4 py-3 bg-gradient-to-r from-white/50 to-white/30 border-t border-white/20 backdrop-blur-sm">
          <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
            {quickQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => handleQuickQuestion(question)}
                className="flex-shrink-0 px-3 py-2 bg-white/80 text-xs text-[#4B3483] border border-[#4B3483]/20 rounded-full 
                         hover:bg-[#4B3483] hover:text-white backdrop-blur-sm shadow-sm hover:shadow-md"
              >
                {question}
              </button>
            ))}
          </div>
        </div>

        {/* Enhanced Input Area */}
        <div className="p-3 border-t border-white/20 flex items-center bg-white/80 backdrop-blur-sm">
          <input
            ref={inputRef}
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ketik pesan Anda..."
            className="flex-1 border border-gray-300/50 rounded-l-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#6D4FC4]/50 
                     focus:border-transparent transition-all duration-300 bg-white/90 backdrop-blur-sm"
            disabled={isLoading || isTyping}
          />
          <button
            onClick={handleSendMessage}
            disabled={isLoading || isTyping || inputMessage.trim() === ""}
            className="bg-gradient-to-r from-[#6D4FC4] to-[#4B3483] text-white p-3 rounded-r-xl 
                     hover:from-[#7D5FD4] hover:to-[#5B4493] transition-all duration-300 
                     disabled:opacity-30 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95
                     shadow-lg hover:shadow-xl disabled:hover:scale-100"
          >
            <FaPaperPlane className="h-5 w-5 transition-transform duration-300 hover:translate-x-0.5" />
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { 
            opacity: 0; 
            transform: translateY(10px) scale(0.95); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0) scale(1); 
          }
        }
        
        @keyframes messageIn {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .animate-message-in {
          animation: messageIn 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }
        
        .typing-indicator {
          animation: slideIn 0.3s ease-out;
        }
        
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        
        /* Smooth scrolling */
        .scroll-smooth {
          scroll-behavior: smooth;
        }
      `}</style>
    </>
  );
}