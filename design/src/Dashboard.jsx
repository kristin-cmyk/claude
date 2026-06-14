/* Dashboard.jsx — per-client analytics overview */
const { Icon, PlatformIcon, PLATFORMS, clientAnalytics,
        DeltaPill, MiniSpark, StackedBars, Donut, SegTabs, Swatch, Report } = window;

function KpiCard({ kpi, color }) {
  return (
    <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 13, color: 'var(--ink-2)', fontWeight: 500 }}>{kpi.label}</span>
        <DeltaPill value={kpi.delta} size="sm" />
      </div>
      <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-.6px', lineHeight: 1.1, marginTop: 2 }}>{kpi.value}</div>
      <div style={{ marginTop: 8 }}><MiniSpark data={kpi.spark} color={color} w={180} h={42} /></div>
    </div>
  );
}

function Dashboard({ client }) {
  const [range, setRange] = React.useState('14d');
  const [reportOpen, setReportOpen] = React.useState(false);
  const a = React.useMemo(() => clientAnalytics(client, range), [client, range]);
  const kpiColors = ['var(--brand)', 'var(--green)', '#A974FF', '#FF9D7A'];

  return (
    <div className="page stagger">
      {/* greeting row */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div className="scribble" style={{ fontSize: 22, lineHeight: 1 }}>Good morning, Kristin 👋</div>
          <h2 style={{ margin: '4px 0 0', fontSize: 25, fontWeight: 700, letterSpacing: '-.6px' }}>How <span style={{ color: 'var(--brand)' }}>{client.name}</span> is performing</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SegTabs value={range} onChange={setRange}
            tabs={[{value:'7d',label:'7 days'},{value:'14d',label:'14 days'},{value:'30d',label:'30 days'}]} />
          <button className="btn btn-dark" onClick={() => setReportOpen(true)}><Icon name="arrowDR" size={15} /> Export report</button>
        </div>
      </div>

      {/* KPI grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 16 }}>
        {a.kpis.map((k, i) => <KpiCard key={k.key} kpi={k} color={kpiColors[i]} />)}
      </div>

      {/* main two-col */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: 16, marginBottom: 16 }}>
        <div className="card card-pad">
          <div className="section-head">
            <h2>Reach by platform</h2>
            <span className="scribble">trending up ↗</span>
            <div className="spacer" />
            <span className="chip chip-green"><Icon name="arrowUp" size={12} stroke={2.6} /> {a.kpis[0].delta}% vs last period</span>
          </div>
          <StackedBars series={a.series} keys={a.stackKeys} />
        </div>

        {/* audience */}
        <div className="card card-pad">
          <div className="section-head"><h2>Audience</h2></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ position: 'relative', flex: 'none' }}>
              <Donut segments={a.audience} size={148} thickness={22} />
              <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1 }}>{a.totalReach}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>total reach</div>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
              {a.audience.map(au => (
                <div key={au.label} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13 }}>
                  <span style={{ width: 11, height: 11, borderRadius: 3, background: au.color, flex: 'none' }} />
                  <span style={{ color: 'var(--ink-2)', fontWeight: 500 }}>{au.label}</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 700 }}>{au.value}%</span>
                </div>
              ))}
            </div>
          </div>
          <hr className="divider" style={{ margin: '16px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
            <div><div style={{ color: 'var(--ink-3)' }}>Top location</div><div style={{ fontWeight: 600, marginTop: 2 }}>{a.meta.topLocation}</div></div>
            <div><div style={{ color: 'var(--ink-3)' }}>Peak hour</div><div style={{ fontWeight: 600, marginTop: 2 }}>{a.meta.peakHour}</div></div>
            <div><div style={{ color: 'var(--ink-3)' }}>Split</div><div style={{ fontWeight: 600, marginTop: 2 }}>{a.meta.fSplit}% F · {a.meta.mSplit}% M</div></div>
          </div>
        </div>
      </div>

      {/* platform table + top posts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 16 }}>
        <div className="card card-pad">
          <div className="section-head"><h2>Platform breakdown</h2></div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr .9fr .8fr', gap: 8,
              fontSize: 11, color: 'var(--ink-3)', fontWeight: 600, textTransform: 'uppercase',
              letterSpacing: '.04em', padding: '0 4px 10px' }}>
              <span>Platform</span><span>Reach</span><span>Engage</span><span>Rate</span><span style={{textAlign:'right'}}>Trend</span>
            </div>
            {a.platformPerf.map(p => (
              <div key={p.platform} style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr .9fr .8fr',
                gap: 8, alignItems: 'center', padding: '11px 4px', borderTop: '1px solid var(--line)', fontSize: 13.5 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600 }}>
                  <PlatformIcon platform={p.platform} size={30} />{PLATFORMS[p.platform].label}
                </span>
                <span style={{ fontWeight: 600 }}>{p.reach}</span>
                <span style={{ color: 'var(--ink-2)' }}>{p.eng}</span>
                <span style={{ color: 'var(--ink-2)' }}>{p.rate}</span>
                <span style={{ textAlign: 'right' }}><DeltaPill value={p.delta} size="sm" /></span>
              </div>
            ))}
          </div>
        </div>

        <div className="card card-pad">
          <div className="section-head"><h2>Top posts</h2><div className="spacer" /><span style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 500 }}>this period</span></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {a.topPosts.map((p, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: 'none' }}>
                  <Swatch img={p.img} style={{ width: 56, height: 56, borderRadius: 12 }} />
                  <span style={{ position: 'absolute', bottom: -5, right: -5 }}><PlatformIcon platform={p.platform} size={24} ring /></span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1.35, display: '-webkit-box',
                    WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.text}</div>
                  <div style={{ display: 'flex', gap: 12, marginTop: 5, fontSize: 11.5, color: 'var(--ink-3)', fontWeight: 500 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="eye" size={13} />{p.reach}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="heart" size={13} />{p.likes}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="comment" size={13} />{p.comments}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {reportOpen && <Report client={client} analytics={a} range={range} onClose={() => setReportOpen(false)} />}
    </div>
  );
}

Object.assign(window, { Dashboard });
