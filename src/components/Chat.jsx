import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase/config'; 
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  Timestamp, 
  doc, 
  getDoc
} from 'firebase/firestore';
import { Send, ArrowLeft, User, MessageCircle, Clock } from 'lucide-react';

function Chat() {
  const { chatPartnerId } = useParams(); 
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [partnerData, setPartnerData] = useState(null);
  const [inbox, setInbox] = useState([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const currentUser = auth.currentUser;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (chatPartnerId && messages.length > 0) {
      scrollToBottom();
    }
  }, [messages, chatPartnerId]);

  // View 1: The Inbox
  useEffect(() => {
    if (!currentUser) return;

    setLoading(true);
    
    // NOTE: Ensure your Firestore rules allow access to "messages" collection!
    const q = query(
      collection(db, "messages"),
      where("participants", "array-contains", currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      try {
        const allMsgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // Sort in memory to avoid index requirement errors
        allMsgs.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

        const conversationMap = {};
        allMsgs.forEach(msg => {
          const otherId = msg.participants.find(id => id !== currentUser.uid);
          if (otherId && !conversationMap[otherId]) {
            conversationMap[otherId] = {
              lastMessage: msg.text,
              timestamp: msg.createdAt,
              userId: otherId
            };
          }
        });

        const inboxItems = await Promise.all(
          Object.values(conversationMap).map(async (item) => {
            try {
              const userDoc = await getDoc(doc(db, "users", item.userId));
              return { ...item, name: userDoc.exists() ? userDoc.data().name : "User" };
            } catch (e) {
              return { ...item, name: "User" };
            }
          })
        );

        setInbox(inboxItems);
      } catch (err) {
        console.error("Inbox Processing Error:", err);
      } finally {
        setLoading(false);
      }
    }, (err) => {
      console.error("Firestore Listener Error:", err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // View 2: Active Chat
  useEffect(() => {
    if (!currentUser || !chatPartnerId) return;

    setLoading(true);
    getDoc(doc(db, "users", chatPartnerId)).then(snap => {
      if (snap.exists()) setPartnerData(snap.data());
    });

    const q = query(
      collection(db, "messages"),
      where("participants", "array-contains", currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      try {
        const filtered = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(msg => msg.participants.includes(chatPartnerId))
          .sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
        
        setMessages(filtered);
      } catch (err) {
        console.error("Message processing error:", err);
      } finally {
        setLoading(false);
      }
    }, (err) => {
      console.error("Chat Listener Error:", err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser, chatPartnerId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const text = newMessage.trim();
    if (!text || !currentUser || !chatPartnerId) return;

    setNewMessage(''); 
    try {
      await addDoc(collection(db, "messages"), {
        text: text,
        senderId: currentUser.uid,
        receiverId: chatPartnerId,
        participants: [currentUser.uid, chatPartnerId],
        createdAt: Timestamp.now(),
      });
    } catch (error) {
      console.error("Send Error:", error);
      alert("Failed to send. Check console for permission details.");
    }
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    const date = ts.toDate ? ts.toDate() : new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-white">
       <div className="flex flex-col items-center gap-2">
         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-pink"></div>
         <p className="text-sm text-gray-500">Loading messages...</p>
       </div>
    </div>
  );

  if (chatPartnerId) {
    return (
      <div className="flex flex-col h-screen bg-gray-50">
        <header className="p-4 bg-white border-b flex items-center gap-4">
          <button onClick={() => navigate('/chat')}><ArrowLeft /></button>
          <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center text-brand-pink font-bold border">
            {partnerData?.name?.charAt(0) || 'U'}
          </div>
          <h2 className="font-bold">{partnerData?.name || "Chat"}</h2>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && (
            <p className="text-center text-gray-400 mt-10">No messages yet. Say hi!</p>
          )}
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.senderId === currentUser.uid ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-4 py-2 rounded-2xl shadow-sm ${
                msg.senderId === currentUser.uid ? 'bg-brand-pink text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border shadow-sm'
              }`}>
                <p className="text-sm">{msg.text}</p>
                <p className="text-[10px] mt-1 opacity-60 text-right">{formatTime(msg.createdAt)}</p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} className="p-4 bg-white border-t flex gap-2">
          <input 
            type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..." className="flex-1 bg-gray-100 rounded-xl px-4 py-2 outline-none focus:ring-1 focus:ring-brand-pink"
          />
          <button type="submit" className="bg-brand-pink text-white p-2 rounded-xl transition-transform active:scale-95"><Send /></button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="p-5 border-b flex items-center gap-4">
        <button onClick={() => navigate('/dashboard')}><ArrowLeft /></button>
        <h1 className="text-xl font-bold">Messages</h1>
      </header>
      <div className="max-w-2xl mx-auto">
        {inbox.length === 0 ? (
          <div className="p-20 text-center text-gray-400 flex flex-col items-center">
            <MessageCircle size={48} className="mb-4 opacity-10" />
            <p>No conversations yet.</p>
          </div>
        ) : (
          inbox.map((chat) => (
            <div key={chat.userId} onClick={() => navigate(`/chat/${chat.userId}`)} className="p-4 flex items-center gap-4 hover:bg-gray-50 cursor-pointer border-b transition-colors">
              <div className="w-12 h-12 bg-pink-50 rounded-full flex items-center justify-center text-brand-pink font-bold border">
                {chat.name.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="flex justify-between font-bold">
                  <span>{chat.name}</span>
                  <span className="text-[10px] text-gray-400 font-normal flex items-center gap-1">
                    <Clock size={12} />{formatTime(chat.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-gray-500 truncate">{chat.lastMessage}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Chat;