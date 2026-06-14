/* AIAssistant.jsx — slide-in helper panel */
const { Icon, PlatformIcon, PLATFORMS, AI_PROMPTS, AI_CAPTIONS, BEST_TIMES, clientContent } = window;

function TypingDots() {
  return <div className="ai-bubble bot" style={{ display: 'flex', gap: 5, alignItems: 'center', width: 'fit-content' }}>
    <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" /></div>;
}

function BestTimesCard({ times }) {
  const list = times && times.length ? times : BEST_TIMES;
  return (
    <div className="ai-bubble bot" style={{ maxWidth: '100%', padding: 13 }}>
      <div style={{ fontWeight: 600, marginBottom: 9, display: 'flex', alignItems: 'center', gap: 7 }}><Icon name="clock" size={15} style={{ color: 'var(--brand)' }} />Best times this week</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {list.map(b => (
          <div key={b.platform} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <PlatformIcon platform={b.platform} size={24} />
            <span style={{ fontSize: 12.5, fontWeight: 600, flex: 'none', width: 64 }}>{PLATFORMS[b.platform].label}</span>
            <span style={{ fontSize: 12.5, fontWeight: 600 }}>{b.time}</span>
            <div style={{ flex: 1, height: 6, borderRadius: 4, background: 'var(--surface)', overflow: 'hidden', marginLeft: 4 }}>
              <div style={{ width: b.score + '%', height: '100%', background: 'var(--green)', borderRadius: 4 }} />
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--green)' }}>{b.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CaptionCard({ text, onUse }) {
  return (
    <div className="ai-bubble bot" style={{ maxWidth: '100%' }}>
      <div style={{ marginBottom: 9 }}>{text}</div>
      <div style={{ display: 'flex', gap: 7 }}>
        <button className="btn btn-sm btn-primary" onClick={onUse}><Icon name="check" size={13} stroke={3} /> Use this</button>
        <button className="btn btn-sm btn-ghost"><Icon name="refresh" size={13} /> Regenerate</button>
      </div>
    </div>
  );
}

function AIAssistant({ open, onClose, client }) {
  const content = clientContent(client);
  const cname = (client && client.name) || 'your client';
  const initial = [
    { who: 'bot', kind: 'text', text: "Hey Kristin 👋 I'm your content copilot. I can write captions, suggest the best times to post, or repurpose a post for every platform — right now we're working on " + cname + ". What are we making today?" },
  ];
  const [msgs, setMsgs] = React.useState(initial);
  const [input, setInput] = React.useState('');
  const [typing, setTyping] = React.useState(false);
  const bodyRef = React.useRef(null);

  React.useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; }, [msgs, typing]);

  const respond = (q) => {
    setMsgs(m => [...m, { who: 'me', kind: 'text', text: q }]);
    setTyping(true);
    const lower = q.toLowerCase();
    const caps = content.captions;
    setTimeout(() => {
      setTyping(false);
      if (lower.includes('time') || lower.includes('when')) {
        setMsgs(m => [...m, { who: 'bot', kind: 'text', text: 'Based on ' + cname + '\u2019s audience activity, here are this week\u2019s top windows 👇' }, { who: 'bot', kind: 'times' }]);
      } else {
        setMsgs(m => [...m, { who: 'bot', kind: 'text', text: 'Love it. Here are two on-brand caption options for ' + cname + ' — punchy, with a hook and a CTA:' },
          { who: 'bot', kind: 'caption', text: caps[0] }, { who: 'bot', kind: 'caption', text: caps[caps.length - 1] }]);
      }
    }, 1100);
  };

  const send = () => { if (!input.trim()) return; respond(input.trim()); setInput(''); };

  return (
    <React.Fragment>
      <div className={'ai-scrim' + (open ? ' open' : '')} onClick={onClose} />
      <aside className={'ai-panel' + (open ? ' open' : '')} aria-hidden={!open}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '17px 18px', borderBottom: '1px solid var(--line)' }}>
          <span style={{ width: 38, height: 38, borderRadius: 12, background: 'linear-gradient(135deg,#FF74EC,#A974FF)', display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-pink)' }}><Icon name="sparkle" size={20} fill style={{ color: '#fff' }} /></span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Copilot</div>
            <div style={{ fontSize: 11.5, color: 'var(--green)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--green)' }} />Online · powered by AI</div>
          </div>
          <button className="icon-btn" style={{ border: 'none', background: 'var(--surface-2)' }} onClick={onClose}><Icon name="plus" size={18} style={{ transform: 'rotate(45deg)' }} /></button>
        </div>

        <div ref={bodyRef} className="scroll-area" style={{ flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {msgs.map((m, i) => {
            if (m.kind === 'times') return <BestTimesCard key={i} times={content.bestTimes} />;
            if (m.kind === 'caption') return <CaptionCard key={i} text={m.text} onUse={onClose} />;
            return <div key={i} className={'ai-bubble ' + (m.who === 'me' ? 'me' : 'bot')} style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>;
          })}
          {typing && <TypingDots />}
          {msgs.length <= 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
              {content.prompts.map(p => (
                <button key={p} className="ai-suggest" onClick={() => respond(p)}>
                  <Icon name="sparkle" size={15} fill style={{ color: 'var(--brand)', flex: 'none' }} />{p}
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ padding: 14, borderTop: '1px solid var(--line)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, background: 'var(--surface-2)', border: '1px solid var(--line-2)', borderRadius: 14, padding: '8px 8px 8px 14px' }}>
            <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Ask Copilot anything…"
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
              rows={1} style={{ flex: 1, border: 'none', outline: 'none', resize: 'none', font: 'inherit', fontSize: 13.5, background: 'transparent', color: 'var(--ink-1)', maxHeight: 90, lineHeight: 1.45, paddingTop: 4 }} />
            <button className="btn btn-primary btn-icon-only" style={{ borderRadius: 11 }} onClick={send}><Icon name="send" size={17} /></button>
          </div>
          <div style={{ fontSize: 10.5, color: 'var(--ink-3)', textAlign: 'center', marginTop: 7 }}>Copilot can make mistakes. Review before publishing.</div>
        </div>
      </aside>
    </React.Fragment>
  );
}

Object.assign(window, { AIAssistant });
