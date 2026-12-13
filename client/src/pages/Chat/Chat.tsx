import { useEffect, useRef, useState } from 'react';
import type { Dispatch, KeyboardEvent, SetStateAction } from 'react';
import { useOutletContext } from 'react-router-dom';
import ReactMarkdown, { type Components } from 'react-markdown';
import './Chat.css';
import { createChat, getChat, getChats, sendMessage } from '../../utils/api';
import type { Chat as ChatType, Message as MessageType } from '../../utils/api';

type ChatOutletContext = {
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: Dispatch<SetStateAction<boolean>>;
};

const MESSAGE_LOAD_RETRY_INCREMENT = 1;
const CHAT_INPUT_ROWS = 1;
const CHAT_NEW_ICON_SIZE = 16;
const CHAT_SEND_ICON_SIZE = 24;

const markdownComponents: Components = {
  h1: ({ children }) => <h2 className="chat__assistant-heading">{children}</h2>,
  h2: ({ children }) => <h3 className="chat__assistant-heading">{children}</h3>,
  h3: ({ children }) => <h4 className="chat__assistant-heading">{children}</h4>,
  h4: ({ children }) => <h5 className="chat__assistant-heading">{children}</h5>,
  h5: ({ children }) => <h6 className="chat__assistant-heading">{children}</h6>,
  h6: ({ children }) => <h6 className="chat__assistant-heading">{children}</h6>,
  ul: ({ children }) => (
    <ul className="chat__assistant-list chat__assistant-list_unordered">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="chat__assistant-list chat__assistant-list_ordered">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="chat__assistant-list-item">{children}</li>
  ),
  hr: () => <hr className="chat__assistant-rule" />,
  pre: ({ children }) => <pre className="chat__assistant-pre">{children}</pre>,
  code: ({ children }) => (
    <code className="chat__assistant-code">{children}</code>
  ),
  a: ({ children, href }) => (
    <a className="chat__assistant-link" href={href}>
      {children}
    </a>
  ),
};

