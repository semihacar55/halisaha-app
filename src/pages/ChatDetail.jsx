import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, MoreVertical } from 'lucide-react';

const ChatDetail = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const title = location.state?.chatName || "Sohbet";
    const scrollRef = useRef(null);

    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([
        { id: 1, text: "Selamlar, maç saati kaçta?", sender: "other", time: "10:20", user: "Ahmet" },
        { id: 2, text: "21:00 kardeşim, Feriköy'de.", sender: "me", time: "10:21" },
        { id: 3, text: "Süper, ben kaleciyim haberiniz olsun.", sender: "other", time: "10:25", user: "Mehmet" },
        { id: 4, text: "Kadro tamamlandı mı?", sender: "other", time: "10:30", user: "Ali" },
    ]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!message.trim()) return;

        const newMessage = {
            id: Date.now(),
            text: message,
            sender: "me",
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages([...messages, newMessage]);
        setMessage('');
    };

    return (
        <div className="fixed inset-0 bg-dark-bg z-50 flex flex-col">
            {/* Header */}
            <div className="bg-dark-surface border-b border-gray-800 p-4 flex items-center justify-between safe-top">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white">
                        <ArrowLeft size={24} />
                    </button>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                            <span className="text-xs font-bold text-gray-300">{title.charAt(0)}</span>
                        </div>
                        <h1 className="font-bold text-white text-lg">{title}</h1>
                    </div>
                </div>
                <button className="text-gray-400">
                    <MoreVertical size={20} />
                </button>
            </div>

            {/* Messages */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 bg-dark-bg"
            >
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.sender === 'me'
                                ? 'bg-neon-green text-black rounded-br-none'
                                : 'bg-dark-card text-white border border-gray-800 rounded-bl-none'
                            }`}>
                            {msg.sender !== 'me' && (
                                <div className="text-xs text-neon-green font-bold mb-1">{msg.user}</div>
                            )}
                            <p className="text-sm font-medium">{msg.text}</p>
                            <div className={`text-[10px] mt-1 text-right ${msg.sender === 'me' ? 'text-green-900/70' : 'text-gray-500'
                                }`}>
                                {msg.time}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Input Area */}
            <div className="bg-dark-surface p-4 border-t border-gray-800 safe-bottom">
                <form onSubmit={handleSend} className="flex gap-2">
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Bir mesaj yaz..."
                        className="flex-1 bg-dark-bg border border-gray-700 rounded-full px-4 py-3 text-white focus:outline-none focus:border-neon-green transition-colors"
                    />
                    <button
                        type="submit"
                        className="bg-neon-green text-black p-3 rounded-full hover:bg-neon-hover transition-colors flex items-center justify-center"
                    >
                        <Send size={20} className="ml-0.5" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatDetail;
