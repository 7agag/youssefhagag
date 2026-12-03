import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Copy, ExternalLink, Github, Mail, Menu, Moon, Sun, X } from 'lucide-react'
import { en } from '../content/en'
import { ar } from '../content/ar'
import { projects, screenPreviews, snapshotCards, toolNames, type Project, type ProjectId } from '../content/projects'
import { buildEmailUrl, buildWhatsAppUrl, EMAIL, WHATSAPP_NUMBER, type Brief, isSnapshotVisible } from '../lib/contact'
import { track } from '../lib/analytics'

type Lang = 'en' | 'ar'
export function Portfolio({ lang }: { lang: Lang }) {
  const t = lang === 'en' ? en : ar
  const rtl = lang === 'ar'
  const [dark, setDark] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)
  const [drawer, setDrawer] = useState<ProjectId | null>(null)
  const [modal, setModal] = useState<number | null>(null)
  const [openQA, setOpenQA] = useState(0)
  const [showGrid, setShowGrid] = useState(false)
  const [screenIndex, setScreenIndex] = useState(0)
  const [toast, setToast] = useState('')
  const [brief, setBrief] = useState<Brief>({ name: '', contact: '', purpose: t.purposes[0], message: '' })
  const [reveal, setReveal] = useState(false)
  const [themeReady, setThemeReady] = useState(false)
  const contactRef = useRef<HTMLElement | null>(null)
  const heroRef = useRef<HTMLElement | null>(null)
  const screensRef = useRef<HTMLDivElement | null>(null)
  const lastFocusedRef = useRef<HTMLElement | null>(null)
  const activeProject = projects.find(p => p.id === drawer)
  const nextProject = activeProject ? projects[(projects.findIndex(p => p.id === activeProject.id) + 1) % projects.length] : null
  const visibleSnapshot = useMemo(() => snapshotCards.filter(isSnapshotVisible), [])

  useEffect(() => {
    let saved: string | null = null
    try { saved = localStorage.getItem('portfolio-theme') } catch { /* storage may be disabled */ }
    const initial = saved ? saved === 'dark' : !document.documentElement.classList.contains('light')
    setDark(initial); setThemeReady(true)
  }, [])
  useEffect(() => {
    if (!themeReady) return
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.classList.toggle('light', !dark)
    localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light')
  }, [dark, themeReady])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    document.documentElement.classList.toggle('arabic', rtl)
  }, [lang, rtl])
  useEffect(() => {
    const onHash = () => {
      const id = window.location.hash.slice(1)
      if (['juhbuz','capsule','aqar'].includes(id)) { setDrawer(id as ProjectId); track('case_study_open', { project: id, source: 'deep_link' }) }
      else setDrawer(null)
    }
    window.addEventListener('hashchange', onHash); onHash()
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    if (!activeProject) return
    lastFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const dialog = document.querySelector<HTMLElement>('.case-drawer[role="dialog"]')
    dialog?.querySelector<HTMLElement>('button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { closeDrawer(); return }
      if (e.key !== 'Tab' || !dialog) return
      const focusables = [...dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      if (!focusables.length) return
      const first = focusables[0], last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; lastFocusedRef.current?.focus() }
  }, [activeProject])
  useEffect(() => {
    if (modal === null) return
    lastFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const dialog = document.querySelector<HTMLElement>('.training-modal[role="dialog"]')
    dialog?.querySelector<HTMLElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setModal(null); return }
      if (e.key !== 'Tab' || !dialog) return
      const focusables = [...dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      if (!focusables.length) return
      const first = focusables[0], last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); lastFocusedRef.current?.focus() }
  }, [modal])
  useEffect(() => {
    const node = heroRef.current
    if (!node) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) { setReveal(true); return }
    const timer = window.setTimeout(() => setReveal(current => { if (!current) track('portrait_reveal', { trigger: 'auto' }); return true }), 1200)
    const onScroll = () => { if (window.scrollY > 80) { setReveal(current => { if (!current) track('portrait_reveal', { trigger: 'scroll' }); return true }); window.removeEventListener('scroll', onScroll) } }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.clearTimeout(timer); window.removeEventListener('scroll', onScroll) }
  }, [])
  useEffect(() => {
    const node = contactRef.current
    if (!node) return
    const observer = new IntersectionObserver(entries => document.body.classList.toggle('contact-visible', !!entries[0]?.isIntersecting), { threshold: 0.2 })
    observer.observe(node); return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const node = heroRef.current
    if (!node) return
    const observer = new IntersectionObserver(entries => document.body.classList.toggle('hero-passed', !entries[0]?.isIntersecting && entries[0]?.boundingClientRect.top < 0), { threshold: 0.1 })
    observer.observe(node); return () => observer.disconnect()
  }, [])
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600) }
  const openProject = (id: ProjectId) => { setDrawer(id); history.replaceState(null, '', `#${id}`); track('case_study_open', { project: id }) }
  const closeDrawer = () => { setDrawer(null); if (['#juhbuz','#capsule','#aqar'].includes(location.hash)) history.replaceState(null, '', location.pathname + location.search) }
  const jump = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); setMenuOpen(false) }
  const primaryCta = (location: string) => { track('cta_primary_click', { location }); jump('contact') }
  const copyEmail = async () => { await navigator.clipboard.writeText(EMAIL); notify(t.copied); track('contact_click', { channel: 'email_copy', location: 'contact' }) }
  const contactClick = (channel: string, location: string) => track('contact_click', { channel, location })
  const changeLang = () => { track('lang_toggle'); window.location.href = rtl ? '/en' : '/ar' }
  const submitBrief = (channel: 'whatsapp' | 'email') => {
    if (!brief.name.trim() || !brief.contact.trim() || !brief.message.trim()) { notify(rtl ? 'كمّل البيانات المطلوبة الأول.' : "This one's required. Unlike my sleep schedule."); return }
    track('brief_submit', { channel, purpose: brief.purpose })
    window.open(channel === 'whatsapp' ? buildWhatsAppUrl(brief) : buildEmailUrl(brief), '_blank', 'noopener,noreferrer')
    notify(t.opened)
  }
  const updateBrief = (key: keyof Brief, value: string) => setBrief(prev => ({ ...prev, [key]: value }))
  const setScreen = (index: number) => { setScreenIndex(index); track('screens_swipe', { index: index + 1 }) }

  return <div className={`site-shell ${rtl ? 'rtl' : ''}`}>
    <header className="site-header">
      <a href="#top" className="wordmark" aria-label="7agag home">7agag<span>.</span></a>
      <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
        {t.nav.map(([label,id]) => <a key={id} href={`#${id}`} onClick={e=>{e.preventDefault();jump(id)}}>{label}</a>)}
      </nav>
      <div className="header-actions">
        <button className="language-switch" onClick={changeLang} aria-label="Switch language">{rtl ? 'ع' : 'EN'} <span>|</span> {rtl ? 'EN' : 'ع'}</button>
        <button className="icon-button" onClick={() => { setDark(v => !v); track('theme_toggle') }} aria-label="Toggle theme">{dark ? <Sun size={17}/> : <Moon size={17}/>}</button>
        <button className="menu-toggle icon-button" onClick={() => setMenuOpen(v => !v)} aria-expanded={menuOpen} aria-label="Toggle menu">{menuOpen ? <X size={19}/> : <Menu size={19}/>}</button>
        <button className="button primary header-cta" onClick={() => primaryCta('header')}>{t.talk} <ArrowUpRight size={15}/></button>
      </div>
    </header>

    <main id="top">
      <section className="hero section-wrap" ref={heroRef}>
        <div className="hero-copy">
          <div className="status-pill"><span className="status-dot"/>{t.status}</div>
          <p className="hero-kicker">FLUTTER DEVELOPER <span>／</span> SOFTWARE ENGINEER</p>
          <h1>{t.name}<br/><span className="name-handle">({t.handle})</span><span className="accent-dot">.</span></h1>
          <p className="hero-role">{t.role}</p>
          <p className="proof-line">{t.proofStart} <a href="#work" onClick={e=>{e.preventDefault();jump('work')}}>{t.proofApps}</a> {t.proofMiddle} <a href={projects[0].store?.google} target="_blank" rel="noreferrer" onClick={() => track('store_click',{project:'juhbuz',store:'google_play'})}>{t.proofStores}</a> {t.proofAnd} <a href={projects[0].store?.apple} target="_blank" rel="noreferrer" onClick={() => track('store_click',{project:'juhbuz',store:'app_store'})}>{t.proofAppStore}</a>{t.proofEnd} <a href="#juhbuz" onClick={e=>{e.preventDefault();openProject('juhbuz')}}>{t.proofJuhbuz}</a> {t.proofUsers}</p>
          <div className="tag-row">{t.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div>
          <div className="hero-ctas"><button className="button primary" onClick={() => primaryCta('hero')}>{t.talk} <ArrowUpRight size={16}/></button><button className="button secondary" onClick={() => jump('work')}>{t.apps} <ArrowDown size={15}/></button><button className="text-button" onClick={() => notify(t.cvMissing)}>{t.cv} <ArrowUpRight size={14}/></button></div>
          <div className="trust-strip">{t.trust.map((item,i) => <span key={item}>{i === 2 ? <strong>{item}</strong> : item}</span>)}</div>
        </div>
        <div className="hero-visual">
          <button type="button" className={`portrait-card ${reveal ? 'revealed' : ''}`} onMouseEnter={() => { if (!reveal) { setReveal(true); track('portrait_reveal',{trigger:'hover'}) } }} onClick={() => { if (!reveal) { setReveal(true); track('portrait_reveal',{trigger:'tap'}) } }} aria-label="Reveal Youssef portrait placeholder">
            <div className="portrait-grid"/><div className="portrait-silhouette"><div className="silhouette-head"/><div className="silhouette-body"/></div>
            <div className="architecture-lines"><span>UI</span><i/><span>BLoC</span><i/><span>CLEAN ARCH</span><i/><span>REST & SENTRY</span></div>
            <span className="portrait-caption">{reveal ? t.after : t.before}</span>
            <span className="portrait-pending">{t.portraitPending}</span>
          </button>
          <div className="visual-index"><span>01</span><span>{t.visualIndex}</span></div>
        </div>
      </section>

      <section className="shipped-strip section-wrap" aria-label="Shipped apps and tools"><div className="eyebrow">{t.shipped}</div><div className="shipped-content"><div className="app-chips">{projects.map(p => <button key={p.id} className="app-chip" onClick={() => openProject(p.id)}><span className="app-monogram">{p.monogram}</span><span>{p.name}</span><small>{p.id === 'aqar' ? t.graduation : 'LIVE'}</small></button>)}</div><div className="tools-marquee"><div className="tools-track">{[...toolNames,...toolNames].map((tool,i) => <span key={`${tool}-${i}`}>{tool}</span>)}</div></div></div></section>

      <section className="section-wrap section-block" id="what-i-do"><SectionHeading number="01" title={t.what}/><div className="service-grid">{t.services.map((service,i) => <article className="service-card" key={service[0]}><div className="service-top"><span>0{i+1} / 03</span><button aria-label={`Jump to ${service[0]}`} onClick={() => jump(service[3])}><ArrowUpRight size={19}/></button></div><h3>{service[0]}</h3><p>{service[1]}</p><div className="mini-tags">{service[2].map(tag => <span key={tag}>{tag}</span>)}</div></article>)}</div></section>

      <section className="section-wrap section-block" id="work"><SectionHeading number="02" title={t.work} aside="03 PROJECTS / SELECTED"/><div className="project-grid">{projects.map((p,i) => <ProjectCard key={p.id} project={p} index={i} lang={lang} onOpen={() => openProject(p.id)} t={t}/>)}</div><div className="project-cta"><span>{rtl ? 'تطبيقين شغالين، وعندي مساحة لتالت. نتكلم عن تطبيقك؟' : 'Two apps live. One still compiling in my head. Want to talk about yours?'}</span><button className="text-button" onClick={() => primaryCta('projects_strip')}>{t.talk} <ArrowUpRight size={15}/></button></div></section>

      <section className="section-wrap section-block" id="screens"><SectionHeading number="03" title={t.screens} aside="APP INTERFACES / PREVIEW"/><div className="screens-toolbar"><span>{t.swipe}</span><button aria-pressed={showGrid} className={`grid-toggle ${showGrid ? 'active' : ''}`} onClick={() => { setShowGrid(v => !v); track('grid_toggle') }}><span className="grid-icon">▦</span>{t.grid}</button></div><div className={`screens-track ${showGrid ? 'show-grid' : ''}`} ref={screensRef} onScroll={e => { const el=e.currentTarget; const idx=Math.round(Math.abs(el.scrollLeft)/((el.firstElementChild?.clientWidth || 1)+16)); if (idx !== screenIndex) setScreen(Math.max(0,Math.min(screenPreviews.length-1,idx))) }}>
        {screenPreviews.map((screen,i) => { const p = projects.find(project => project.id === screen.projectId)!; return <button className="screen-item" key={`${screen.projectId}-${i}`} onClick={() => openProject(p.id)}><div className={`phone-frame phone-${p.id}`}><div className="phone-notch"/><div className="phone-screen"><span className="phone-brand">{p.name}</span><div className="phone-placeholder-art"><span>{p.monogram}</span></div><div className="phone-line wide"/><div className="phone-line"/><div className="phone-tile-row"><i/><i/><i/></div><div className="phone-line wide"/></div><div className="phone-grid-overlay"/></div><span className="screen-label">{screen.label[lang]}</span></button> })}
      </div><div className="screens-counter"><span>{String(screenIndex+1).padStart(2,'0')} <i>/</i> {String(screenPreviews.length).padStart(2,'0')}</span><div className="counter-dots">{screenPreviews.map((screen,i)=><button key={`${screen.projectId}-${i}`} className={i===screenIndex?'selected':''} onClick={()=>{setScreen(i);document.querySelectorAll('.screen-item')[i]?.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'})}} aria-label={`Show ${screen.label[lang]}`}/>)}</div></div></section>

      <section className="section-wrap section-block about-section" id="about"><SectionHeading number="04" title={t.about}/><div className="about-grid"><div className="about-copy"><p>{t.aboutText}</p><div className="fact-row">{t.facts.map(f=><span key={f}>{f}</span>)}</div><div className="under-hood" id="under-hood"><div className="panel-heading"><span>{t.under}</span><small>01 / STRUCTURE</small></div><p>{t.typical}</p><pre><code>{`lib/\n├─ presentation/   # pages, widgets, BLoC/Cubit\n├─ domain/         # entities, use cases\n├─ data/           # repositories, REST, models\n└─ core/           # DI, theme, errors, Sentry`}</code></pre></div></div><div className="snapshot-panel" id="snapshot"><div className="snapshot-head"><div><span className="eyebrow">PRODUCTION / 01</span><h3>{t.snapshot}</h3></div><span className="live-indicator">● {t.snapshotData}</span></div><p className="muted">{t.snapshotSub}</p><div className="snapshot-grid">{visibleSnapshot.map(card=><div className="snapshot-card" key={card.id}><strong>{card.value}</strong><span>{card.label[lang]}</span><small>↳ {card.source}</small></div>)}</div><span className="snapshot-note">{t.snapshotOnlySourced}</span></div></div></section>

      <section className="section-wrap section-block" id="training"><SectionHeading number="05" title={t.training}/><div className="training-list">{t.trainingItems.map((item,i)=><div className="training-row" key={item.name}><span className="training-date">{item.date}</span><strong>{item.name}</strong>{item.detail && <button className="detail-button" onClick={()=>{setModal(i);track('details_open',{item:item.name})}}>{t.details} <ArrowUpRight size={14}/></button>}</div>)}</div></section>

      <section className="section-wrap section-block" id="qa"><SectionHeading number="06" title={t.qa}/><div className="qa-list">{t.questions.map(([q,a],i)=><article className={`qa-item ${openQA===i?'open':''}`} key={q}><button className="qa-question" onClick={()=>{setOpenQA(openQA===i?-1:i);track('qa_open',{item:i+1})}} aria-expanded={openQA===i}><span className="qa-number">0{i+1}</span><strong>{q}</strong><span className="qa-plus">{openQA===i?'−':'+'}</span></button>{openQA===i&&<div className="qa-answer"><p>{a}</p>{i===0&&<div className="inline-contact"><a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" onClick={()=>contactClick('whatsapp','qa')}>WhatsApp ↗</a><a href={`mailto:${EMAIL}`} onClick={()=>contactClick('email','qa')}>Email ↗</a></div>}</div>}</article>)}</div></section>

      <section className="contact-section section-wrap" id="contact" ref={contactRef}><div className="contact-heading"><span className="eyebrow">07 / CONTACT</span><h2>{t.contact}</h2><p>{rtl ? 'مفيش فورم معقد ولا خطوات زيادة. اختار طريقة التواصل المناسبة.' : 'No complicated forms or extra steps. Pick the channel that works for you.'}</p></div><div className="contact-grid"><a className="contact-card fastest" href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20Youssef%2C%20I%20saw%20your%20portfolio%20and%20I%27d%20like%20to%20talk%20about%20a%20Flutter%20role%20or%20project.`} target="_blank" rel="noreferrer" onClick={()=>contactClick('whatsapp','contact')}><div className="contact-card-top"><span>01 / MESSAGE</span><span className="fast-tag">{t.fastest}</span></div><strong>WhatsApp</strong><small>{t.openChat}</small><ArrowUpRight className="contact-arrow" size={20}/></a><div className="contact-card"><div className="contact-card-top"><span>02 / EMAIL</span><button className="copy-button" onClick={e=>{e.preventDefault();void copyEmail()}} aria-label="Copy email"><Copy size={15}/></button></div><a href={`mailto:${EMAIL}?subject=Flutter%20role%20%2F%20project%20%E2%80%94%20saw%20your%20portfolio`} onClick={()=>contactClick('email','contact')}><strong>Email</strong><small>{t.sendEmail}</small></a><ArrowUpRight className="contact-arrow" size={20}/></div><a className="contact-card" href="https://linkedin.com/in/youssef-7agag" target="_blank" rel="noreferrer" onClick={()=>contactClick('linkedin','contact')}><div className="contact-card-top"><span>03 / NETWORK</span><ExternalLink size={15}/></div><strong>LinkedIn</strong><small>{t.connect}</small><ArrowUpRight className="contact-arrow" size={20}/></a><a className="contact-card" href="https://github.com/7agag" target="_blank" rel="noreferrer" onClick={()=>contactClick('github','contact')}><div className="contact-card-top"><span>04 / CODE</span><Github size={15}/></div><strong>GitHub</strong><small>{t.viewCode}</small><ArrowUpRight className="contact-arrow" size={20}/></a></div>
        <div className="brief-divider"><span/>{t.brief}<span/></div><form className="brief-form" onSubmit={e=>e.preventDefault()}><div className="form-row"><label>{t.nameLabel} *<input value={brief.name} onChange={e=>updateBrief('name',e.target.value)} placeholder={t.namePlaceholder} required/></label><label>{t.contactLabel} *<input value={brief.contact} onChange={e=>updateBrief('contact',e.target.value)} placeholder={t.contactPlaceholder} required/></label></div><label>{t.purposeLabel} *<select value={brief.purpose} onChange={e=>updateBrief('purpose',e.target.value)}>{t.purposes.map(p=><option key={p}>{p}</option>)}</select></label><label>{t.messageLabel} *<textarea rows={4} value={brief.message} onChange={e=>updateBrief('message',e.target.value)} placeholder={t.messagePlaceholder} required/></label><div className="form-actions"><button className="button primary" type="button" onClick={()=>submitBrief('whatsapp')}>{t.sendWhatsApp} <ArrowUpRight size={15}/></button><button className="button secondary" type="button" onClick={()=>submitBrief('email')}>{t.sendMail} <Mail size={15}/></button></div></form><button className="cv-secondary" onClick={()=>notify(t.cvMissing)}>{t.cv} <ArrowUpRight size={14}/></button>
      </section>
    </main>

    <footer className="site-footer section-wrap"><a href="#top" className="wordmark">7agag<span>.</span></a><span>{t.footer}</span><div><a href={`https://wa.me/${WHATSAPP_NUMBER}`} onClick={()=>contactClick('whatsapp','footer')}>WhatsApp</a><a href={`mailto:${EMAIL}`} onClick={()=>contactClick('email','footer')}>Email</a><button onClick={()=>jump('top')}>{t.backTop}</button><button onClick={changeLang}>{rtl ? 'EN' : 'ع'}</button><button onClick={()=>{setDark(v=>!v);track('theme_toggle')}} aria-label="Toggle theme">{dark ? 'Light' : 'Dark'}</button></div><small>© 2026 Youssef Hagag</small></footer>
    <div className="mobile-bottom-bar"><a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" onClick={()=>contactClick('whatsapp','mobile_bar')}>WhatsApp <ArrowUpRight size={15}/></a><a href={`mailto:${EMAIL}`} onClick={()=>contactClick('email','mobile_bar')}>Email <Mail size={15}/></a></div>
    {toast&&<div className="toast" role="status"><Check size={15}/>{toast}</div>}
    {activeProject&&<div className="drawer-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)closeDrawer()}}><aside className="case-drawer" role="dialog" aria-modal="true" aria-label={`${activeProject.name} case study`}><div className="drawer-top"><span className="eyebrow">CASE STUDY / {String(projects.indexOf(activeProject)+1).padStart(2,'0')}</span><button className="icon-button" onClick={closeDrawer} aria-label="Close case study"><X/></button></div><div className="drawer-content"><div className="drawer-project-mark">{activeProject.monogram}</div><span className="project-badge">{activeProject.badge[lang]}</span><h2>{activeProject.name}</h2><p className="drawer-summary">{activeProject.summary[lang]}</p><div className="mini-tags">{activeProject.stack.map(s=><span key={s}>{s}</span>)}</div><div className="case-block pending-role"><span>{t.roleLabel}</span><p>{t.rolePending}</p></div><div className="case-block"><span>{t.context}</span><p>{activeProject.context[lang]}</p></div><div className="case-block"><span>{t.decision}</span><p>{activeProject.decision[lang]}</p></div><div className="case-block"><span>{t.outcome}</span><p>{activeProject.outcome[lang]}</p></div><div className="drawer-phone-preview"><div className="phone-frame"><div className="phone-notch"/><div className="phone-screen"><span className="phone-brand">{activeProject.name}</span><div className="phone-placeholder-art"><span>{activeProject.monogram}</span></div><div className="phone-line wide"/><div className="phone-line"/><div className="phone-tile-row"><i/><i/><i/></div></div></div><span>{t.phonePreviewNote}</span></div><div className="drawer-cta"><h3>{t.want}</h3><button className="button primary" onClick={()=>{closeDrawer();track('cta_primary_click',{location:'case_study'});jump('contact')}}>{t.talk} <ArrowUpRight size={15}/></button></div><div className="drawer-next"><span>{t.next}</span><button onClick={()=>openProject(nextProject!.id)}>{nextProject!.name} <ArrowRight size={15}/></button></div></div></aside></div>}
    {modal!==null&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null)}}><div className="training-modal" role="dialog" aria-modal="true"><button className="modal-close icon-button" onClick={()=>setModal(null)} aria-label="Close"><X/></button><span className="eyebrow">TRAINING DETAILS / 0{modal+1}</span><h3>{t.trainingItems[modal].name}</h3><p>{t.trainingItems[modal].detail}</p><button className="button secondary" onClick={()=>setModal(null)}>{t.close}</button></div></div>}
  </div>
}

function SectionHeading({ number, title, aside }: { number: string; title: string; aside?: string }) { return <div className="section-heading"><span className="section-number">{number} /</span><h2>{title}</h2>{aside&&<span className="section-aside">{aside}</span>}</div> }
function ProjectCard({ project, index, lang, onOpen, t }: { project: Project; index: number; lang: Lang; onOpen: () => void; t: typeof en | typeof ar }) {
  return <article className="project-card"><button className={`project-preview preview-${project.id}`} onClick={onOpen} aria-label={`Open ${project.name} case study`}><div className="preview-phone third"><div className="preview-ui-lines"/></div><div className="preview-phone back"><div className="preview-ui-lines"/></div><div className="preview-phone front"><span>{project.monogram}</span><small>{project.name}</small><div className="preview-ui-lines"/></div><span className="preview-count">{t.moreScreens}</span></button><div className="project-card-body"><div className="project-meta"><span className="project-badge">{project.badge[lang]}</span><span className="project-index">0{index+1} / 03</span></div><h3>{project.name}</h3><p>{project.summary[lang]}</p><div className="mini-tags">{project.stack.map(s=><span key={s}>{s}</span>)}</div><div className="project-actions"><button className="text-button" onClick={onOpen}>{t.case} <ArrowUpRight size={14}/></button>{project.store?.google&&<a href={project.store.google} target="_blank" rel="noreferrer" onClick={()=>track('store_click',{project:project.id,store:'google_play'})}>Google Play ↗</a>}{project.store?.apple&&<a href={project.store.apple} target="_blank" rel="noreferrer" onClick={()=>track('store_click',{project:project.id,store:'app_store'})}>App Store ↗</a>}{project.id==='aqar'&&<button onClick={onOpen}>{t.detailsView} ↗</button>}</div></div></article>
}