export default function Chat() {
  const { isMobileMenuOpen, setIsMobileMenuOpen } =
    useOutletContext<ChatOutletContext>();
  const messagesEndRef = useRef<HTMLLIElement>(null);
  const [chats, setChats] = useState<ChatType[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatsError, setChatsError] = useState<string | null>(null);
  const [isLoadingChats, setIsLoadingChats] = useState<boolean>(true);
  const [isCreatingChat, setIsCreatingChat] = useState<boolean>(false);
  const [newChatTitle, setNewChatTitle] = useState<string>('');
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [isLoadingMessages, setIsLoadingMessages] = useState<boolean>(false);
  const [messageLoadAttempt, setMessageLoadAttempt] = useState<number>(0);
  const [input, setInput] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });
  }, [messages]);

  useEffect(() => {
    const loadChats = async () => {
      try {
        const response = await getChats();
        if (!response.success || response.data === null) {
          throw new Error(response.error?.message ?? 'Failed to load chats.');
        }
        setChats(response.data);
      } catch {
        setChatsError('Failed to load chats.');
      } finally {
        setIsLoadingChats(false);
      }
    };

    void loadChats();
  }, []);

  useEffect(() => {
    if (!activeChatId) {
      return;
    }

    let isCurrent = true;
    const loadChatMessages = async () => {
      setMessages([]);
      setMessagesError(null);
      setIsLoadingMessages(true);

      try {
        const response = await getChat(activeChatId);
        if (!response.success || response.data === null) {
          throw new Error(
            response.error?.message ?? 'Failed to load messages.',
          );
        }
        if (isCurrent) {
          setMessages(response.data.messages);
        }
      } catch {
        if (isCurrent) {
          setMessagesError('Failed to load messages.');
        }
      } finally {
        if (isCurrent) {
          setIsLoadingMessages(false);
        }
      }
    };

    void loadChatMessages();
    return () => {
      isCurrent = false;
    };
  }, [activeChatId, messageLoadAttempt]);

  const handleCreateChat = async () => {
    const title = newChatTitle.trim() || 'New Chat';
    setIsCreatingChat(false);
    setNewChatTitle('');
    setChatsError(null);

    try {
      const response = await createChat(title);
      if (response.success && response.data) {
        const createdChat = response.data;
        setChats((currentChats) => [createdChat, ...currentChats]);
        setIsMobileMenuOpen(false);
        setInput('');
        setIsSending(false);
        setIsLoadingMessages(true);
        setActiveChatId(createdChat._id);
      } else {
        setChatsError(response.error?.message ?? 'Failed to create chat.');
      }
    } catch {
      setChatsError('Failed to create chat.');
    }
  };

  const handleSelectChat = (chatId: string) => {
    setIsMobileMenuOpen(false);
    if (chatId === activeChatId) {
      return;
    }

    setMessages([]);
    setMessagesError(null);
    setInput('');
    setIsSending(false);
    setIsLoadingMessages(true);
    setActiveChatId(chatId);
  };

  const handleRetryMessages = () => {
    setMessagesError(null);
    setIsLoadingMessages(true);
    setMessageLoadAttempt((attempt) => attempt + MESSAGE_LOAD_RETRY_INCREMENT);
  };

  const handleStartNewChat = () => {
    setIsCreatingChat(true);
    setIsMobileMenuOpen(true);
  };

  const handleSend = async () => {
    const messageText = input.trim();
    if (!messageText || !activeChatId || isSending) {
      return;
    }

    const userMessage: MessageType = {
      _id: Date.now().toString(),
      chatId: activeChatId,
      role: 'user',
      content: messageText,
      createdAt: new Date().toISOString(),
    };

    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setInput('');
    setIsSending(true);

    try {
      const response = await sendMessage(activeChatId, messageText);
      const serverMessages = response.data;
      if (!response.success || serverMessages === null) {
        throw new Error(response.error?.message ?? 'Failed to send message.');
      }
      setMessages((currentMessages) => [
        ...currentMessages.filter((message) => message._id !== userMessage._id),
        ...serverMessages,
      ]);
    } catch {
      const errorMessage: MessageType = {
        _id: Date.now().toString(),
        chatId: activeChatId,
        role: 'assistant',
        content: 'Something went wrong. Please try again.',
        createdAt: new Date().toISOString(),
      };
      setMessages((currentMessages) => [...currentMessages, errorMessage]);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  };

  const hasLoadedMessages =
    activeChatId !== null &&
    !isLoadingMessages &&
    messagesError === null &&
    messages.length > 0;
  const hasEmptyActiveChat =
    activeChatId !== null &&
    !isLoadingMessages &&
    messagesError === null &&
    messages.length === 0;
  const hasMessageError =
    activeChatId !== null && !isLoadingMessages && messagesError !== null;
  const hasNoActiveChat =
    activeChatId === null &&
    !isLoadingChats &&
    chatsError === null &&
    messagesError === null &&
    !isLoadingMessages;
  const hasNoChats = hasNoActiveChat && chats.length === 0;
  const chatClassName = hasLoadedMessages
    ? 'chat chat_loaded'
    : hasMessageError
      ? 'chat chat_error'
      : hasNoChats
        ? 'chat chat_unselected chat_no_chats'
        : hasNoActiveChat
          ? 'chat chat_unselected'
          : hasEmptyActiveChat
            ? 'chat chat_empty'
            : 'chat';

  return (
    <div className={chatClassName}>
      <h1 className="chat__page-title">Chat</h1>
      <aside
        className={
          isMobileMenuOpen
            ? 'chat__sidebar chat__sidebar_open'
            : 'chat__sidebar'
        }
        aria-label="Conversations"
      >
        <div className="chat__menu">
          <button
            className="chat__new-btn"
            type="button"
            onClick={handleStartNewChat}
          >
            <span className="chat__new-btn-content">
              <svg
                className="chat__new-btn-icon"
                width={CHAT_NEW_ICON_SIZE}
                height={CHAT_NEW_ICON_SIZE}
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M8 3.5v9M3.5 8h9"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <span>New Chat</span>
            </span>
          </button>
          {isCreatingChat && (
            <input
              className="chat__title-input"
              type="text"
              placeholder="Chat name"
              value={newChatTitle}
              onChange={(event) => setNewChatTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  void handleCreateChat();
                }
                if (event.key === 'Escape') {
                  setIsCreatingChat(false);
                  setNewChatTitle('');
                }
              }}
              autoFocus
            />
          )}
          {isLoadingChats && (
            <p className="chat__sidebar-message" role="status">
              Loading…
            </p>
          )}
          {!isLoadingChats && chatsError !== null && (
            <p className="chat__sidebar-message" role="alert">
              {chatsError}
            </p>
          )}
          <ul className="chat__list">
            {chats.map((chat) => (
              <li className="chat__list-item" key={chat._id}>
                <button
                  className={
                    chat._id === activeChatId
                      ? 'chat__item chat__item_active'
                      : 'chat__item'
                  }
                  type="button"
                  aria-pressed={chat._id === activeChatId}
                  onClick={() => handleSelectChat(chat._id)}
                >
                  {chat.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <div className="chat__main">
        {hasNoActiveChat && (
          <div className="chat__no-messages">
            <p className="chat__empty-prompt">
              Create a new chat or select an existing one to start the
              conversation.
            </p>
            <button
              className="chat__empty-btn"
              type="button"
              onClick={handleStartNewChat}
            >
              Start a new chat
            </button>
          </div>
        )}
        {activeChatId !== null && isLoadingMessages && (
          <p className="chat__no-messages" role="status">
            Loading messages…
          </p>
        )}
        {hasMessageError && (
          <div className="chat__error" role="alert">
            <img className="chat__error-icon" src="/warning-icon.png" alt="" />
            <div className="chat__error-message">
              <div className="chat__error-text-block">
                <h2 className="chat__error-title">Something went wrong</h2>
                <p className="chat__error-description">{messagesError}</p>
              </div>
              <button
                className="chat__error-retry"
                type="button"
                onClick={handleRetryMessages}
              >
                Try again
              </button>
            </div>
          </div>
        )}
        {activeChatId !== null &&
          !isLoadingMessages &&
          messagesError === null && (
            <>
              {hasEmptyActiveChat && (
                <div className="chat__empty-container">
                  <div className="chat__no-messages chat__empty-intro">
                    <h2 className="chat__empty-title">No messages yet</h2>
                    <p className="chat__empty-description">
                      This conversation is ready to get started.
                    </p>
                  </div>
                </div>
              )}
              {messages.length > 0 && (
                <ul className="chat__messages">
                  {messages.map((message) => (
                    <li
                      className={`chat__message chat__message_${message.role}`}
                      key={message._id}
                    >
                      <span className="chat__message-role">
                        {message.role === 'assistant' ? 'Mesh AI' : 'You'}
                      </span>
                      {message.role === 'assistant' ? (
                        <div className="chat__assistant-response">
                          <ReactMarkdown components={markdownComponents}>
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <p className="chat__message-content">
                          {message.content}
                        </p>
                      )}
                    </li>
                  ))}
                  {isSending && (
                    <li className="chat__message chat__message_assistant chat__message_thinking">
                      Thinking…
                    </li>
                  )}
                  <li className="chat__messages-end" ref={messagesEndRef} />
                </ul>
              )}
              <div className="chat__input-bar">
                <textarea
                  className="chat__input"
                  placeholder="Ask any question"
                  aria-label="Ask any question"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isSending}
                  rows={CHAT_INPUT_ROWS}
                />
                <button
                  className="chat__send"
                  type="button"
                  aria-label="Send message"
                  disabled={isSending || !input.trim()}
                  onClick={() => void handleSend()}
                >
                  <svg
                    className="chat__send-icon"
                    width={CHAT_SEND_ICON_SIZE}
                    height={CHAT_SEND_ICON_SIZE}
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M21 3 10.5 13.5m10.5-10.5-6.7 18-4-7.3L3 10l18-7Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </>
          )}
      </div>
    </div>
  );
}
