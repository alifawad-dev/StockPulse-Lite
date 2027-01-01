import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";

import {
  Bot,
  User,
  Send,
  Sparkles,
  Plus,
  ExternalLink,
  Database,
  BookOpen,
  TrendingUp,
  Package,
  Users,
  ArrowUpRight,
} from "lucide-react";

import api from "../services/api";


const suggestions = [
  {
    question: "What is my total revenue?",
    icon: TrendingUp,
  },
  {
    question: "Which product generated the highest revenue?",
    icon: Package,
  },
  {
    question: "How many repeat customers do I have?",
    icon: Users,
  },
  {
    question: "How can I improve inventory management?",
    icon: BookOpen,
  },
];


function Chatbot() {

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const requestRef = useRef(null);


  // Automatic Scrolling

  useEffect(() => {

    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });

  }, [messages, loading]);


  useEffect(() => {

    return () => requestRef.current?.abort();

  }, []);


  // Send Message

  async function sendMessage(question) {

    const text = question.trim();

    if (!text || loading) return;

    const userMessage = {
      role: "user",
      content: text,
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    setInput("");
    setLoading(true);

    const controller = new AbortController();

    requestRef.current = controller;

    try {

      const response = await api.post(
        "/chat",
        {
          question: text,
        },
        {
          signal: controller.signal,
        }
      );

      const aiMessage = {
        role: "assistant",
        content: response.data.answer,
        sources: response.data.sources || [],
      };

      if (!controller.signal.aborted) {

        setMessages((previous) => [
          ...previous,
          aiMessage,
        ]);

      }

    } catch {

      if (!controller.signal.aborted) {

        setMessages((previous) => [

          ...previous,

          {
            role: "assistant",
            content:
              "Unable to generate a response. Please check your backend and try again.",
            sources: [],
            error: true,
          },

        ]);

      }

    } finally {

      if (!controller.signal.aborted) {
        setLoading(false);
      }

    }
  }


  // New Chat

  function newChat() {

    requestRef.current?.abort();

    setMessages([]);
    setInput("");
    setLoading(false);

    inputRef.current?.focus();

  }


  // Handle Enter Key

  function handleKeyDown(event) {

    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {

      event.preventDefault();

      sendMessage(input);

    }

  }


  return (

    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card flex flex-col overflow-hidden
        h-[calc(100dvh-170px)] min-h-[550px]"
    >

      {/* CHAT HEADER */}

      <div className="flex items-center justify-between
        p-5 border-b border-blue-900/40">

        <div className="flex items-center gap-4">

          <div className="bg-cyan-500/10
            border border-cyan-400/30
            rounded-2xl p-3">

            <Bot
              size={28}
              className="text-cyan-400
                drop-shadow-[0_0_10px_#00eaff]"
            />

          </div>

          <div>

            <h2 className="text-lg font-bold text-white">
              StockPulse AI
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              Retail Intelligence Assistant
            </p>

          </div>

        </div>


        <button
          onClick={newChat}
          className="flex items-center gap-2
            rounded-xl border border-blue-500/40
            px-4 py-2.5 text-sm text-cyan-400
            hover:bg-blue-500/10 transition"
        >

          <Plus size={18} />

          <span className="hidden sm:inline">
            New Chat
          </span>

        </button>

      </div>


      {/* CHAT BODY */}

      <div
        className="flex-1 overflow-y-auto
          p-4 md:p-7"
        aria-live="polite"
      >

        {/* WELCOME SCREEN */}

        {messages.length === 0 && (

          <div className="max-w-3xl mx-auto
            text-center py-6">

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 3,
                repeat: Infinity,
              }}
              className="inline-flex items-center
                justify-center w-20 h-20
                rounded-3xl bg-blue-500/10
                border border-cyan-500/30
                shadow-[0_0_40px_#008cff25]"
            >

              <Sparkles
                size={40}
                className="text-cyan-400
                  drop-shadow-[0_0_12px_#00eaff]"
              />

            </motion.div>


            <h1 className="text-2xl md:text-4xl
              font-extrabold mt-7">

              <span className="neon-text">
                How can I help you today?
              </span>

            </h1>


            <p className="text-slate-400 text-sm
              mt-4 leading-7">

              Explore your sales, understand customer behavior
              and discover retail business insights.

            </p>


            {/* SUGGESTED QUESTIONS */}

            <div className="grid grid-cols-1
              md:grid-cols-2 gap-4 mt-8">

              {suggestions.map((item) => {

                const Icon = item.icon;

                return (

                  <motion.button
                    key={item.question}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() =>
                      sendMessage(item.question)
                    }
                    className="flex items-center gap-4
                      text-left p-5 rounded-2xl
                      border border-blue-500/25
                      bg-blue-500/5
                      hover:border-cyan-400/60
                      hover:bg-cyan-500/5 transition"
                  >

                    <Icon
                      size={23}
                      className="text-cyan-400 shrink-0"
                    />

                    <span className="text-sm
                      text-slate-200 flex-1">

                      {item.question}

                    </span>

                    <ArrowUpRight
                      size={17}
                      className="text-slate-500 shrink-0"
                    />

                  </motion.button>

                );

              })}

            </div>

          </div>

        )}


        {/* CHAT MESSAGES */}

        <div className="max-w-4xl mx-auto space-y-7">

          {messages.map((message, index) => (

            <motion.div
              key={index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex items-start gap-3
                ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
            >

              {/* AI ICON */}

              {message.role === "assistant" && (

                <div className="bg-cyan-500/10
                  border border-cyan-500/30
                  p-2.5 rounded-xl shrink-0">

                  <Bot
                    size={22}
                    className="text-cyan-400"
                  />

                </div>

              )}


              {/* MESSAGE BUBBLE */}

              <div
                className={`max-w-[85%]
                  md:max-w-[75%] rounded-2xl
                  p-4 md:p-5 text-sm
                  leading-7 break-words
                  ${
                    message.role === "user"

                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-sm"

                      : message.error

                      ? "bg-red-500/10 border border-red-500/30 text-red-300"

                      : "bg-[#0b1c38] border border-blue-500/20 text-slate-200 rounded-tl-sm"
                  }`}
              >

                {message.role === "user" ? (

                  <p className="whitespace-pre-wrap">
                    {message.content}
                  </p>

                ) : (

                  <div className="chat-markdown">

                    <ReactMarkdown>
                      {message.content}
                    </ReactMarkdown>

                  </div>

                )}


                {/* SOURCE REFERENCES */}

                {message.sources?.length > 0 && (

                  <div className="mt-5 pt-4
                    border-t border-blue-500/20">

                    <p className="text-xs font-semibold
                      text-slate-400 mb-3">

                      SOURCES

                    </p>


                    <div className="space-y-2">

                      {message.sources.map((source) => {

                        const isLink =
                          source.source.startsWith("https://");

                        const isAPI =
                          source.source.startsWith("/api/");

                        return (

                          <div key={source.id}>

                            {isLink ? (

                              <a
                                href={source.source}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex
                                  items-center gap-2
                                  text-cyan-400 text-xs
                                  hover:underline"
                              >

                                <BookOpen size={15} />

                                [{source.id}]
                                {" "}{source.filename}

                                <ExternalLink size={13} />

                              </a>

                            ) : (

                              <div className="flex items-center
                                gap-2 text-xs text-cyan-400">

                                {isAPI ? (
                                  <Database size={15} />
                                ) : (
                                  <BookOpen size={15} />
                                )}

                                [{source.id}]
                                {" "}{source.source}

                              </div>

                            )}

                          </div>

                        );

                      })}

                    </div>

                  </div>

                )}

              </div>


              {/* USER ICON */}

              {message.role === "user" && (

                <div className="bg-purple-500/15
                  border border-purple-400/30
                  p-2.5 rounded-xl shrink-0">

                  <User
                    size={22}
                    className="text-purple-400"
                  />

                </div>

              )}

            </motion.div>

          ))}


          {/* TYPING ANIMATION */}

          {loading && (

            <div className="flex items-center gap-3">

              <div className="bg-cyan-500/10
                p-2.5 rounded-xl border
                border-cyan-500/30">

                <Bot size={22} className="text-cyan-400" />

              </div>


              <div className="flex items-center gap-2
                bg-[#0b1c38] rounded-2xl
                px-6 py-5 border border-blue-500/20">

                {[0, 1, 2].map((dot) => (

                  <motion.span
                    key={dot}
                    animate={{
                      y: [0, -6, 0],
                      opacity: [0.4, 1, 0.4],
                    }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: dot * 0.15,
                    }}
                    className="w-2 h-2
                      rounded-full bg-cyan-400"
                  />

                ))}

              </div>

            </div>

          )}


          <div ref={chatEndRef} />

        </div>

      </div>


      {/* INPUT SECTION */}

      <div className="border-t border-blue-900/40
        p-4 md:p-6">

        <div className="max-w-4xl mx-auto">

          <div className="flex items-center gap-3
            rounded-2xl bg-[#040e21]
            border border-blue-500/40
            px-4 py-3
            focus-within:border-cyan-400/70
            focus-within:shadow-[0_0_20px_#00cfff15]
            transition">

            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask StockPulse AI anything about your business..."
              aria-label="Ask StockPulse AI"
              maxLength={500}
              rows={1}
              className="flex-1 bg-transparent
                text-white placeholder:text-slate-500
                outline-none resize-none text-sm
                leading-6 min-w-0"
            />


            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="neon-button p-3
                disabled:opacity-30
                disabled:cursor-not-allowed"
            >

              <Send size={19} />

            </button>

          </div>


          <div className="flex justify-between
            mt-3 gap-3 text-xs text-slate-500">

            <p>
              AI-generated responses may contain inaccuracies.
            </p>

            <p className="shrink-0">
              {input.length}/500
            </p>

          </div>

        </div>

      </div>

    </motion.div>

  );
}

export default Chatbot;