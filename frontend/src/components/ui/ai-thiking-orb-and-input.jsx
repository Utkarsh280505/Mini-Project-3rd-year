import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, MessageCircle, RotateCcw, ShieldCheck, Sparkles, X } from 'lucide-react';
import apiClient from '../../services/apiClient';
import './ai-thiking-orb-and-input.css';

const quickQuestions = [
  'How does the assessment work?',
  'What does my result mean?',
  'How is my data handled?'
];
const thinkingLabels = ['Thinking', 'Searching', 'Preparing an answer'];

export default function PatientSupportChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [thinkingIndex, setThinkingIndex] = useState(0);
  const [aiConsent, setAiConsent] = useState(false);
  const [assistantMode, setAssistantMode] = useState(null);
  const inputRef = useRef(null);
  const logRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    inputRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isLoading) {
      setThinkingIndex(0);
      return undefined;
    }
    const timer = window.setInterval(() => {
      setThinkingIndex((index) => (index + 1) % thinkingLabels.length);
    }, 1100);
    return () => window.clearInterval(timer);
  }, [isLoading]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, isLoading]);

  const ask = async (text) => {
    const cleanText = text.trim();
    if (!cleanText || isLoading || !aiConsent) return;

    setQuestion('');
    const history = messages.slice(-8).map((message) => ({
      role: message.role === 'patient' ? 'user' : 'assistant',
      content: message.text
    }));
    setMessages((current) => [...current, { role: 'patient', text: cleanText }]);
    setIsLoading(true);
    try {
      const response = await apiClient.post('/patient-support/message', {
        message: cleanText,
        history,
        providerConsent: true
      });
      setAssistantMode(response.data.mode || 'faq');
      setMessages((current) => [...current, { role: 'assistant', text: response.data.answer }]);
    } catch (error) {
      setMessages((current) => [...current, {
        role: 'assistant',
        text: error.response?.data?.error || 'Support is temporarily unavailable. Please try again or contact your clinic.'
      }]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    ask(question);
  };

  const startNewQuestion = () => {
    setMessages([]);
    setQuestion('');
    setAssistantMode(null);
    inputRef.current?.focus();
  };

  return (
    <>
      {!isOpen && (
        <button className="mo-launcher" type="button" onClick={() => setIsOpen(true)}>
          <MessageCircle size={19} aria-hidden="true" />
          <span>Patient support</span>
        </button>
      )}

      {isOpen && (
        <div
          className="mo-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <section className="mo-dialog" role="dialog" aria-modal="true" aria-labelledby="mo-title">
            <header className="mo-header">
              <div className="mo-brand">
                <span className="mo-brand-icon"><Sparkles size={18} /></span>
                <div>
                  <h2 id="mo-title">Patient support</h2>
                  <p><span className="mo-online-dot" /> {assistantMode === 'generative' ? 'AI support' : assistantMode === 'faq' ? 'FAQ support' : 'Support assistant'}</p>
                </div>
              </div>
              <div className="mo-header-actions">
                {messages.length > 0 && (
                  <button className="mo-icon-button" type="button" onClick={startNewQuestion} aria-label="Start a new question" title="New question">
                    <RotateCcw size={17} />
                  </button>
                )}
                <button className="mo-icon-button" type="button" onClick={() => setIsOpen(false)} aria-label="Close patient support">
                  <X size={19} />
                </button>
              </div>
            </header>

            <div className="mo-content">
              <aside className="mo-intro">
                <div className={`mo-orb-wrap${isLoading ? ' is-thinking' : ''}`} aria-hidden="true">
                  <div className="mo-orb-halo" />
                  <div className="mo-orb">
                    <span className="mo-orb-core" />
                    <span className="mo-orb-ring mo-orb-ring-one" />
                    <span className="mo-orb-ring mo-orb-ring-two" />
                    <span className="mo-orb-spark mo-orb-spark-one" />
                    <span className="mo-orb-spark mo-orb-spark-two" />
                  </div>
                </div>
                <p className="mo-orb-status" aria-live="polite">
                  {isLoading ? thinkingLabels[thinkingIndex] : messages.length ? 'Here to help' : 'Ask a question'}
                  {isLoading && <span className="mo-thinking-dots"><i /><i /><i /></span>}
                </p>
                <h3>How can we help?</h3>
                <p className="mo-intro-copy">Get help using your assessment and account. This assistant does not provide medical advice.</p>
                <div className="mo-safety-note"><ShieldCheck size={16} /><span>Chat history is not saved by NeuroEarly.</span></div>
              </aside>

              <div className="mo-chat-column">
                <div className="mo-messages" ref={logRef} role="log" aria-live="polite" aria-relevant="additions text">
                  {messages.length === 0 && (
                    <div className="mo-welcome-message">
                      <span className="mo-message-kicker">NEUROEARLY SUPPORT</span>
                      <p>Hi. I can help with the assessment steps, account access, and general app questions.</p>
                      <div className="mo-quick-questions">
                        {quickQuestions.map((prompt) => (
                          <button key={prompt} type="button" onClick={() => ask(prompt)} disabled={isLoading || !aiConsent}>{prompt}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  {messages.map((message, index) => (
                    <div className={`mo-message mo-message-${message.role}`} key={`${message.role}-${index}`}>
                      <span>{message.role === 'patient' ? 'You' : 'Support'}</span>
                      <p>{message.text}</p>
                    </div>
                  ))}
                  {isLoading && <div className="mo-message mo-message-assistant mo-message-pending"><span>Support</span><p>{thinkingLabels[thinkingIndex]}…</p></div>}
                </div>

                <label className="mo-ai-consent">
                  <input type="checkbox" checked={aiConsent} onChange={(event) => setAiConsent(event.target.checked)} />
                  <span>I understand questions may be sent to the configured AI provider. I will not enter names, identifying details, or personal health information.</span>
                </label>
                <form className="mo-composer" onSubmit={handleSubmit}>
                  <input
                    ref={inputRef}
                    value={question}
                    maxLength={500}
                    onChange={(event) => setQuestion(event.target.value)}
                    placeholder="Ask a question"
                    aria-label="Ask patient support a question"
                    autoComplete="off"
                    disabled={isLoading || !aiConsent}
                  />
                  <button type="submit" aria-label="Send question" disabled={!question.trim() || isLoading || !aiConsent}>
                    <ArrowUp size={19} />
                  </button>
                </form>
                <p className="mo-disclaimer">AI answers can be inaccurate and are for app support only. For symptoms, treatment, or personal health concerns, contact your clinician.</p>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}