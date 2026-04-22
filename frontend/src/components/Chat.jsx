import React, { useState, useRef, useEffect } from 'react';

export default function Chat({ messages, onSend }) {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const scrollRef = useRef();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const send = () => {
    if (!text.trim()) return;
    onSend(text);
    setText('');
  };

  return (
    <div className={`chat ${open ? 'chat-open' : ''}`}>
      <button className="chat-toggle" onClick={() => setOpen(!open)}>
        💬 {messages.length > 0 && <span className="chat-badge">{messages.length}</span>}
      </button>
      {open && (
        <div className="chat-window">
          <div className="chat-header">Чат</div>
          <div className="chat-messages" ref={scrollRef}>
            {messages.length === 0 ? (
              <div className="chat-empty">Нет сообщений</div>
            ) : (
              messages.map((m, i) => (
                <div key={i} className="chat-message">
                  <strong>{m.from}:</strong> {m.message}
                </div>
              ))
            )}
          </div>
          <div className="chat-input">
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Сообщение..."
              maxLength={100}
            />
            <button onClick={send}>▶</button>
          </div>
        </div>
      )}
    </div>
  );
}
