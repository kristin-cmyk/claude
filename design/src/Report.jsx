/* Report.jsx — branded, printable marketing report overlay */
const { Icon, PlatformIcon, PLATFORMS, PLATFORM_ORDER, StackedBars, Donut, DeltaPill } = window;

function RKpi({ label, value, delta }) {
  const up = delta >= 0;
  return (
    <div style={{ border: '1px solid #ECEAF0', borderRadius: 14, padding: '15px 16px', background: '#fff' }}>
      <div style={{ fontSize: 12, color: '#5B5666', fontWeight: 500 }}>{label}</div>
      <div style={{ fontSize: 27, fontWeight: 700, letterSpacing: '-.5px', margin: '3px 0 5px', color: '#18141F' }}>{value}</div>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11.5, fontWeight: 700,
        color: up ? '#16894B' : '#D23F5E', background: up ? '#E3F6EC' : '#FDE6EB', padding: '2px 8px', borderRadius: 20 }}>
        <Icon name="arrowUp" size={11} stroke={2.6} style={{ transform: up ? 'none' : 'rotate(180deg)' }} />{Math.abs(delta)}%
      </span>
    </div>
  );
}

function Report({ client, analytics: a, range, onClose }) {
  const connected = client.accounts.filter(x => x.connected);
  const topPlatform = a.platformPerf[0] ? PLATFORMS[a.platformPerf[0].platform].label : '—';
  const today = new Date(2026, 5, 13).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="report-overlay">
      {/* toolbar (screen only) */}
      <div className="report-bar">
        <button className="btn btn-soft btn-sm" onClick={onClose}><Icon name="chevL" size={15} /> Back to dashboard</button>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 500 }}>Tip: choose “Save as PDF” in the print dialog</span>
        <button className="btn btn-ghost btn-sm" onClick={() => window.print()}><Icon name="copy" size={15} /> Print</button>
        <button className="btn btn-primary btn-sm" onClick={() => window.print()}><Icon name="arrowDR" size={15} /> Download PDF</button>
      </div>

      <div className="report-scroll">
        <div className="report-print" style={{ background: '#fff', color: '#18141F' }}>
          {/* header band */}
          <div className="rpt-header" style={{ background: client.color }}>
            <div style={{ position: 'relative', zIndex: 2 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 20 }}>
                <span style={{ width: 30, height: 30, borderRadius: 9, background: 'rgba(255,255,255,.22)', display: 'grid', placeItems: 'center' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2 11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>
                </span>
                <span style={{ fontWeight: 700, fontSize: 16, color: '#fff', letterSpacing: '-.3px' }}>CoreCast</span>
                <span style={{ fontSize: 11.5, color: 'rgba(255,255,255,.8)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.1em', marginLeft: 4 }}>Marketing Report</span>
              </div>
              <div style={{ fontSize: 33, fontWeight: 800, color: '#fff', letterSpacing: '-.8px', lineHeight: 1.05 }}>{client.name}</div>
              <div style={{ display: 'flex', gap: 18, marginTop: 12, color: '#fff', whiteSpace: 'nowrap' }}>
                <div><div style={{ fontSize: 11, opacity: .8 }}>Reporting period</div><div style={{ fontWeight: 700, fontSize: 13.5 }}>{a.rangeLabel}</div></div>
                <div style={{ width: 1, background: 'rgba(255,255,255,.3)' }} />
                <div><div style={{ fontSize: 11, opacity: .8 }}>Generated</div><div style={{ fontWeight: 700, fontSize: 13.5 }}>{today}</div></div>
                <div style={{ width: 1, background: 'rgba(255,255,255,.3)' }} />
                <div><div style={{ fontSize: 11, opacity: .8 }}>Active channels</div><div style={{ fontWeight: 700, fontSize: 13.5 }}>{connected.length} connected</div></div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 5, position: 'relative', zIndex: 2, alignSelf: 'flex-end' }}>
              {connected.slice(0, 7).map((acct, i) => (
                <span key={acct.platform} style={{ marginLeft: i ? -6 : 0 }}><PlatformIcon platform={acct.platform} size={32} ring /></span>
              ))}
            </div>
          </div>

          <div className="rpt-body">
            {/* exec summary */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: '#F7F7F9', border: '1px solid #ECEAF0', borderRadius: 14, padding: 16, marginBottom: 22 }}>
              <span style={{ width: 34, height: 34, borderRadius: 10, background: '#FFE9FB', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name="sparkle" size={17} fill style={{ color: '#FF74EC' }} /></span>
              <div style={{ fontSize: 13.5, lineHeight: 1.5, color: '#3a3540' }}>
                <b style={{ color: '#18141F' }}>Executive summary.</b> Over the {a.rangeLabel.toLowerCase()}, {client.name} reached <b style={{ color: '#18141F' }}>{a.totalReach}</b> people across {connected.length} channels — up <b style={{ color: '#16894B' }}>{a.kpis[0].delta}%</b> versus the prior period. <b style={{ color: '#18141F' }}>{topPlatform}</b> was the strongest performer, and engagement held at <b style={{ color: '#18141F' }}>{a.kpis[3].value}</b>.
              </div>
            </div>

            <div className="rpt-section-label">Performance at a glance</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 26 }}>
              {a.kpis.map(k => <RKpi key={k.key} label={k.label} value={k.value} delta={k.delta} />)}
            </div>

            <div className="rpt-section-label">Reach by platform</div>
            <div style={{ border: '1px solid #ECEAF0', borderRadius: 14, padding: 18, marginBottom: 26, background: '#fff' }}>
              <StackedBars series={a.series} keys={a.stackKeys} height={180} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 18, marginBottom: 26 }}>
              <div>
                <div className="rpt-section-label">Channel breakdown</div>
                <div style={{ border: '1px solid #ECEAF0', borderRadius: 14, overflow: 'hidden' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr .8fr', gap: 6, fontSize: 10.5, color: '#908B9C', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', padding: '10px 14px', background: '#F7F7F9' }}>
                    <span>Platform</span><span>Reach</span><span>Engage</span><span style={{ textAlign: 'right' }}>Rate</span>
                  </div>
                  {a.platformPerf.map(p => (
                    <div key={p.platform} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr .8fr', gap: 6, alignItems: 'center', padding: '10px 14px', borderTop: '1px solid #ECEAF0', fontSize: 13 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 9, fontWeight: 600 }}><PlatformIcon platform={p.platform} size={26} />{PLATFORMS[p.platform].label}</span>
                      <span style={{ fontWeight: 600 }}>{p.reach}</span>
                      <span style={{ color: '#5B5666' }}>{p.eng}</span>
                      <span style={{ textAlign: 'right', fontWeight: 600 }}>{p.rate}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="rpt-section-label">Audience</div>
                <div style={{ border: '1px solid #ECEAF0', borderRadius: 14, padding: 18, background: '#fff' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ position: 'relative', flex: 'none' }}>
                      <Donut segments={a.audience} size={108} thickness={17} />
                      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
                        <div style={{ fontSize: 11, color: '#908B9C', fontWeight: 600 }}>Age<br/>split</div>
                      </div>
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
                      {a.audience.map(au => (
                        <div key={au.label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
                          <span style={{ width: 10, height: 10, borderRadius: 3, background: au.color, flex: 'none' }} />
                          <span style={{ color: '#5B5666' }}>{au.label}</span><span style={{ marginLeft: 'auto', fontWeight: 700 }}>{au.value}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, paddingTop: 13, borderTop: '1px solid #ECEAF0', fontSize: 12 }}>
                    <div><div style={{ color: '#908B9C' }}>Peak</div><div style={{ fontWeight: 600 }}>{a.meta.peakHour}</div></div>
                    <div><div style={{ color: '#908B9C' }}>Split</div><div style={{ fontWeight: 600 }}>{a.meta.fSplit}% F · {a.meta.mSplit}% M</div></div>
                    <div><div style={{ color: '#908B9C' }}>Location</div><div style={{ fontWeight: 600 }}>{a.meta.topLocation}</div></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rpt-section-label">Top performing content</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 8 }}>
              {a.topPosts.map((p, i) => (
                <div key={i} style={{ border: '1px solid #ECEAF0', borderRadius: 14, overflow: 'hidden', background: '#fff' }}>
                  <div style={{ position: 'relative', height: 96, background: window.IMG_SWATCHES[p.img] }}>
                    <span style={{ position: 'absolute', top: 8, left: 8 }}><PlatformIcon platform={p.platform} size={24} ring /></span>
                  </div>
                  <div style={{ padding: 12 }}>
                    <div style={{ fontSize: 12, lineHeight: 1.4, fontWeight: 500, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: 34 }}>{p.text}</div>
                    <div style={{ display: 'flex', gap: 10, marginTop: 8, fontSize: 11, color: '#908B9C', fontWeight: 600 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Icon name="eye" size={12} />{p.reach}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Icon name="heart" size={12} />{p.likes}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Icon name="comment" size={12} />{p.comments}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* footer */}
          <div className="rpt-footer">
            <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{ width: 22, height: 22, borderRadius: 6, background: '#FF74EC', display: 'grid', placeItems: 'center' }}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#18141F" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2 11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg></span>
              Prepared by <b>CORE Agency</b> · CoreCast
            </span>
            <span>Confidential · {client.name} · {today}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { Report });
