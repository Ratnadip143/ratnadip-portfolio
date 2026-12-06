"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(
    null
  );
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hey there! 👋 I'm your friendly portfolio assistant. Ask me anything about Ratnadip's skills, projects, achievements, or experience!",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const dragging = useRef(false);
  const moved = useRef(false);
  const offset = useRef({ x: 0, y: 0 });
  const bottomRef = useRef<HTMLDivElement>(null);

  function handlePointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();

    dragging.current = true;
    moved.current = false;

    offset.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (!dragging.current) return;

    if (Math.abs(e.movementX) > 2 || Math.abs(e.movementY) > 2) {
      moved.current = true;
    }

    if (moved.current) {
      const x = Math.max(
        0,
        Math.min(window.innerWidth - 120, e.clientX - offset.current.x)
      );

      const y = Math.max(
        0,
        Math.min(window.innerHeight - 150, e.clientY - offset.current.y)
      );

      setPosition({ x, y });
    }
  }

  function handlePointerUp() {
    dragging.current = false;
  }

  function handleClick() {
    if (!moved.current) {
      setIsOpen((previous) => !previous);
    }

    moved.current = false;
  }


  const handleSend = async (
    e: Parameters<
      NonNullable<React.ComponentProps<"form">["onSubmit"]>
    >[0]
  ) => {
    e.preventDefault();

    const message = input.trim();

    if (!message || isLoading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", content: message },
    ]);

    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply || "I couldn't generate a response.",
        },
      ]);
    } catch (error) {
      console.error("Chat request failed:", error);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "Sorry! I'm having trouble connecting right now. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    function closeOnEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);

    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <>
      {isOpen && (
        <div className="rabbit-chat-panel">
          <div className="rabbit-chat-header">
            <div>
              <h3>Meet my AI Assistant</h3>
              <p>Ask me anything about my portfolio!</p>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
            >
              ×
            </button>
          </div>

          <div className="rabbit-chat-content" aria-live="polite">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`chat-message ${
                  message.role === "user" ? "user-message" : "assistant-message"
                }`}
              >
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>
            ))}

            {isLoading && (
              <div className="chat-message assistant-message typing">
                Thinking...
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <form className="rabbit-chat-form" onSubmit={handleSend}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me something..."
              aria-label="Type your message"
              maxLength={2000}
              disabled={isLoading}
            />

            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
            >
              ➤
            </button>
          </form>
        </div>
      )}

      <button
        className={`rabbit-mascot ${position ? "rabbit-dragged" : ""}`}
        style={
          position
            ? { left: position.x, top: position.y }
            : undefined
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={handleClick}
        aria-label="Open AI portfolio assistant"
        title="Chat with my AI assistant"
      >
        <span className="rabbit-name">Mascot 🐰</span>

        <span className="rabbit-image-wrapper">
          <Image
            src="/rabbit-mascot.png"
            alt="Friendly rabbit chatbot mascot"
            width={180}
            height={235}
            priority
            draggable={false}
          />

          <span className="rabbit-blink" />
        </span>
      </button>

      <style jsx>{`

        .chat-message :global(p) {
        margin-bottom: 6px;
        }

        .chat-message :global(strong) {
        font-weight: 700;
        }

        .chat-message :global(ul),
        .chat-message :global(ol) {
        padding-left: 20px;
        margin: 8px 0;
        }

        .chat-message :global(li) {
        margin-bottom: 4px;
        }

        .chat-message :global(h1),
        .chat-message :global(h2),
        .chat-message :global(h3) {
        font-weight: 700;
        margin: 8px 0;
        }
        .rabbit-mascot {
          position: fixed;
          right: 20px;
          bottom: 12px;
          z-index: 9998;
          width: 120px;
          height: 155px;
          padding: 0;
          border: none;
          background: transparent;
          cursor: grab;
          touch-action: none;
          user-select: none;
          -webkit-user-select: none;
          animation: rabbitFloat 3s ease-in-out infinite;
        }

        .rabbit-mascot:active {
          cursor: grabbing;
        }

        .rabbit-dragged {
          right: auto;
          bottom: auto;
        }

        .rabbit-image-wrapper {
          position: relative;
          display: block;
          width: 100%;
          height: 100%;
        }

        .rabbit-image-wrapper :global(img) {
          width: 100%;
          height: 100%;
          object-fit: contain;
          pointer-events: none;
        }

        .rabbit-blink {
          position: absolute;
          left: 39%;
          top: 29%;
          width: 10%;
          height: 5%;
          border-radius: 50%;
          background: linear-gradient(180deg, #f8e9df, #ead6ca);
          opacity: 0;
          transform: scaleY(0.1);
          transform-origin: center;
          animation: rabbitBlink 5s infinite;
          pointer-events: none;
        }

        @keyframes rabbitFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-7px);
          }
        }

        @keyframes rabbitBlink {
          0%, 45%, 48%, 100% {
            opacity: 0;
            transform: scaleY(0.1);
          }
          46%, 47% {
            opacity: 1;
            transform: scaleY(1);
          }
        }

        .rabbit-chat-panel {
          position: fixed;
          right: 24px;
          bottom: 145px;
          z-index: 9999;
          display: flex;
          flex-direction: column;
          width: min(350px, calc(100vw - 32px));
          height: min(480px, calc(100vh - 180px));
          overflow: hidden;
          border: 1px solid rgba(148, 163, 184, 0.25);
          border-radius: 20px;
          background: white;
          color: #171717;
          box-shadow: 0 15px 50px rgba(0, 0, 0, 0.2);
          animation: panelAppear 0.25s ease-out;
        }

        .rabbit-chat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-shrink: 0;
          padding: 17px;
          background: #172554;
          color: white;
        }

        .rabbit-chat-header h3 {
          font-size: 16px;
          font-weight: 700;
        }

        .rabbit-chat-header p {
          margin-top: 3px;
          font-size: 12px;
          color: #dbeafe;
        }

        .rabbit-chat-header button {
          font-size: 25px;
          color: white;
          cursor: pointer;
        }

        .rabbit-chat-content {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
          font-size: 14px;
          line-height: 1.6;
        }

        .chat-message {
          width: fit-content;
          max-width: 88%;
          margin-bottom: 12px;
          padding: 11px 14px;
          border-radius: 14px;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .assistant-message {
          margin-right: auto;
          background: #f1f5f9;
          color: #171717;
          border-bottom-left-radius: 4px;
        }

        .user-message {
          margin-left: auto;
          background: #172554;
          color: white;
          border-bottom-right-radius: 4px;
        }

        .typing {
          color: #64748b;
          font-style: italic;
        }

        .rabbit-chat-form {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
          padding: 12px;
          border-top: 1px solid #e5e7eb;
          background: white;
        }

        .rabbit-chat-form input {
          flex: 1;
          min-width: 0;
          padding: 11px 13px;
          border: 1px solid #d1d5db;
          border-radius: 12px;
          outline: none;
          color: #171717;
          font-size: 13px;
        }

        .rabbit-chat-form input:focus {
          border-color: #172554;
        }

        .rabbit-chat-form button {
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          border-radius: 12px;
          background: #172554;
          color: white;
          cursor: pointer;
        }

        .rabbit-chat-form button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .rabbit-name {
          position: absolute;
          top: -22px;
          left: 50%;
          transform: translateX(-50%);
          background: #172554;
          color: white;
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
          z-index: 5;
          pointer-events: none;
        }

        @keyframes panelAppear {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 480px) {
          .rabbit-mascot {
            width: 85px;
            height: 110px;
            right: 8px;
            bottom: 8px;
          }

          .rabbit-chat-panel {
            right: 12px;
            bottom: 115px;
            height: min(480px, calc(100vh - 145px));
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .rabbit-mascot,
          .rabbit-blink,
          .rabbit-chat-panel {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}