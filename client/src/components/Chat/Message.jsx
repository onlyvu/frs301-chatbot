import { motion } from 'framer-motion';
import { User, Bot, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useState } from 'react';

const Message = ({ message, index }) => {
  const [copiedCode, setCopiedCode] = useState(null);
  const isUser = message.role === 'user';

  const copyToClipboard = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('vi-VN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      {!isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
          <Bot size={20} className="text-white" />
        </div>
      )}

      <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[80%]`}>
        <div
          className={`rounded-2xl p-4 ${
            isUser
              ? 'bg-gradient-to-r from-primary to-secondary text-white'
              : 'glass text-white'
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="markdown-body prose prose-invert max-w-none">
              <ReactMarkdown
                components={{
                  code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const codeString = String(children).replace(/\n$/, '');
                    const codeId = `code-${index}-${Math.random()}`;

                    return !inline && match ? (
                      <div className="relative group">
                        <button
                          onClick={() => copyToClipboard(codeString, codeId)}
                          className="absolute right-2 top-2 glass-strong px-3 py-1.5 rounded-lg flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-white/20"
                        >
                          {copiedCode === codeId ? (
                            <>
                              <Check size={16} className="text-accent" />
                              <span className="text-xs text-accent">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy size={16} />
                              <span className="text-xs">Copy</span>
                            </>
                          )}
                        </button>
                        <SyntaxHighlighter
                          style={vscDarkPlus}
                          language={match[1]}
                          PreTag="div"
                          customStyle={{
                            margin: 0,
                            borderRadius: '0.5rem',
                            background: 'rgba(20, 27, 45, 0.8)',
                          }}
                          {...props}
                        >
                          {codeString}
                        </SyntaxHighlighter>
                      </div>
                    ) : (
                      <code className="bg-cardBg/50 px-2 py-0.5 rounded text-primary" {...props}>
                        {children}
                      </code>
                    );
                  },
                  h2: ({ children }) => (
                    <h2 className="text-2xl font-bold mt-6 mb-4 text-primary flex items-center gap-2">
                      {children}
                    </h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="text-xl font-semibold mt-4 mb-3 text-secondary">
                      {children}
                    </h3>
                  ),
                  ul: ({ children }) => (
                    <ul className="ml-6 my-2 space-y-1 list-disc marker:text-primary">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="ml-6 my-2 space-y-1 list-decimal marker:text-primary">
                      {children}
                    </ol>
                  ),
                  li: ({ children }) => (
                    <li className="my-1 leading-relaxed">{children}</li>
                  ),
                  p: ({ children }) => (
                    <p className="my-2 leading-relaxed text-gray-200">{children}</p>
                  ),
                  table: ({ children }) => (
                    <div className="overflow-x-auto my-4">
                      <table className="w-full border-collapse">{children}</table>
                    </div>
                  ),
                  th: ({ children }) => (
                    <th className="border border-white/10 px-4 py-2 bg-cardBg font-semibold text-left">
                      {children}
                    </th>
                  ),
                  td: ({ children }) => (
                    <td className="border border-white/10 px-4 py-2">{children}</td>
                  ),
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-primary pl-4 my-4 italic text-gray-300">
                      {children}
                    </blockquote>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-bold text-primary">{children}</strong>
                  ),
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>
        <span className="text-xs text-gray-500 mt-1">
          {formatTime(message.timestamp)}
        </span>
      </div>

      {isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center shadow-lg">
          <User size={20} className="text-white" />
        </div>
      )}
    </motion.div>
  );
};

export default Message;

