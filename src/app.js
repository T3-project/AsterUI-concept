/* Aster desktop interaction prototype. No real filesystem, shell, network or model calls. */
const D = window.AsterData;
const { Component } = React;
const Fragment = React.Fragment || function FragmentFallback(props) { return props.children || null; };
const glyphs = {
    'aster': 'M12 2 14.6 9.4 22 12 14.6 14.6 12 22 9.4 14.6 2 12 9.4 9.4Z M12 7v10 M7 12h10',
    'pin': 'M16 3 21 8l-4 2-3 6-2-2-7 7m7-7-2-2 6-3 2-4z', 'plus': 'M12 5v14 M5 12h14', 'minus': 'M5 12h14', 'x': 'M6 6l12 12M18 6 6 18', 'check': 'm5 12 4 4L19 6',
    'search': 'M21 21l-5-5 M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z', 'chevron-down': 'm6 9 6 6 6-6', 'chevron-right': 'm9 18 6-6-6-6', 'chevron-left': 'm15 18-6-6 6-6', 'arrow-up': 'M12 19V5m-6 6 6-6 6 6', 'arrow-right': 'M4 12h16m-6-6 6 6-6 6', 'arrow-left': 'M20 12H4m6-6-6 6 6 6', 'refresh': 'M20 11a8 8 0 1 0-2 6 M20 4v7h-7',
    'sidebar': 'M3 4h18v16H3z M9 4v16', 'panel-right': 'M3 4h18v16H3z M15 4v16', 'panel-bottom': 'M3 4h18v16H3z M3 15h18', 'maximize': 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6', 'restore': 'M4 10h6V4m10 6h-6V4m0 16v-6h6M4 14h6v6', 'square': 'M5 5h14v14H5z', 'layout': 'M3 4h18v16H3z M3 9h18M10 9v11', 'home': 'm3 10 9-7 9 7v10h-6v-7H9v7H3z',
    'chat': 'M20 11a8 8 0 0 1-8 8H5l-2 2v-7a8 8 0 1 1 17-3z', 'messages': 'M4 4h13v11H8l-4 4z M19 8h2v12h-8', 'folder': 'M3 6h7l2 2h9v12H3z', 'folder-open': 'M3 20V5h7l2 2h8v4 M3 20l4-9h15l-4 9z', 'file': 'M5 3h9l5 5v13H5z M14 3v6h5', 'file-text': 'M5 3h9l5 5v13H5z M14 3v6h5M8 13h8M8 17h8', 'code': 'm8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18', 'terminal': 'M3 4h18v16H3z M7 8l4 4-4 4m7 0h4', 'globe': 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M2 12h20 M12 2c5 5 5 15 0 20M12 2c-5 5-5 15 0 20', 'git-branch': 'M6 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M6 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M18 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M6 7v10m12-10c0 7-12 4-12 10', 'git-pull-request': 'M6 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M6 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M18 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M6 7v10m12 0V9a4 4 0 0 0-4-4h-2m3-3-3 3 3 3', 'git-diff': 'M6 4v16M3 7h6M6 4l-3 3m3-3 3 3M18 4v16M15 17h6m-3 3-3-3m3 3 3-3',
    'bot': 'M5 9h14v11H5z M12 9V5m-2 0h4M2 12v5m20-5v5M9 13v2m6-2v2', 'users': 'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm10 10v-2a4 4 0 0 0-3-4m0-12a4 4 0 0 1 0 8', 'layers': 'm12 3 10 5-10 5-10-5zm-10 9 10 5 10-5M2 16l10 5 10-5', 'list-check': 'm3 6 2 2 3-4m3 3h10M3 13l2 2 3-4m3 3h10M3 20l2 2 3-4m3 3h10', 'clock': 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2', 'calendar': 'M3 5h18v16H3z M7 3v4m10-4v4M3 10h18', 'puzzle': 'M3 3h7v3a2 2 0 1 0 4 0V3h7v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3z', 'settings': 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M10 2h4l1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-3L1 9l2-4 3 1 3-1z', 'more': 'M5 12h.01M12 12h.01M19 12h.01', 'sliders': 'M4 6h16M4 12h16M4 18h16M9 3v6m6 0v6m-7 0v6', 'shield': 'M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6z M8 12l3 3 5-6', 'lock': 'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4', 'monitor': 'M3 3h18v13H3z M12 16v5m-5 0h10', 'zap': 'm13 2-10 12h8l-1 8 11-13h-8z', 'play': 'm8 4 12 8-12 8z', 'pause': 'M8 5v14m8-14v14', 'stop': 'M6 6h12v12H6z', 'circle-check': 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M7 12l3 3 7-7', 'alert': 'M12 3 2 21h20z M12 9v5m0 3h.01', 'info': 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 10v7m0-10h.01', 'circle': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'activity': 'M2 12h5l3-8 4 16 3-8h5', 'paperclip': 'm9 14 7-7a3 3 0 0 1 4 4L9 22a5 5 0 0 1-7-7L13 4a4 4 0 0 1 6 6L8 21', 'at-sign': 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm4-8v6c0 4 6 4 6-2A10 10 0 1 0 18 20', 'mic': 'M9 4a3 3 0 0 1 6 0v8a3 3 0 0 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1M12 19v3m-4 0h8', 'copy': 'M8 8h13v13H8z M16 8V3H3v13h5', 'thumbs-up': 'M8 10 12 3l3 1-1 6h6l1 2-2 8H8z M3 10h5v10H3z', 'external': 'M13 3h8v8m0-8-11 11M10 3H3v18h18v-7', 'sun': 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2', 'moon': 'M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11z', 'github': 'M9 19c-4 1-4-2-6-2m12 5v-4c0-1 0-2-1-3 4-.5 6-2 6-6a5 5 0 0 0-2-4 5 5 0 0 0 0-3s-2 0-4 2a12 12 0 0 0-4 0C8 2 6 2 6 2a5 5 0 0 0 0 3 5 5 0 0 0-2 4c0 4 2 5.5 6 6-1 1-1 2-1 3v4', 'command': 'M8 8h8v8H8z M8 8H5a3 3 0 1 1 3-3zm8 0V5a3 3 0 1 1 3 3zm0 8h3a3 3 0 1 1-3 3zm-8 0v3a3 3 0 1 1-3-3z', 'filter': 'M3 5h18l-7 8v6l-4 2v-8z', 'bell': 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9zm-8 12a2 2 0 0 0 4 0', 'book': 'M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3z M12 6v16', 'sparkles': 'm12 3 2 6 6 3-6 2-2 7-2-7-6-2 6-3z M20 2v4m-2-2h4M4 17v4m-2-2h4', 'edit': 'm4 16 12-12 4 4L8 20H4z M14 6l4 4', 'trash': 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7', 'download': 'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4', 'link': 'M9 15l6-6m-7 8-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m2 6a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2', 'user': 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M3 22v-2a9 9 0 0 1 18 0v2', 'database': 'M3 6c0-5 18-5 18 0s-18 5-18 0z M3 6v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0', 'wifi': 'M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0m-4 4h.01'
};
function Icon({ name, size = 16, className = '' }) { return React.createElement("svg", { className: 'icon ' + className, width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: name === 'more' ? 3 : 1.65, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" },
    React.createElement("path", { d: glyphs[name] || glyphs.circle })); }
function Btn({ icon, label, title, onClick, active, disabled, kind = '', children, className = '' }) { return React.createElement("button", { type: "button", title: title || label, "aria-label": label || title || icon, disabled: disabled, onClick: onClick, className: 'btn ' + kind + ' ' + (active ? 'selected ' : '') + className },
    icon && React.createElement(Icon, { name: icon }),
    " ",
    children || label && React.createElement("span", null, label)); }
function Dot({ status = 'idle' }) { return React.createElement("span", { className: 'status-dot ' + status, title: status }); }
function Status({ status }) { return React.createElement("span", { className: 'status-label ' + status },
    React.createElement(Dot, { status: status }),
    { running: 'Running', waiting: 'Awaiting approval', done: 'Completed', idle: 'Idle', paused: 'Paused', queued: 'Queued' }[status] || status); }
function FileIcon({ file }) { return React.createElement("span", { className: 'file-icon ' + file.type }, file.type === 'cs' ? 'C♯' : file.type === 'json' ? '{}' : file.type === 'tsx' ? '⚛' : file.type === 'rs' ? 'R' : 'M↓'); }
function Logo({ size = 24 }) { return React.createElement("span", { className: "brand-mark", style: { width: size, height: size } },
    React.createElement("svg", { width: size, height: size, viewBox: "0 0 32 32", fill: "none" },
        React.createElement("path", { d: "M16 2.5 29 26.5h-6.3L16 14 9.3 26.5H3L16 2.5Z", fill: "currentColor" }),
        React.createElement("path", { d: "M16 19.5 19.8 26.5h-7.6L16 19.5Z", fill: "currentColor", opacity: ".55" }))); }
function Switch({ on, click, label }) { return React.createElement("button", { role: "switch", "aria-checked": !!on, "aria-label": label, className: 'switch ' + (on ? 'on' : ''), onClick: click },
    React.createElement("span", null)); }
function Empty({ icon, title, desc, action }) { return React.createElement("div", { className: "empty" },
    React.createElement("span", { className: "empty-icon" },
        React.createElement(Icon, { name: icon, size: 30 })),
    React.createElement("h3", null, title),
    React.createElement("p", null, desc),
    action); }
function readPrefs() { try {
    return JSON.parse(localStorage.getItem('aster-preview') || '{}');
}
catch (e) {
    return {};
} }
const initial = readPrefs();
const scrollableTabSelector = '.session-tabs,.file-tabs,.terminal-tabs,.settings-nav';
const viewDefs = [['editor', 'code', 'Editor'], ['review', 'git-diff', 'Review'], ['browser', 'globe', 'Browser'], ['agents', 'bot', 'Agents'], ['plan', 'file-text', 'Artifacts']];
class App extends Component {
    constructor(props) {
        super(props);
        this.keys = (e) => { if ((e.ctrlKey || e.metaKey) && ((!e.altKey && (e.code === 'Backquote' || e.key === '`' || e.key === '~')) || (e.altKey && !e.shiftKey && (e.code === 'Digit6' || e.key === '6')))) {
            e.preventDefault();
            e.stopPropagation();
            if (!e.repeat)
                this.toggleTerminal();
            return;
        } if ((e.ctrlKey || e.metaKey) && e.altKey && !e.shiftKey && /^[1-5]$/.test(e.key)) {
            e.preventDefault();
            this.openView(viewDefs[Number(e.key) - 1][0]);
            return;
        } if (e.target instanceof Element && e.target.matches(scrollableTabSelector) && !e.ctrlKey && !e.metaKey && !e.altKey && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) && e.target.scrollWidth > e.target.clientWidth) {
            e.preventDefault();
            const strip = e.target;
            strip.scrollLeft = e.key === 'Home' ? 0 : e.key === 'End' ? strip.scrollWidth : strip.scrollLeft + (e.key === 'ArrowRight' ? 1 : -1) * Math.max(60, strip.clientWidth * .65);
            return;
        } if ((e.ctrlKey || e.metaKey) && ['k', 'p'].includes(e.key.toLowerCase())) {
            e.preventDefault();
            this.openModal(e.key.toLowerCase() === 'p' ? 'file' : 'command');
        } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
            e.preventDefault();
            this.newSession();
        } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
            e.preventDefault();
            this.toggleSidebar();
        } if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
            e.preventDefault();
            this.showExplorer('files');
        } if (e.key === 'Escape')
            this.setState({ modal: null, menu: null, sessionMenu: null }); };
        this.outside = (e) => { if (this.state.menu && !e.target.closest('.menu-wrap'))
            this.setState({ menu: null }); if (this.state.sessionMenu && !e.target.closest('.session-menu-wrap'))
            this.setState({ sessionMenu: null }); };
        this.toast = (msg) => { clearTimeout(this.toastTimer); this.setState({ toast: msg }); this.toastTimer = setTimeout(() => this.setState({ toast: '' }), 3300); };
        this.openModal = (modal, extra = {}) => this.setState({ modal, query: '', menu: null, newTitle: '', ...extra });
        this.project = () => this.state.projects.find(p => p.id === this.state.project) || this.state.projects[0];
        this.session = () => this.state.sessions.find(s => s.id === this.state.session);
        this.currentFiles = () => this.state.files.filter(f => this.state.project === 'nex' ? !['StudentDashboard.tsx', 'lib.rs'].includes(f.name) : this.state.project === 'estudy' ? ['StudentDashboard.tsx', 'README.md'].includes(f.name) : this.state.project === 'pleiades' ? ['lib.rs', 'README.md'].includes(f.name) : false);
        this.captureSessionView = (s) => ({ file: s.file, fileTabs: s.fileTabs, reviewFile: s.reviewFile, prompt: s.prompt, context: s.context, chatSearch: s.chatSearch, sessionSearch: s.sessionSearch, editMode: s.editMode });
        this.defaultSessionView = (project) => { const file = project === 'estudy' ? 'StudentDashboard.tsx' : project === 'pleiades' ? 'lib.rs' : project === 'nex' ? 'CheckoutService.cs' : null; return { file, fileTabs: project === 'nex' ? ['CheckoutService.cs', 'CheckoutValidator.cs'] : file ? [file] : [], reviewFile: project === 'nex' ? 'CheckoutService.cs' : null, prompt: '', context: [], chatSearch: false, sessionSearch: '', editMode: false }; };
        this.selectSession = (id) => this.setState(s => { const next = s.sessions.find(x => x.id === id); if (!next)
            return null; const views = s.session && s.session !== id ? { ...s.sessionViews, [s.session]: this.captureSessionView(s) } : s.sessionViews; const current = s.session === id ? this.captureSessionView(s) : views[id] || this.defaultSessionView(next.project); return { ...current, session: id, project: next.project, view: 'workspace', nav: 'sessions', layout: 'split', sessionViews: views, sessionTabs: s.sessionTabs.includes(id) ? s.sessionTabs : [...s.sessionTabs, id], lastSessionByProject: { ...s.lastSessionByProject, [next.project]: id }, menu: null, sessionMenu: null, expanded: { ...s.expanded, [next.project]: true } }; });
        this.projectSessionTabs = (s = this.state) => { const available = s.sessionTabs.map(id => s.sessions.find(x => x.id === id && x.project === s.project)).filter(Boolean); return [...available.filter(x => s.pinnedSessions.includes(x.id)), ...available.filter(x => !s.pinnedSessions.includes(x.id))]; };
        this.closeSessionTab = (id) => { if (this.state.pinnedSessions.includes(id))
            return; const visible = this.projectSessionTabs(), index = visible.findIndex(x => x.id === id), fallback = visible[index + 1] || visible[index - 1]; this.setState(s => ({ sessionTabs: s.sessionTabs.filter(x => x !== id), menu: null }), () => { if (this.state.session === id) {
            if (fallback)
                this.selectSession(fallback.id);
            else
                this.newSession();
        } }); };
        this.toggleSessionPin = (id) => this.setState(s => ({ pinnedSessions: s.pinnedSessions.includes(id) ? s.pinnedSessions.filter(x => x !== id) : [...s.pinnedSessions, id], sessionTabs: s.sessionTabs.includes(id) ? s.sessionTabs : [...s.sessionTabs, id], menu: null, sessionMenu: null }));
        this.removeSession = (id) => { const wasActive = this.state.session === id, remaining = this.projectSessionTabs().filter(x => x.id !== id); this.setState(s => ({ sessions: s.sessions.filter(x => x.id !== id), sessionTabs: s.sessionTabs.filter(x => x !== id), pinnedSessions: s.pinnedSessions.filter(x => x !== id), sessionViews: Object.fromEntries(Object.entries(s.sessionViews).filter(([key]) => key !== id)), sessionMenu: null, ...(wasActive ? { session: null } : {}) }), () => { if (wasActive) {
            if (remaining.length)
                this.selectSession(remaining[0].id);
            else
                this.newSession();
        } this.toast('Session removed from demo'); }); };
        this.selectProject = (id) => { const s = this.state, candidates = s.sessions.filter(x => x.project === id), last = candidates.find(x => x.id === s.lastSessionByProject[id] && s.sessionTabs.includes(x.id)), first = last || candidates.find(x => s.sessionTabs.includes(x.id)) || candidates[0]; if (first)
            this.selectSession(first.id);
        else
            this.setState(q => ({ ...this.defaultSessionView(id), project: id, session: null, view: 'home', nav: 'sessions', layout: 'split', menu: null, sessionViews: q.session ? { ...q.sessionViews, [q.session]: this.captureSessionView(q) } : q.sessionViews, expanded: { ...q.expanded, [id]: true } })); };
        this.newSession = () => this.setState(s => ({ view: 'home', nav: 'sessions', session: null, layout: 'split', prompt: '', context: [], chatSearch: false, sessionSearch: '', menu: null, sessionMenu: null, sessionViews: s.session ? { ...s.sessionViews, [s.session]: this.captureSessionView(s) } : s.sessionViews }));
        this.navigate = (view) => { if (view === 'sessions') {
            this.setState(s => ({ nav: view, view: s.session ? 'workspace' : 'home', layout: 'split', menu: null }));
        }
        else if (view === 'files' || view === 'changes') {
            this.showExplorer(view);
        }
        else
            this.setState({ view, nav: view, layout: 'split', menu: null }); };
        this.showExplorer = (tab = 'files') => this.setState({ [tab === 'changes' ? 'changesVisible' : 'explorerVisible']: true, termMaximized: false, workbench: true, tab: tab === 'changes' ? 'review' : 'editor', menu: null });
        this.toggleExplorer = () => { const s = this.state; if (s.workbench && ['editor', 'review'].includes(s.tab)) {
            const key = s.tab === 'review' ? 'changesVisible' : 'explorerVisible';
            this.setState({ [key]: !s[key] });
        }
        else
            this.showExplorer('files'); };
        this.openView = (tab) => { if (!viewDefs.some(v => v[0] === tab))
            return; this.setState({ tab, termMaximized: false, workbench: true, menu: null }); };
        this.openFile = (name) => this.setState(s => ({ file: name, fileTabs: s.fileTabs.includes(name) ? s.fileTabs : [...s.fileTabs, name], tab: 'editor', termMaximized: false, workbench: true, editMode: false, modal: null, menu: null }));
        this.closeFile = (name) => this.setState(s => { const tabs = s.fileTabs.filter(x => x !== name); return { fileTabs: tabs, file: s.file === name ? tabs[tabs.length - 1] || null : s.file }; });
        this.openReviewFile = (name) => this.setState({ reviewFile: name, tab: 'review', termMaximized: false, workbench: true, modal: null, menu: null });
        this.toggleMenu = (menu) => this.setState(s => ({ menu: s.menu === menu ? null : menu }));
        this.send = () => { const text = this.state.prompt.trim(); if (!text)
            return; let id = this.state.session; const newSession = !id; if (!id)
            id = 's' + Date.now(); const ctx = [...this.state.context]; const record = { id: 'm' + Date.now(), text, context: ctx, reply: null }; this.setState(s => ({ session: id, view: 'workspace', nav: 'sessions', prompt: '', context: [], sessionTabs: s.sessionTabs.includes(id) ? s.sessionTabs : [...s.sessionTabs, id], lastSessionByProject: { ...s.lastSessionByProject, [s.project]: id }, sessions: newSession ? [{ id, project: s.project, title: text.length > 46 ? text.slice(0, 46) + '…' : text, status: 'running', time: 'Now', kind: s.mode }, ...s.sessions] : s.sessions, messages: { ...s.messages, [id]: [...(s.messages[id] || []), record] } })); this.replyTimers.push(setTimeout(() => this.setState(s => ({ messages: { ...s.messages, [id]: (s.messages[id] || []).map(m => m.id === record.id ? { ...m, reply: s.mode === 'Ask' ? 'I can help you reason through this. I would inspect the project context, identify the relevant files, and propose the next steps. No files have been modified in this prototype.' : 'I’ve prepared a plan for this request. I would inspect the relevant project files, delegate implementation and verification, and present changes for review. This is a simulated agent response; no local tools were executed.' } : m) }, sessions: s.sessions.map(x => x.id === id ? { ...x, status: 'waiting' } : x) })), 900)); };
        this.updateTask = (id, status) => { this.setState(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, status } : t) })); this.toast(status === 'done' ? 'Task marked complete' : status === 'running' ? 'Task resumed (simulation)' : 'Task paused'); };
        this.toggleAgent = (id) => this.setState(s => ({ agents: s.agents.map(a => a.id === id ? { ...a, status: a.status === 'running' ? 'paused' : 'running' } : a) }));
        this.addAgent = () => { let name = this.state.newTitle.trim(); if (!name)
            return; this.setState(s => ({ agents: [...s.agents, { id: 'a' + Date.now(), name, role: 'Custom agent', model: s.model, status: 'idle', task: 'Ready for assignment', progress: 0, icon: 'bot', color: 'violet', session: s.session }], modal: null })); this.toast('Agent added to workspace'); };
        this.approve = () => { this.setState(s => ({ approved: true, reviewed: s.files.filter(f => f.change).map(f => f.name), tasks: s.tasks.map(t => t.id === 't2' ? { ...t, status: 'done' } : t), agents: s.agents.map(a => a.id === 'a2' ? { ...a, status: 'done', progress: 100 } : a) })); this.toast('Changes approved in prototype · no files written'); };
        this.terminalCommand = (e) => { e.preventDefault(); let cmd = this.state.termInput.trim(); if (!cmd)
            return; if (cmd === 'clear') {
            this.setState({ termLogs: [], termInput: '' });
            return;
        } const responses = { 'ls': 'src/  tests/  docs/  NexGear.sln  README.md', 'pwd': this.project().path, 'git status': 'On branch ' + this.project().branch + '\nChanges not staged for commit:\n  modified: CheckoutService.cs\n  new file: CheckoutValidator.cs', 'dotnet build': 'Build succeeded.\n    0 Warning(s)\n    0 Error(s)', 'dotnet test': 'Passed! Failed: 0, Passed: 32, Skipped: 0, Total: 32', 'help': 'Mock commands: ls, pwd, git status, dotnet build, dotnet test, clear, help' }; this.setState(s => ({ termInput: '', termLogs: [...s.termLogs, { kind: 'command', text: cmd }, { kind: cmd === 'dotnet test' || cmd === 'dotnet build' ? 'success' : 'normal', text: responses[cmd] || 'Simulation only — command not executed: ' + cmd }], termRunning: false }), () => { if (this.terminalEnd)
            this.terminalEnd.scrollIntoView({ block: 'nearest' }); }); };
        this.navigateBrowser = (url, push = true) => { let addr = url.trim(); if (!addr)
            return; if (!/^https?:\/\//i.test(addr))
            addr = 'https://' + addr; let page = addr.includes('localhost') ? (addr.includes('/checkout') ? 'checkout' : 'home') : 'external'; this.setState(s => ({ address: addr, browserUrl: addr, browserPage: page, browserLoading: true, browserNotice: '', ...(push ? { browserHistory: [...s.browserHistory.slice(0, s.historyIndex + 1), addr], historyIndex: s.historyIndex + 1 } : {}) })); this.replyTimers.push(setTimeout(() => this.setState({ browserLoading: false }), 300)); };
        this.browserBack = (dir) => { let i = this.state.historyIndex + dir; if (i >= 0 && i < this.state.browserHistory.length) {
            this.setState({ historyIndex: i });
            this.navigateBrowser(this.state.browserHistory[i], false);
        } };
        this.toggleSidebar = () => this.setState(s => ({ sidebar: !s.sidebar, menu: null, sessionMenu: null }));
        this.toggleWorkbench = () => this.setState(s => ({ workbench: !s.workbench, layout: 'split', menu: null }));
        this.toggleWorkbenchMax = () => this.setState(s => ({ workbench: true, layout: s.workbench && s.layout === 'workbench' ? 'split' : 'workbench', menu: null }));
        this.closePrimary = () => this.setState({ workbench: true, layout: 'workbench', menu: null });
        this.showPrimary = () => this.setState({ layout: 'split', menu: null });
        this.togglePreferences = () => this.setState(s => s.view === 'settings' ? { view: this.beforePreferences || (s.session ? 'workspace' : 'home'), nav: this.beforePreferencesNav || 'sessions', menu: null } : (this.beforePreferences = s.view, this.beforePreferencesNav = s.nav, { view: 'settings', nav: 'settings', layout: 'split', menu: null }));
        this.toggleTerminal = () => this.setState(s => ({ terminal: !(s.workbench && s.terminal), termMaximized: false, workbench: true, menu: null }));
        this.openTerminal = () => this.setState({ terminal: true, termMaximized: false, workbench: true, menu: null });
        this.closeTerminal = () => this.setState({ terminal: false, termMaximized: false, menu: null });
        this.toggleTerminalMaximized = () => this.setState(s => ({ termMaximized: !s.termMaximized, menu: null }));
        this.scrollTabs = (e) => { const strip = e.target instanceof Element ? e.target.closest(scrollableTabSelector) : null; if (!strip || e.ctrlKey || e.metaKey || e.altKey || strip.scrollWidth <= strip.clientWidth + 1)
            return; /* Native horizontal gestures already work. Translate a vertical wheel only when it dominates. */ /* Native horizontal gestures already work. Translate a vertical wheel only when it dominates. */ if (Math.abs(e.deltaX) >= Math.abs(e.deltaY) || !e.deltaY)
            return; const delta = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? strip.clientWidth : 1); const next = Math.max(0, Math.min(strip.scrollWidth - strip.clientWidth, strip.scrollLeft + delta)); if (next !== strip.scrollLeft) {
            e.preventDefault();
            strip.scrollLeft = next;
        } };
        this.startDrag = (type, e) => { e.preventDefault(); const start = { x: e.clientX, y: e.clientY, sideWidth: this.state.sideWidth, chatWidth: this.state.chatWidth, termHeight: this.state.termHeight, explorerWidth: this.state.explorerWidth }; document.body.style.cursor = type === 'terminal' ? 'row-resize' : 'col-resize'; document.body.classList.add('aster-resizing'); const move = ev => { if (type === 'sidebar')
            this.setState({ sideWidth: Math.max(204, Math.min(340, start.sideWidth + ev.clientX - start.x)) }); if (type === 'chat' && this.main)
            this.setState({ chatWidth: Math.max(31, Math.min(68, start.chatWidth + (ev.clientX - start.x) / this.main.clientWidth * 100)) }); if (type === 'explorer')
            this.setState({ explorerWidth: Math.max(180, Math.min(340, start.explorerWidth + start.x - ev.clientX)) }); if (type === 'terminal') {
            const height = this.workbenchNode?.clientHeight || this.main?.clientHeight || 600;
            const gap = this.state.density === 'compact' ? 0 : 8;
            this.setState({ termHeight: Math.max(100, Math.min(Math.max(100, height - 128 - gap), start.termHeight + start.y - ev.clientY)) });
        } }; const up = () => { document.body.style.cursor = ''; document.body.classList.remove('aster-resizing'); document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); }; document.addEventListener('mousemove', move); document.addEventListener('mouseup', up); };
        this.menu = (name, items) => this.state.menu === name && React.createElement("div", { className: 'dropdown ' + (name === 'project' ? 'wide' : '') }, items.map((item, i) => item.divider ? React.createElement("div", { className: "menu-divider", key: i }) : React.createElement("button", { key: i, className: "menu-item", onClick: () => { this.setState({ menu: null }); item.action && item.action(); } },
            React.createElement(Icon, { name: item.icon || 'circle', size: 15 }),
            React.createElement("span", null, item.label),
            item.shortcut && React.createElement("kbd", null, item.shortcut),
            item.checked && React.createElement(Icon, { name: "check", size: 14 }))));
        this.revealSelectedTabs = () => { document.querySelectorAll(scrollableTabSelector).forEach(strip => { if (!strip.clientWidth || strip.closest('[aria-hidden="true"]'))
            return; const active = strip.querySelector('.active'); if (!active)
            return; const a = active.getBoundingClientRect(), b = strip.getBoundingClientRect(); if (a.left < b.left)
            strip.scrollLeft += a.left - b.left - 3;
        else if (a.right > b.right)
            strip.scrollLeft += a.right - b.right + 3; }); };
        this.copyText = (text) => { if (navigator.clipboard && navigator.clipboard.writeText)
            navigator.clipboard.writeText(text).then(() => this.toast('Copied')).catch(() => this.toast('Clipboard not available'));
        else
            this.toast('Clipboard not available in this preview'); };
        this.exportArtifact = () => { const a = this.state.artifact, blob = new Blob([a === 'plan' ? '# Checkout validation\n\n1. Inspect checkout flow\n2. Add validation rules\n3. Run tests and review' : a === 'test' ? '# Test report\n\n24 passed, 0 failed, 8 pending (simulation).' : '# Walkthrough\n\nCheckout validation integrated (simulation).'], { type: 'text/markdown' }); let url = URL.createObjectURL(blob), link = document.createElement('a'); link.href = url; link.download = a + '.md'; link.click(); URL.revokeObjectURL(url); this.toast('Artifact exported'); };
        this.state = { theme: initial.theme || 'light', sidebar: initial.sidebar !== false, density: initial.density || 'default', tabStyle: initial.tabStyle || 'connected', material: initial.material === 'solid' ? 'solid' : 'glass', glassOpacity: Number.isFinite(initial.glassOpacity) ? Math.max(45, Math.min(95, initial.glassOpacity)) : 72, explorerVisible: initial.explorerVisible !== false, changesVisible: initial.changesVisible !== false, explorerWidth: Number.isFinite(initial.explorerWidth) ? Math.max(180, Math.min(340, initial.explorerWidth)) : 220, workbench: false, terminal: false, sideWidth: 250, chatWidth: 46, termHeight: 230, termMaximized: false, view: 'home', nav: 'sessions', project: 'nex', session: null, sessionTabs: ['s1', 's2', 's4'], pinnedSessions: [], sessionViews: {}, lastSessionByProject: {}, sessions: D.sessions.map(x => ({ ...x })), projects: D.projects.map(x => ({ ...x })), agents: D.agents.map(x => ({ ...x })), tasks: D.tasks.map(x => ({ ...x })), automations: D.automations.map(x => ({ ...x })), plugins: D.plugins.map(x => ({ ...x })), tab: 'review', reviewFile: 'CheckoutService.cs', file: 'CheckoutService.cs', files: D.files.map(x => ({ ...x })), fileTabs: ['CheckoutService.cs', 'CheckoutValidator.cs'], editMode: false, expanded: { src: true, app: true, checkout: true, api: true, tests: true, nex: true, estudy: true, pleiades: false }, prompt: '', messages: {}, context: [], modal: null, query: '', menu: null, toast: '', model: initial.model || 'Claude Sonnet', mode: initial.mode || 'Multi-agent', approval: initial.approval || 'Ask for approval', agentCount: 3, termTab: 'terminal', termInput: '', termLogs: [{ kind: 'command', text: 'dotnet test --no-build --verbosity minimal' }, { kind: 'muted', text: 'Test run for NexGear.Tests.dll (.NET 10.0)' }, { kind: 'normal', text: 'Starting test execution, please wait...' }, { kind: 'success', text: 'Passed  CheckoutServiceTests.RejectsEmptyCart' }, { kind: 'success', text: 'Passed  CheckoutServiceTests.CreatesValidOrder' }, { kind: 'success', text: 'Passed  CheckoutValidatorTests.RejectsInvalidQuantity' }, { kind: 'muted', text: '24 / 32 tests passed · 0 failed · Running...' }], termRunning: true, browserUrl: 'http://localhost:5173/checkout', address: 'http://localhost:5173/checkout', browserPage: 'checkout', browserLoading: false, cartQty: 1, browserDevice: 'desktop', artifact: 'plan', taskFilter: 'all', sessionFilter: 'all', settingTab: 'General', settings: { notifications: true, confirm: true, restore: true, telemetry: false, autoSave: true }, approved: false, revFilter: 'all', layout: 'split', diffMode: 'unified', reviewed: [], activeAgent: 'a2', newTitle: '', newSchedule: 'Weekdays · 09:00', newProject: 'nex', renameSession: null, selectedTask: null, termSessions: ['dotnet test', 'shell'], activeTerm: 'dotnet test', browserHistory: ['http://localhost:5173/checkout'], historyIndex: 0, openFileQuery: '', sessionSearch: '', chatSearch: false, sessionMenu: null, sideSearch: '', browserNotice: '', taskSort: 'status' };
        this.toastTimer = null;
        this.replyTimers = [];
        this.drag = null;
    }
    componentDidMount() { document.addEventListener('keydown', this.keys, true); document.addEventListener('click', this.outside); document.addEventListener('wheel', this.scrollTabs, { passive: false }); document.title = 'Aster · Agent workspace'; window.addEventListener('resize', this.revealSelectedTabs); this.revealSelectedTabs(); }
    componentWillUnmount() { window.removeEventListener('resize', this.revealSelectedTabs); document.removeEventListener('keydown', this.keys, true); document.removeEventListener('click', this.outside); document.removeEventListener('wheel', this.scrollTabs); clearTimeout(this.toastTimer); this.replyTimers.forEach(clearTimeout); }
    componentDidUpdate(prev, old) { if (old.theme !== this.state.theme || old.model !== this.state.model || old.approval !== this.state.approval || old.mode !== this.state.mode || old.sidebar !== this.state.sidebar || old.density !== this.state.density || old.tabStyle !== this.state.tabStyle || old.material !== this.state.material || old.glassOpacity !== this.state.glassOpacity || old.explorerVisible !== this.state.explorerVisible || old.changesVisible !== this.state.changesVisible || old.explorerWidth !== this.state.explorerWidth) {
        try {
            localStorage.setItem('aster-preview', JSON.stringify({ theme: this.state.theme, model: this.state.model, approval: this.state.approval, mode: this.state.mode, sidebar: this.state.sidebar, density: this.state.density, tabStyle: this.state.tabStyle, material: this.state.material, glassOpacity: this.state.glassOpacity, explorerVisible: this.state.explorerVisible, changesVisible: this.state.changesVisible, explorerWidth: this.state.explorerWidth }));
        }
        catch (e) { }
    } if (old.messages !== this.state.messages && this.chatEnd && this.state.layout !== 'workbench')
        this.chatEnd.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); if (old.session !== this.state.session || old.sessionTabs !== this.state.sessionTabs || old.pinnedSessions !== this.state.pinnedSessions || old.project !== this.state.project || old.view !== this.state.view || old.workbench !== this.state.workbench || old.tab !== this.state.tab || old.file !== this.state.file || old.tabStyle !== this.state.tabStyle || old.layout !== this.state.layout || old.density !== this.state.density || old.explorerWidth !== this.state.explorerWidth || old.explorerVisible !== this.state.explorerVisible || old.changesVisible !== this.state.changesVisible || old.sideWidth !== this.state.sideWidth || old.chatWidth !== this.state.chatWidth || old.sidebar !== this.state.sidebar || old.fileTabs !== this.state.fileTabs || old.termTab !== this.state.termTab || old.termMaximized !== this.state.termMaximized || old.terminal !== this.state.terminal || old.settingTab !== this.state.settingTab)
        this.revealSelectedTabs(); }
    renderWorkbenchControls(terminalMax = false) { const s = this.state; return React.createElement("div", { className: "workbench-controls", role: "group", "aria-label": "Workbench layout controls" },
        !terminalMax && React.createElement(Btn, { icon: "terminal", title: (s.terminal ? 'Hide' : 'Open') + ' terminal (Ctrl / Cmd ` or Ctrl / Cmd Alt 6)', active: s.terminal, onClick: this.toggleTerminal }),
        React.createElement(Btn, { icon: s.layout === 'workbench' ? 'restore' : 'maximize', title: s.layout === 'workbench' ? 'Restore workbench split (show session panel)' : 'Maximize workbench', active: s.layout === 'workbench', onClick: this.toggleWorkbenchMax })); }
    renderViewSwitcher() { const s = this.state, active = s.workbench && !(s.terminal && s.termMaximized); return React.createElement("div", { className: "view-switcher", role: "group", "aria-label": "Workbench views", onKeyDown: e => { if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key))
            return; const buttons = Array.from(e.currentTarget.querySelectorAll('button')); const index = buttons.indexOf(document.activeElement); if (index < 0)
            return; e.preventDefault(); buttons[e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : (index + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length].focus(); } }, viewDefs.map(([id, icon, label], index) => { const count = id === 'review' ? this.currentFiles().filter(f => f.change && !s.reviewed.includes(f.name)).length : id === 'agents' ? s.agents.filter(a => a.session === s.session && a.status === 'waiting').length : 0; const selected = active && s.tab === id; return React.createElement("button", { type: "button", key: id, className: 'view-switch-button ' + (selected ? 'active' : ''), title: label + ' (Ctrl / Cmd Alt ' + (index + 1) + ')' + (count ? ' · ' + count + (id === 'review' ? ' unreviewed' : ' awaiting approval') : ''), "aria-label": label, "aria-pressed": selected, onClick: () => this.openView(id) },
        React.createElement(Icon, { name: icon, size: 17 }),
        count > 0 && React.createElement("span", { className: "view-attention", "aria-hidden": "true" }, count > 99 ? '99+' : count)); })); }
    renderTitle() { const s = this.state; return React.createElement("header", { className: "titlebar" },
        React.createElement("button", { type: "button", className: "app-title brand-toggle " + (s.sidebar ? "sidebar-open" : ""), title: (s.sidebar ? "Hide" : "Show") + " sidebar (Ctrl / Cmd B)", "aria-label": "Toggle sidebar", "aria-expanded": s.sidebar, onClick: this.toggleSidebar },
            React.createElement("span", { className: "brand-toggle-icons" },
                React.createElement(Logo, { size: 23 }),
                React.createElement(Icon, { name: "sidebar", size: 21, className: "sidebar-glyph" })),
            React.createElement("strong", null, "Aster")),
        React.createElement("div", { className: "menubar" }, ['File', 'Edit', 'View', 'Workspace', 'Help'].map(m => React.createElement("div", { className: "menu-wrap", key: m },
            React.createElement("button", { className: "native-menu", onClick: () => this.toggleMenu(m) }, m),
            this.menu(m, m === 'File' ? [{ label: 'New session', icon: 'plus', shortcut: 'Ctrl N', action: this.newSession }, { label: 'Open project', icon: 'folder', action: () => this.openModal('project') }, { label: 'Open file', icon: 'file', shortcut: 'Ctrl P', action: () => this.openModal('file') }] : m === 'Edit' ? [{ label: 'Command palette', icon: 'command', shortcut: 'Ctrl K', action: () => this.openModal('command') }, { label: 'Preferences', icon: 'settings', action: this.togglePreferences }] : m === 'View' ? [{ label: 'Toggle sidebar', icon: 'sidebar', shortcut: 'Ctrl B', action: this.toggleSidebar }, { label: 'Toggle Explorer', icon: 'panel-right', action: this.toggleExplorer }, { label: 'Toggle workbench', icon: 'panel-right', action: this.toggleWorkbench }, { label: 'Toggle terminal', icon: 'terminal', shortcut: 'Ctrl `', action: this.toggleTerminal }] : m === 'Workspace' ? [{ label: 'New agent', icon: 'bot', action: () => this.openModal('agent') }, { label: 'Task manager', icon: 'list-check', action: () => this.navigate('tasks') }, { label: 'Automations', icon: 'clock', action: () => this.navigate('automations') }] : [{ label: 'Keyboard shortcuts', icon: 'command', action: () => this.openModal('shortcuts') }, { label: 'About this prototype', icon: 'info', action: () => this.openModal('about') }])))),
        React.createElement("button", { className: "command-center", onClick: () => this.openModal('command') },
            React.createElement(Icon, { name: "search", size: 14 }),
            React.createElement("span", null,
                this.project().name,
                " ",
                React.createElement("span", { className: "command-hint" }, "\u2014 Search commands")),
            React.createElement("kbd", null, "Ctrl K")),
        this.renderViewSwitcher(),
        React.createElement("div", { className: "title-actions" },
            React.createElement("button", { type: "button", className: 'avatar small header-preferences ' + (s.view === 'settings' ? 'selected' : ''), title: "Preferences", "aria-label": "Preferences", onClick: this.togglePreferences },
                React.createElement(Icon, { name: "settings", size: 17 })),
            React.createElement("div", { className: "menu-wrap" },
                React.createElement("button", { type: "button", className: 'btn header-layout ' + (s.menu === 'layout-options' ? 'selected' : ''), title: "Customize layout", "aria-label": "Customize layout", "aria-expanded": s.menu === 'layout-options', onClick: () => this.toggleMenu('layout-options') },
                    React.createElement(Icon, { name: "sliders", size: 17 })),
                this.menu('layout-options', [{ label: s.terminal && s.workbench ? 'Hide terminal' : 'Open terminal', icon: 'terminal', shortcut: 'Ctrl `', action: this.toggleTerminal }, { label: s.layout === 'workbench' && s.workbench ? 'Restore split' : 'Maximize workbench', icon: 'maximize', action: this.toggleWorkbenchMax }, { divider: true }, { label: 'Default density', icon: 'layout', checked: s.density === 'default', action: () => this.setState({ density: 'default' }) }, { label: 'Compact density', icon: 'layout', checked: s.density === 'compact', action: () => this.setState({ density: 'compact' }) }, { divider: true }, { label: 'Connected tabs', icon: 'panel-right', checked: s.tabStyle === 'connected', action: () => this.setState({ tabStyle: 'connected' }) }, { label: 'Pill tabs', icon: 'square', checked: s.tabStyle === 'pill', action: () => this.setState({ tabStyle: 'pill' }) }, { divider: true }, { label: 'Translucent surfaces', icon: 'layers', checked: s.material === 'glass', action: () => this.setState({ material: 'glass' }) }, { label: 'Solid surfaces', icon: 'square', checked: s.material === 'solid', action: () => this.setState({ material: 'solid' }) }])),
            React.createElement("button", { type: "button", className: 'btn header-workbench ' + (s.workbench ? 'selected' : ''), title: "Toggle workbench", "aria-label": "Toggle workbench", "aria-pressed": s.workbench, onClick: this.toggleWorkbench },
                React.createElement(Icon, { name: "panel-right", size: 17 })))); }
    renderRail() { const s = this.state; const links = [['sessions', 'messages', 'Sessions'], ['orchestrator', 'bot', 'Agent manager'], ['tasks', 'list-check', 'Tasks'], ['automations', 'clock', 'Automations'], ['plugins', 'puzzle', 'Plugins']]; return React.createElement("aside", { className: "activity-rail" },
        React.createElement("button", { className: 'rail-btn home-btn ' + (s.view === 'home' ? 'active' : ''), title: "Home / New session", onClick: this.newSession },
            React.createElement(Icon, { name: "home", size: 20 })),
        React.createElement("div", { className: "rail-line" }),
        links.map(([id, ic, label]) => React.createElement("button", { key: id, className: 'rail-btn ' + (s.nav === id && s.view !== 'home' ? 'active' : ''), title: label, "aria-label": label, onClick: () => this.navigate(id) },
            React.createElement(Icon, { name: ic, size: 20 }),
            id === 'orchestrator' && React.createElement("span", { className: "rail-badge" }, s.agents.filter(a => a.status === 'running').length),
            id === 'changes' && React.createElement("span", { className: "rail-indicator" }))),
        React.createElement("div", { className: "rail-bottom" },
            React.createElement("button", { className: "rail-btn", title: "Notifications", onClick: () => this.openModal('notifications') },
                React.createElement(Icon, { name: "bell", size: 20 }),
                React.createElement("span", { className: "rail-indicator" })))); }
    renderSidebar() { const s = this.state; return React.createElement("aside", { className: "sidebar", style: { width: s.sideWidth } },
        React.createElement("div", { className: "side-top sidebar-island navigation-island" },
            React.createElement("div", { className: "side-title" },
                "Sessions",
                React.createElement("div", { className: "inline-actions" },
                    React.createElement(Btn, { icon: "search", title: "Search sessions", onClick: () => this.openModal('sessionSearch') }),
                    React.createElement(Btn, { icon: "more", title: "Workspace options", onClick: () => this.openModal('command') }))),
            React.createElement("div", { className: "side-navigation" },
                React.createElement("button", { className: "new-session", title: "Home / New session", onClick: this.newSession },
                    React.createElement(Icon, { name: "plus", size: 16 }),
                    React.createElement("span", null, "New session"),
                    React.createElement("kbd", null, "Ctrl N")),
                React.createElement("button", { className: "quick-link", title: "Search sessions", onClick: () => this.openModal('sessionSearch') },
                    React.createElement(Icon, { name: "search", size: 15 }),
                    React.createElement("span", null, "Search sessions")),
                [['orchestrator', 'bot', 'Agent manager'], ['tasks', 'list-check', 'Task queue'], ['automations', 'clock', 'Automations'], ['plugins', 'puzzle', 'Plugins']].map(([id, ic, label]) => React.createElement("button", { key: id, title: id === 'tasks' ? 'Tasks' : label, className: 'quick-link ' + (s.view === id ? 'active' : ''), onClick: () => this.navigate(id) },
                    React.createElement(Icon, { name: ic, size: 15 }),
                    React.createElement("span", null, label),
                    id === 'orchestrator' && React.createElement("span", { className: "nav-count" }, s.agents.filter(a => a.status === 'running').length))))),
        React.createElement("div", { className: "side-stack sidebar-island projects-island" },
            React.createElement("div", { className: "side-scroll" },
                React.createElement("div", { className: "section-heading" },
                    React.createElement("span", null,
                        "Projects ",
                        React.createElement("small", null, s.projects.length)),
                    React.createElement(Btn, { icon: "plus", title: "Add project", onClick: () => this.openModal('project') })),
                s.projects.map(p => React.createElement("div", { key: p.id, className: 'project-group ' + (s.project === p.id ? 'is-focused' : '') },
                    React.createElement("div", { className: "project-line" },
                        React.createElement("button", { className: "project-toggle", title: (s.expanded[p.id] ? 'Collapse ' : 'Expand ') + p.name, "aria-label": (s.expanded[p.id] ? 'Collapse ' : 'Expand ') + p.name, "aria-expanded": !!s.expanded[p.id], onClick: () => this.setState({ expanded: { ...s.expanded, [p.id]: !s.expanded[p.id] } }) },
                            React.createElement(Icon, { name: s.expanded[p.id] ? 'chevron-down' : 'chevron-right', size: 12 })),
                        React.createElement("button", { className: "project-row", "aria-current": s.project === p.id ? 'true' : undefined, title: 'Focus ' + p.name, onClick: () => { if (s.project !== p.id)
                                this.selectProject(p.id);
                            else if (!s.expanded[p.id])
                                this.setState({ expanded: { ...s.expanded, [p.id]: true } }); } },
                            React.createElement(Icon, { name: s.expanded[p.id] ? 'folder-open' : 'folder', size: 15 }),
                            React.createElement("span", null, p.name),
                            s.sessions.some(x => x.project === p.id && x.status === 'running') && React.createElement(Dot, { status: "running" }))),
                    s.expanded[p.id] && React.createElement("div", { className: "session-list" }, s.sessions.filter(x => x.project === p.id).map(x => React.createElement("div", { key: x.id, className: 'session-row session-menu-wrap ' + (s.session === x.id && s.view === 'workspace' ? 'active' : '') },
                        React.createElement("button", { onClick: () => this.selectSession(x.id), title: x.title },
                            React.createElement(Dot, { status: x.status }),
                            React.createElement("span", null, x.title),
                            React.createElement("small", null, x.time)),
                        React.createElement("button", { className: "session-more", title: "Session actions", onClick: () => this.setState({ sessionMenu: s.sessionMenu === x.id ? null : x.id }) },
                            React.createElement(Icon, { name: "more", size: 14 })),
                        s.sessionMenu === x.id && React.createElement("div", { className: "dropdown session-dropdown" },
                            React.createElement("button", { className: "menu-item", onClick: () => this.openModal('rename', { newTitle: x.title, renameSession: x.id, sessionMenu: null }) },
                                React.createElement(Icon, { name: "edit" }),
                                React.createElement("span", null, "Rename")),
                            React.createElement("button", { className: "menu-item", onClick: () => { this.setState({ sessions: s.sessions.map(a => a.id === x.id ? { ...a, status: a.status === 'paused' ? 'running' : 'paused' } : a), sessionMenu: null }); this.toast('Session status updated'); } },
                                React.createElement(Icon, { name: x.status === 'paused' ? 'play' : 'pause' }),
                                React.createElement("span", null, x.status === 'paused' ? 'Resume' : 'Pause')),
                            React.createElement("button", { className: "menu-item", onClick: () => this.toggleSessionPin(x.id) },
                                React.createElement(Icon, { name: "pin" }),
                                React.createElement("span", null, s.pinnedSessions.includes(x.id) ? 'Unpin session tab' : 'Pin session tab')),
                            s.sessionTabs.includes(x.id) && !s.pinnedSessions.includes(x.id) && React.createElement("button", { className: "menu-item", onClick: () => { this.setState({ sessionMenu: null }); this.closeSessionTab(x.id); } },
                                React.createElement(Icon, { name: "x" }),
                                React.createElement("span", null, "Close session tab")),
                            React.createElement("button", { className: "menu-item danger", onClick: () => this.removeSession(x.id) },
                                React.createElement(Icon, { name: "trash" }),
                                React.createElement("span", null, "Remove")))))))))),
        React.createElement("div", { className: "side-bottom" },
            React.createElement("div", { className: "sidebar-island status-island" },
                React.createElement("button", { className: "live-summary", title: "Agent activity", onClick: () => this.navigate('orchestrator') },
                    React.createElement(Dot, { status: "running" }),
                    React.createElement("span", null,
                        s.agents.filter(a => a.status === 'running').length,
                        " running \u00B7 ",
                        s.agents.filter(a => a.status === 'waiting').length,
                        " need review"),
                    React.createElement(Icon, { name: "chevron-right", size: 14 }))),
            React.createElement("div", { className: "sidebar-island account-island" },
                React.createElement("div", { className: "account workspace-identity" },
                    React.createElement("span", { className: "avatar" },
                        React.createElement(Icon, { name: "monitor", size: 16 })),
                    React.createElement("span", null,
                        React.createElement("strong", null, "Personal workspace"),
                        React.createElement("small", null, "Local environment"))))),
        React.createElement("div", { className: "resize-handle vertical", onMouseDown: e => this.startDrag('sidebar', e) })); }
    renderRightExplorer(view) { const s = this.state, visible = view === 'files' ? s.explorerVisible : s.changesVisible, p = this.project(), files = this.currentFiles().filter(f => f.change), reviewed = s.reviewed.filter(n => files.some(f => f.name === n)).length; return React.createElement("section", { className: "right-explorer " + (visible ? "explorer-open" : "explorer-hidden"), "aria-hidden": !visible, inert: visible ? undefined : "", "aria-label": view === 'files' ? 'Project files' : 'Review changes explorer', style: { width: visible ? s.explorerWidth : 0 } },
        React.createElement("header", { className: "explorer-header" },
            React.createElement("span", null, view === 'files' ? 'Explorer' : 'Changes'),
            React.createElement("div", { className: "inline-actions" },
                React.createElement(Btn, { icon: "search", title: view === 'files' ? 'Quick open file' : 'Search changed files', onClick: () => this.openModal(view === 'files' ? 'file' : 'changedFile') }),
                React.createElement(Btn, { icon: "refresh", title: view === 'files' ? 'Refresh files' : 'Refresh changes', onClick: () => this.toast(view === 'files' ? 'Files refreshed (mock)' : 'Changes refreshed (mock)') }),
                React.createElement(Btn, { icon: "x", title: view === 'files' ? 'Hide Explorer' : 'Hide Changes panel', onClick: () => this.setState({ [view === 'files' ? 'explorerVisible' : 'changesVisible']: false }) }))),
        React.createElement("div", { className: "explorer-scroll" }, view === 'files' ? React.createElement(Fragment, null,
            React.createElement("div", { className: "explorer-root" },
                React.createElement(Icon, { name: "folder-open", size: 14 }),
                React.createElement("span", null, p.name),
                React.createElement("span", { className: "spacer" }),
                React.createElement(Icon, { name: "git-branch", size: 12 })),
            this.renderTree(false)) : React.createElement(Fragment, null,
            this.renderChangedFiles(true),
            files.length > 0 && React.createElement("div", { className: "review-progress" },
                React.createElement("div", null,
                    React.createElement("strong", null,
                        reviewed,
                        " / ",
                        files.length,
                        " reviewed"),
                    React.createElement("span", null,
                        Math.round(reviewed / files.length * 100),
                        "%")),
                React.createElement("div", { className: "progress-track" },
                    React.createElement("i", { style: { width: reviewed / files.length * 100 + '%' } }))))),
        React.createElement("div", { className: "resize-handle vertical explorer-resize", title: "Resize Explorer", onMouseDown: e => this.startDrag('explorer', e) })); }
    renderComposer(home = false) { const s = this.state; return React.createElement("div", { className: 'composer ' + (home ? 'home-composer' : '') },
        React.createElement("div", { className: "composer-context" }, s.context.map((c, i) => React.createElement("span", { className: "context-chip", key: i },
            React.createElement(Icon, { name: "file", size: 12 }),
            c,
            React.createElement("button", { title: "Remove context", onClick: () => this.setState({ context: s.context.filter((_, j) => j !== i) }) },
                React.createElement(Icon, { name: "x", size: 12 }))))),
        React.createElement("textarea", { value: s.prompt, placeholder: home ? 'Ask Aster to build, plan, or automate anything…' : 'Send instructions to your agents…', onChange: e => this.setState({ prompt: e.target.value }), onKeyDown: e => { if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.send();
            } }, rows: home ? 3 : 2 }),
        React.createElement("div", { className: "composer-tools" },
            React.createElement("div", { className: "menu-wrap up" },
                React.createElement(Btn, { icon: "plus", title: "Add context", onClick: () => this.toggleMenu('context') }),
                this.menu('context', [{ label: 'Attach project file', icon: 'file', action: () => this.openModal('context') }, { label: 'Reference current file', icon: 'at-sign', action: () => this.setState({ context: [...s.context, s.file || 'Workspace'] }) }, { label: 'Reference browser', icon: 'globe', action: () => this.setState({ context: [...s.context, 'Browser: ' + s.browserUrl] }) }])),
            React.createElement("div", { className: "menu-wrap up" },
                React.createElement("button", { className: "composer-select mode-select", onClick: () => this.toggleMenu('mode') },
                    React.createElement(Icon, { name: s.mode === 'Multi-agent' ? 'users' : s.mode === 'Plan' ? 'layers' : 'bot', size: 15 }),
                    React.createElement("span", null, s.mode),
                    React.createElement(Icon, { name: "chevron-down", size: 12 })),
                this.menu('mode', ['Multi-agent', 'Build', 'Plan', 'Ask', 'Computer use'].map(v => ({ label: v, icon: 'bot', checked: s.mode === v, action: () => this.setState({ mode: v }) })))),
            React.createElement("div", { className: "menu-wrap up model-wrap" },
                React.createElement("button", { className: "composer-select", onClick: () => this.toggleMenu('model') },
                    React.createElement("span", { className: "model-spark" }, "\u2726"),
                    React.createElement("span", null, s.model),
                    React.createElement(Icon, { name: "chevron-down", size: 12 })),
                this.menu('model', ['Claude Sonnet', 'GPT High', 'Gemini Pro', 'DeepSeek', 'Auto routing'].map(v => ({ label: v, icon: 'sparkles', checked: s.model === v, action: () => this.setState({ model: v }) })))),
            React.createElement("div", { className: "spacer" }),
            React.createElement("div", { className: "menu-wrap up approval-wrap" },
                React.createElement("button", { className: "composer-select approval-select", title: "Permission mode", onClick: () => this.toggleMenu('approval') },
                    React.createElement(Icon, { name: "shield", size: 15 }),
                    React.createElement("span", null, s.approval === 'Ask for approval' ? 'Ask' : s.approval === 'Read only' ? 'Read only' : 'Auto'),
                    React.createElement(Icon, { name: "chevron-down", size: 12 })),
                this.menu('approval', ['Ask for approval', 'Read only', 'Auto approve'].map(v => ({ label: v, icon: 'shield', checked: s.approval === v, action: () => { this.setState({ approval: v }); this.toast('Permission preset changed (simulation)'); } })))),
            React.createElement("button", { className: "send-button", disabled: !s.prompt.trim(), title: "Send message (Enter)", onClick: this.send },
                React.createElement(Icon, { name: "arrow-up", size: 19 })))); }
    renderSessionTabs(home = false) { const s = this.state, p = this.project(), visible = this.projectSessionTabs(), all = s.sessions.filter(x => x.project === p.id), menuItems = [...(s.session ? [{ label: s.pinnedSessions.includes(s.session) ? 'Unpin current session' : 'Pin current session', icon: 'pin', action: () => this.toggleSessionPin(s.session) }, { divider: true }] : []), ...all.map(x => ({ label: x.title, icon: s.pinnedSessions.includes(x.id) ? 'pin' : s.sessionTabs.includes(x.id) ? 'chat' : 'clock', checked: x.id === s.session, action: () => this.selectSession(x.id) })), { divider: true }, { label: 'New session', icon: 'plus', action: this.newSession }]; return React.createElement("div", { className: "session-tabbar" },
        React.createElement("div", { className: "session-tabs", tabIndex: 0, role: "tablist", "aria-label": p.name + ' sessions' },
            visible.map(x => { const pinned = s.pinnedSessions.includes(x.id); return React.createElement("div", { key: x.id, className: 'session-tab ' + (x.id === s.session && !home ? 'active' : '') + (pinned ? ' pinned' : '') },
                React.createElement("button", { role: "tab", "aria-selected": x.id === s.session && !home, title: x.title + ' · ' + x.status, "aria-label": x.title, onClick: () => this.selectSession(x.id) },
                    React.createElement(Dot, { status: x.status }),
                    pinned && React.createElement(Icon, { name: "pin", size: 11 }),
                    React.createElement("span", null, x.title)),
                !pinned && React.createElement("button", { className: "tab-close", title: 'Close session tab: ' + x.title, "aria-label": 'Close session tab: ' + x.title, onClick: () => this.closeSessionTab(x.id) },
                    React.createElement(Icon, { name: "x", size: 12 }))); }),
            (home || !s.session) && React.createElement("div", { className: "session-tab draft-tab active" },
                React.createElement("button", { role: "tab", "aria-selected": true, title: "New session draft", onClick: () => { } },
                    React.createElement(Icon, { name: "chat", size: 14 }),
                    React.createElement("span", null, "New session")))),
        React.createElement("div", { className: "session-tab-actions" },
            React.createElement(Btn, { icon: "plus", title: "New session in this project", onClick: this.newSession }),
            React.createElement("div", { className: "menu-wrap" },
                React.createElement(Btn, { icon: "chevron-down", title: "Project sessions and pinning", onClick: () => this.toggleMenu('sessionTabs') }),
                this.menu('sessionTabs', menuItems)))); }
    renderHome() { const s = this.state, p = this.project(), recent = s.sessions.find(x => x.project === s.project && x.status === 'running') || s.sessions.find(x => x.project === s.project); return React.createElement("div", { className: "home-view" },
        this.renderSessionTabs(true),
        React.createElement("div", { className: "home-top" },
            React.createElement("div", null,
                React.createElement(Icon, { name: "home", size: 15 }),
                " ",
                React.createElement("span", null, "New session")),
            React.createElement(Btn, { icon: "x", title: "Close session panel", onClick: this.closePrimary })),
        React.createElement("div", { className: "home-content" },
            React.createElement("div", { className: "home-hero" },
                React.createElement(Logo, { size: 58 }),
                React.createElement("h1", null, "What shall we build?")),
            React.createElement("div", { className: "home-bottom" },
                recent && React.createElement("button", { className: "resume-link", onClick: () => this.selectSession(recent.id) },
                    React.createElement(Icon, { name: "git-branch", size: 15 }),
                    React.createElement("span", null,
                        "Continue: ",
                        recent.title),
                    React.createElement(Icon, { name: "arrow-right", size: 13 })),
                React.createElement("div", { className: "home-input" },
                    React.createElement("div", { className: "home-context-bar" },
                        React.createElement(Icon, { name: "monitor", size: 15 }),
                        React.createElement("span", null, "This computer"),
                        React.createElement("span", { className: "vertical-divider" }),
                        React.createElement("div", { className: "menu-wrap" },
                            React.createElement("button", { className: "composer-select", onClick: () => this.toggleMenu('home-project') },
                                React.createElement(Icon, { name: "folder", size: 15 }),
                                p.name,
                                React.createElement(Icon, { name: "chevron-down", size: 12 })),
                            this.menu('home-project', s.projects.map(q => ({ label: q.name, icon: 'folder', action: () => this.setState({ ...this.defaultSessionView(q.id), project: q.id, prompt: s.prompt, context: [] }) })))),
                        React.createElement("span", { className: "vertical-divider" }),
                        React.createElement(Icon, { name: "git-branch", size: 14 }),
                        React.createElement("span", null, p.branch)),
                    this.renderComposer(true)),
                React.createElement("div", { className: "home-hints" }, [['code', 'Build', 'Implement a new feature in this project'], ['git-diff', 'Review', 'Review recent changes and identify issues'], ['layers', 'Plan', 'Create an implementation plan'], ['monitor', 'Computer use', 'Inspect and automate a desktop workflow']].map(([ic, l, text]) => React.createElement("button", { key: l, onClick: () => this.setState({ prompt: text, mode: l === 'Review' ? 'Ask' : l === 'Computer use' ? 'Computer use' : l }) },
                    React.createElement(Icon, { name: ic, size: 14 }),
                    l)))))); }
    renderChat() { const s = this.state, session = this.session(), p = this.project(), demo = s.session === 's1', agents = s.agents.filter(a => a.session === s.session), messages = s.messages[s.session] || []; return React.createElement("section", { className: "chat-pane " + (!s.workbench ? "chat-only" : ""), onTransitionEnd: e => { if (e.target === e.currentTarget)
            this.revealSelectedTabs(); } },
        this.renderSessionTabs(),
        React.createElement("div", { className: "chat-header session-context-header" },
            React.createElement("div", { className: "session-context-path", title: p.name + ' · ' + p.branch },
                React.createElement(Icon, { name: "folder", size: 13 }),
                React.createElement("span", { className: "context-project" }, p.name),
                React.createElement(Icon, { name: "git-branch", size: 12 }),
                React.createElement("span", { className: "branch-name" }, p.branch)),
            React.createElement("span", { className: "session-context-status", title: session?.status || 'idle' },
                React.createElement(Status, { status: session?.status || 'idle' })),
            React.createElement("div", { className: "spacer" }),
            React.createElement("button", { className: "agent-chip", title: agents.length + ' agents in this session', onClick: () => this.openView('agents') },
                React.createElement(Icon, { name: "bot", size: 14 }),
                React.createElement("span", null, agents.length)),
            React.createElement("div", { className: "chat-header-actions" },
                React.createElement(Btn, { icon: "search", title: "Find in conversation", active: s.chatSearch, onClick: () => this.setState({ chatSearch: !s.chatSearch, sessionSearch: '' }) }),
                React.createElement(Btn, { icon: "x", title: "Close session panel", onClick: this.closePrimary }),
                React.createElement("div", { className: "menu-wrap" },
                    React.createElement(Btn, { icon: "more", title: "Session options", onClick: () => this.toggleMenu('chat') }),
                    this.menu('chat', [{ label: 'Rename session', icon: 'edit', action: () => this.openModal('rename', { newTitle: session?.title || '', renameSession: s.session }) }, { label: s.pinnedSessions.includes(s.session) ? 'Unpin session tab' : 'Pin session tab', icon: 'pin', action: () => s.session && this.toggleSessionPin(s.session) }, { label: 'Pause session', icon: 'pause', action: () => { this.setState({ sessions: s.sessions.map(x => x.id === s.session ? { ...x, status: 'paused' } : x) }); this.toast('Session paused'); } }, { label: 'New session', icon: 'plus', action: this.newSession }])))),
        s.chatSearch && React.createElement("div", { className: "chat-find" },
            React.createElement(Icon, { name: "search" }),
            React.createElement("input", { value: s.sessionSearch, onChange: e => this.setState({ sessionSearch: e.target.value }), placeholder: "Find in conversation\u2026", autoFocus: true }),
            React.createElement(Btn, { icon: "x", title: "Close find", onClick: () => this.setState({ chatSearch: false, sessionSearch: '' }) })),
        React.createElement("div", { className: "chat-scroll", key: s.session || 'draft' },
            React.createElement("div", { className: "date-divider" },
                React.createElement("span", null, "Today")),
            demo ? React.createElement(Fragment, null,
                React.createElement("div", { className: "message user-message" },
                    React.createElement("div", { className: "message-meta" },
                        React.createElement("span", { className: "avatar tiny" }, "H"),
                        React.createElement("strong", null, "You"),
                        React.createElement("small", null, "10:24")),
                    React.createElement("div", { className: "user-bubble" }, "Implement checkout validation across the order flow. Add unit tests, verify the build, and let me review the changes before committing.")),
                React.createElement("div", { className: "message assistant-message" },
                    React.createElement("div", { className: "message-meta" },
                        React.createElement("span", { className: "assistant-avatar" },
                            React.createElement(Logo, { size: 17 })),
                        React.createElement("strong", null, "Aster"),
                        React.createElement("span", { className: "muted" }, "Orchestrator"),
                        React.createElement("small", null, "10:24")),
                    React.createElement("p", null, "I\u2019ll coordinate this across three agents. First, we\u2019ll inspect the existing checkout flow, then implement validation and verify it with tests."),
                    React.createElement("div", { className: "plan-card" },
                        React.createElement("div", { className: "plan-card-head" },
                            React.createElement("span", { className: "artifact-icon" },
                                React.createElement(Icon, { name: "file-text", size: 18 })),
                            React.createElement("div", null,
                                React.createElement("strong", null, "Implementation plan"),
                                React.createElement("small", null, "3 steps \u00B7 3 agents assigned")),
                            React.createElement(Btn, { icon: "external", title: "Open implementation plan", onClick: () => { this.setState({ artifact: 'plan' }); this.openView('plan'); } })),
                        s.tasks.filter(t => t.session === 's1').map(t => React.createElement("button", { className: "plan-row", key: t.id, onClick: () => this.openModal('taskDetail', { selectedTask: t.id }) },
                            React.createElement(Icon, { name: t.status === 'done' ? 'circle-check' : t.status === 'running' ? 'activity' : 'circle', className: t.status === 'done' ? 'success-text' : t.status === 'running' ? 'accent-text' : 'muted', size: 16 }),
                            React.createElement("span", null,
                                t.title,
                                React.createElement("small", null, t.agent)),
                            React.createElement("span", { className: 'plan-status ' + t.status }, t.status === 'done' ? 'Done' : t.status === 'running' ? 'Running' : t.status === 'paused' ? 'Paused' : 'Pending')))),
                    React.createElement("div", { className: "tool-trace" },
                        React.createElement("button", { onClick: () => { this.openView('agents'); } },
                            React.createElement(Icon, { name: "chevron-right", size: 13 }),
                            React.createElement(Icon, { name: "terminal", size: 14 }),
                            React.createElement("span", null, "12 tool calls \u00B7 14 files inspected"),
                            React.createElement("span", { className: "muted" }, "1m 42s"))),
                    React.createElement("p", null,
                        "The validator is now integrated into ",
                        React.createElement("button", { className: "inline-code", onClick: () => this.openFile('CheckoutService.cs') }, "CheckoutService.cs"),
                        ". The verifier is running the test suite in parallel."),
                    React.createElement("div", { className: "changes-card" },
                        React.createElement("div", { className: "changes-head" },
                            React.createElement(Icon, { name: "git-diff", size: 17 }),
                            React.createElement("strong", null, "3 files changed"),
                            React.createElement("span", { className: "diff-add" }, "+96"),
                            React.createElement("span", { className: "diff-del" }, "\u22126"),
                            React.createElement("div", { className: "spacer" }),
                            React.createElement("button", { className: "text-button", onClick: () => this.openView('review') },
                                "Review ",
                                React.createElement(Icon, { name: "chevron-right", size: 13 }))),
                        React.createElement("div", { className: "changes-preview" }, s.files.filter(f => f.change).map(f => React.createElement("button", { key: f.name, onClick: () => this.openReviewFile(f.name) },
                            React.createElement(FileIcon, { file: f }),
                            React.createElement("span", null, f.name),
                            React.createElement("span", { className: "diff-add" },
                                "+",
                                f.adds),
                            React.createElement("span", { className: "diff-del" },
                                "\u2212",
                                f.dels))))),
                    React.createElement("div", { className: "message-feedback" },
                        React.createElement(Btn, { icon: "copy", title: "Copy response", onClick: () => this.copyText('Implementation plan: inspect, implement, verify. 3 files changed.') }),
                        React.createElement(Btn, { icon: "thumbs-up", title: "Helpful", onClick: () => this.toast('Feedback recorded locally') }),
                        React.createElement("span", { className: "muted" }, "10:26"))),
                !s.approved ? React.createElement("div", { className: "approval-card" },
                    React.createElement(Icon, { name: "shield", size: 18 }),
                    React.createElement("div", null,
                        React.createElement("strong", null, "Review required"),
                        React.createElement("p", null, "Builder has proposed changes to 3 files. Approve after inspecting the diff."),
                        React.createElement("div", { className: "approval-actions" },
                            React.createElement(Btn, { label: "Review changes", icon: "git-diff", onClick: () => this.openView('review') }),
                            React.createElement(Btn, { label: "Approve", icon: "check", kind: "primary", onClick: this.approve })))) : React.createElement("div", { className: "approved-banner" },
                    React.createElement(Icon, { name: "circle-check", size: 17 }),
                    " Changes approved in preview")) : session && session.id.startsWith('s') && !messages.length ? React.createElement(Fragment, null,
                React.createElement("div", { className: "message user-message" },
                    React.createElement("div", { className: "message-meta" },
                        React.createElement("span", { className: "avatar tiny" }, "H"),
                        React.createElement("strong", null, "You"),
                        React.createElement("small", null, session.time)),
                    React.createElement("div", { className: "user-bubble" },
                        session.title,
                        ". Inspect the project and prepare the next steps.")),
                React.createElement("div", { className: "message assistant-message" },
                    React.createElement("div", { className: "message-meta" },
                        React.createElement("span", { className: "assistant-avatar" },
                            React.createElement(Logo, { size: 17 })),
                        React.createElement("strong", null, "Aster"),
                        React.createElement("span", { className: "muted" }, "Orchestrator")),
                    React.createElement("p", null, session.status === 'done' ? 'The requested review is complete. You can inspect the workspace and continue from here.' : 'I’ve prepared the workspace context for this session. Open Agents or Tasks to see the current activity.'),
                    React.createElement("button", { className: "small-action", onClick: () => this.openView('agents') },
                        React.createElement(Icon, { name: "bot" }),
                        " View assigned agents ",
                        React.createElement(Icon, { name: "arrow-right", size: 14 })))) : !messages.length && React.createElement(Empty, { icon: "chat", title: "Start a conversation", desc: "Describe the next thing you want Aster to do." }),
            messages.filter(m => !s.sessionSearch || m.text.toLowerCase().includes(s.sessionSearch.toLowerCase()) || (m.reply || '').toLowerCase().includes(s.sessionSearch.toLowerCase())).map(m => React.createElement("div", { key: m.id },
                React.createElement("div", { className: "message user-message" },
                    React.createElement("div", { className: "message-meta" },
                        React.createElement("span", { className: "avatar tiny" }, "H"),
                        React.createElement("strong", null, "You"),
                        React.createElement("small", null, "Just now")),
                    React.createElement("div", { className: "user-bubble" },
                        m.text,
                        m.context.length > 0 && React.createElement("div", { className: "message-context" }, m.context.map((x, i) => React.createElement("span", { key: i },
                            React.createElement(Icon, { name: "file", size: 12 }),
                            x))))),
                React.createElement("div", { className: "message assistant-message" },
                    React.createElement("div", { className: "message-meta" },
                        React.createElement("span", { className: "assistant-avatar" },
                            React.createElement(Logo, { size: 17 })),
                        React.createElement("strong", null, "Aster"),
                        React.createElement("span", { className: "muted" }, "Orchestrator")),
                    m.reply ? React.createElement("p", null, m.reply) : React.createElement("div", { className: "thinking" },
                        React.createElement("span", null),
                        React.createElement("span", null),
                        React.createElement("span", null),
                        " Preparing workspace\u2026")))),
            React.createElement("div", { ref: el => this.chatEnd = el })),
        React.createElement("div", { className: "chat-compose" },
            React.createElement("div", { className: "running-line" },
                React.createElement(Dot, { status: session?.status || 'idle' }),
                React.createElement("span", null, session?.status === 'running' ? 'Agents working in the background' : session?.status === 'waiting' ? 'Waiting for your input' : 'Ready for instructions'),
                React.createElement("div", { className: "spacer" }),
                React.createElement("button", { className: "text-button", onClick: () => this.openView('agents') },
                    "View activity ",
                    React.createElement(Icon, { name: "arrow-right", size: 12 }))),
            this.renderComposer(),
            React.createElement("div", { className: "composer-foot" },
                React.createElement("span", null,
                    React.createElement(Icon, { name: "shield", size: 12 }),
                    " ",
                    s.approval),
                React.createElement("span", null, "Shift + Enter for new line")))); }
    renderTree(inPanel = true) { const s = this.state, files = this.currentFiles(), p = this.project(); const row = (f, level) => React.createElement("button", { key: f.name, className: 'tree-file ' + (s.file === f.name ? 'active' : ''), style: { paddingLeft: level * 13 + 10 }, onClick: () => this.openFile(f.name) },
        React.createElement(FileIcon, { file: f }),
        React.createElement("span", null, f.name),
        f.change && React.createElement("span", { className: 'file-change ' + (f.change === 'A' ? 'added' : 'modified') }, f.change)); const folder = (key, label, level) => React.createElement("button", { className: "tree-folder", style: { paddingLeft: level * 13 + 7 }, onClick: () => this.setState({ expanded: { ...s.expanded, [key]: !s.expanded[key] } }) },
        React.createElement(Icon, { name: s.expanded[key] ? 'chevron-down' : 'chevron-right', size: 12 }),
        React.createElement(Icon, { name: s.expanded[key] ? 'folder-open' : 'folder', size: 14 }),
        React.createElement("span", null, label)); return React.createElement("div", { className: "tree" },
        inPanel && React.createElement("div", { className: "tree-title" },
            p.name.toUpperCase(),
            React.createElement(Btn, { icon: "refresh", title: "Refresh files", onClick: () => this.toast('Files refreshed (mock)') })),
        folder('src', 'src', 0),
        s.expanded.src && (s.project === 'nex' ? React.createElement(Fragment, null,
            folder('app', 'NexGear.Application', 1),
            s.expanded.app && React.createElement(Fragment, null,
                folder('checkout', 'Checkout', 2),
                s.expanded.checkout && files.filter(f => f.path.includes('/Checkout/')).map(f => row(f, 3))),
            folder('api', 'NexGear.Api', 1),
            s.expanded.api && files.filter(f => f.type === 'json').map(f => row(f, 2))) : files.filter(f => f.path.startsWith('src/')).map(f => row(f, 1))),
        s.project === 'nex' && React.createElement(Fragment, null,
            folder('tests', 'tests', 0),
            s.expanded.tests && files.filter(f => f.path.startsWith('tests/')).map(f => row(f, 1))),
        files.filter(f => !f.path.includes('/')).map(f => row(f, 0))); }
    renderChangedFiles(panel = true) { const s = this.state, files = this.currentFiles().filter(f => f.change && (s.revFilter === 'all' || (s.revFilter === 'pending' ? !s.reviewed.includes(f.name) : s.reviewed.includes(f.name)))); return React.createElement("div", { className: "changed-tree" },
        panel && React.createElement(Fragment, null,
            React.createElement("div", { className: "tree-title" },
                "Changed files ",
                React.createElement("span", { className: "count-pill" }, files.length)),
            React.createElement("div", { className: "change-filter" },
                React.createElement("select", { "aria-label": "Filter changed files", value: s.revFilter, onChange: e => this.setState({ revFilter: e.target.value }) },
                    React.createElement("option", { value: "all" }, "All changes"),
                    React.createElement("option", { value: "pending" }, "Unreviewed"),
                    React.createElement("option", { value: "reviewed" }, "Reviewed")))),
        files.map(f => React.createElement("button", { key: f.name, className: 'changed-file ' + ((files.find(x => x.name === s.reviewFile) || files[0])?.name === f.name ? 'active' : ''), onClick: () => this.openReviewFile(f.name) },
            React.createElement(FileIcon, { file: f }),
            React.createElement("span", null,
                React.createElement("strong", null, f.name),
                React.createElement("small", null, f.path.split('/').slice(0, -1).join('/'))),
            s.reviewed.includes(f.name) ? React.createElement(Icon, { name: "check", className: "success-text", size: 14 }) : React.createElement("span", { className: 'file-change ' + (f.change === 'A' ? 'added' : 'modified') }, f.change))),
        !files.length && React.createElement("div", { className: "tiny-empty" }, "No changes in this view.")); }
    highlight(line) { const parts = line.split(/(\/\/.*$|"[^"]*"|'[^']*'|\b(?:using|namespace|public|sealed|class|private|readonly|async|await|return|if|new|default|var|false|true|void|const|let|function|export|impl|pub|struct|fn|self)\b|\b\d+\b|\b[A-Z][\w]*\b)/g); return parts.map((x, i) => React.createElement("span", { key: i, className: /^(using|namespace|public|sealed|class|private|readonly|async|await|return|if|new|default|var|false|true|void|const|let|function|export|impl|pub|struct|fn|self)$/.test(x) ? 'syntax-key' : /^['"]/.test(x) ? 'syntax-str' : /^\/\//.test(x) ? 'syntax-comment' : /^\d+$/.test(x) ? 'syntax-num' : /^[A-Z]\w*$/.test(x) ? 'syntax-type' : '' }, x)); }
    renderCode(file, diff = false) { const s = this.state; if (!file)
        return React.createElement(Empty, { icon: "file", title: "No file selected", desc: "Choose a file from the explorer." }); const lines = file.code.split('\n'); let mods = file.name === 'CheckoutService.cs' ? [9, 12, 13, 16, 21, 22, 23, 24, 25, 26] : file.name === 'CheckoutValidator.cs' ? lines.map((_, i) => i) : [9, 10, 11, 12, 16, 17, 18]; if (s.editMode && !diff)
        return React.createElement("textarea", { spellCheck: "false", className: "code-textarea", "aria-label": "Edit source", value: file.code, onChange: e => this.setState({ files: s.files.map(f => f.name === file.name ? { ...f, code: e.target.value } : f) }) }); const renderLine = (line, i, kind = '', prefix = '') => React.createElement("div", { key: kind + i + prefix, className: 'code-line ' + kind },
        React.createElement("span", { className: "line-number" }, i + 1),
        diff && React.createElement("span", { className: "diff-gutter" }, prefix),
        React.createElement("code", null, this.highlight(line) || ' ')); const removed = { 9: '    private readonly IOrderRepository _repository;', 12: '        IOrderRepository orders)', 21: '        var order = Order.Create(request);' }; if (diff && s.diffMode === 'split')
        return React.createElement("div", { className: "split-diff" },
            React.createElement("div", { className: "split-column" },
                React.createElement("div", { className: "split-label" }, "BEFORE"),
                lines.map((l, i) => renderLine(removed[i] || l, i, mods.includes(i) ? 'removed' : '', mods.includes(i) ? '−' : ''))),
            React.createElement("div", { className: "split-column" },
                React.createElement("div", { className: "split-label" }, "AFTER"),
                lines.map((l, i) => renderLine(l, i, mods.includes(i) ? 'inserted' : '', mods.includes(i) ? '+' : '')))); return React.createElement("div", { className: "code-lines" }, lines.map((l, i) => React.createElement(Fragment, { key: i },
        diff && file.name === 'CheckoutService.cs' && removed[i] && renderLine(removed[i], i, 'removed', '−'),
        renderLine(l, i, diff && mods.includes(i) ? 'inserted' : '', diff && mods.includes(i) ? '+' : '')))); }
    renderEditor() { const s = this.state, file = s.files.find(f => f.name === s.file); return React.createElement("div", { className: "editor-view" },
        React.createElement("div", { className: "file-tabbar" },
            React.createElement("div", { className: "file-tabs", tabIndex: 0, role: "tablist", "aria-label": "Open editor files" }, s.fileTabs.map(name => { let f = s.files.find(x => x.name === name); return f && React.createElement("div", { key: name, className: 'file-tab ' + (name === s.file ? 'active' : '') },
                React.createElement("button", { role: "tab", "aria-selected": name === s.file, title: name, onClick: () => this.setState({ file: name, editMode: false }) },
                    React.createElement(FileIcon, { file: f }),
                    React.createElement("span", null, name)),
                React.createElement("button", { className: "tab-close", title: 'Close ' + name, onClick: () => this.closeFile(name) },
                    React.createElement(Icon, { name: "x", size: 13 }))); })),
            React.createElement("div", { className: "file-tab-actions" },
                React.createElement(Btn, { icon: "plus", title: "Open file", onClick: () => this.openModal('file') }),
                this.renderWorkbenchControls())),
        React.createElement("div", { className: "editor-breadcrumb" },
            React.createElement("span", null, file ? file.path.replace(/\//g, ' › ') : 'No file'),
            React.createElement("div", { className: "spacer" }),
            file && React.createElement(Btn, { icon: s.editMode ? 'check' : 'edit', title: s.editMode ? 'Finish editing' : 'Edit file', active: s.editMode, onClick: () => { this.setState({ editMode: !s.editMode }); if (s.editMode)
                    this.toast('Saved in demo memory'); } }),
            file && React.createElement(Btn, { icon: "copy", title: "Copy code", onClick: () => this.copyText(file.code) }),
            React.createElement(Btn, { icon: "panel-right", title: s.explorerVisible ? 'Hide Files' : 'Show Files', active: s.explorerVisible, onClick: this.toggleExplorer, className: "explorer-toggle" })),
        React.createElement("div", { className: "editor-body" },
            React.createElement("div", { className: "editor-main" },
                React.createElement("div", { className: "code-scroll" }, this.renderCode(file)),
                React.createElement("div", { className: "editor-footer" },
                    React.createElement("span", null, file ? file.type === 'cs' ? 'C#' : file.type.toUpperCase() : 'Plain text'),
                    React.createElement("span", null, "UTF-8"),
                    React.createElement("span", null, "Spaces: 4"),
                    React.createElement("span", null, s.editMode ? 'Editing' : 'Preview'))),
            this.renderRightExplorer('files'))); }
    renderReview() { const s = this.state, files = this.currentFiles().filter(f => f.change), file = files.find(f => f.name === s.reviewFile) || files[0]; return React.createElement("div", { className: "review-view" },
        React.createElement("div", { className: "review-toolbar" },
            React.createElement("div", { className: "review-heading" },
                React.createElement(Icon, { name: "git-pull-request", size: 17 }),
                React.createElement("strong", null, "Review changes"),
                React.createElement("span", { className: "muted" },
                    files.length,
                    " files"),
                React.createElement("span", { className: "diff-add" },
                    "+",
                    files.reduce((a, f) => a + f.adds, 0)),
                React.createElement("span", { className: "diff-del" },
                    "\u2212",
                    files.reduce((a, f) => a + f.dels, 0))),
            React.createElement("div", { className: "spacer" }),
            React.createElement(Btn, { icon: "layout", title: "Toggle split / unified diff", active: s.diffMode === 'split', onClick: () => this.setState({ diffMode: s.diffMode === 'split' ? 'unified' : 'split' }) }),
            React.createElement(Btn, { icon: "check", label: s.approved ? 'Approved' : 'Approve all', kind: s.approved ? 'subtle' : 'primary', disabled: s.approved || !files.length, onClick: this.approve }),
            React.createElement(Btn, { icon: "panel-right", title: s.changesVisible ? 'Hide Changes' : 'Show Changes', active: s.changesVisible, onClick: this.toggleExplorer, className: "explorer-toggle" }),
            this.renderWorkbenchControls()),
        React.createElement("div", { className: "review-body" },
            React.createElement("div", { className: "editor-main" }, !files.length ? React.createElement(Empty, { icon: "git-diff", title: "No pending changes", desc: "This project has no proposed changes in the demo.", action: React.createElement(Btn, { icon: "code", label: "Open editor", onClick: () => this.openView('editor') }) }) : React.createElement(Fragment, null,
                React.createElement("div", { className: "diff-file-head" },
                    React.createElement(FileIcon, { file: file }),
                    React.createElement("strong", null, file.name),
                    React.createElement("span", { className: "diff-add" },
                        "+",
                        file.adds),
                    React.createElement("span", { className: "diff-del" },
                        "\u2212",
                        file.dels),
                    React.createElement("div", { className: "spacer" }),
                    React.createElement(Btn, { icon: "code", title: "Open in editor", onClick: () => this.openFile(file.name) }),
                    React.createElement(Btn, { icon: "check", title: s.reviewed.includes(file.name) ? 'Mark unreviewed' : 'Mark reviewed', active: s.reviewed.includes(file.name), onClick: () => this.setState({ reviewed: s.reviewed.includes(file.name) ? s.reviewed.filter(n => n !== file.name) : [...s.reviewed, file.name] }) })),
                React.createElement("div", { className: "diff-path" }, file.path),
                React.createElement("div", { className: "diff-hunk" },
                    React.createElement(Icon, { name: "chevron-down", size: 12 }),
                    React.createElement("span", null, "@@ -8,18 +8,32 @@"),
                    React.createElement("span", { className: "spacer" }),
                    React.createElement("span", null, s.diffMode === 'split' ? 'Side by side' : 'Unified')),
                React.createElement("div", { className: "code-scroll" }, this.renderCode(file, true)))),
            this.renderRightExplorer('changes'))); }
    renderTerminal() { const s = this.state; return React.createElement("section", { className: "terminal-panel " + (!s.terminal ? "terminal-hidden" : s.termMaximized ? "terminal-maximized" : ""), "aria-hidden": !s.terminal || !s.workbench, inert: s.terminal && s.workbench ? undefined : "", style: { height: !s.terminal ? 0 : s.termMaximized ? "100%" : s.termHeight } },
        !s.termMaximized && React.createElement("div", { className: "resize-handle horizontal", title: "Drag to resize terminal", onMouseDown: e => this.startDrag('terminal', e) }),
        React.createElement("div", { className: "terminal-header" },
            React.createElement("div", { className: "terminal-tabs", tabIndex: 0, role: "tablist", "aria-label": "Terminal views" }, [['terminal', 'Terminal'], ['output', 'Output'], ['problems', 'Problems'], ['tasks', 'Tasks']].map(([id, l]) => React.createElement("button", { key: id, role: "tab", "aria-selected": s.termTab === id, className: s.termTab === id ? 'active' : '', onClick: () => this.setState({ termTab: id }) },
                l,
                id === 'tasks' && React.createElement("span", { className: "mini-count" }, s.tasks.filter(t => t.status === 'running').length)))),
            React.createElement("div", { className: "spacer" }),
            React.createElement("div", { className: "menu-wrap" },
                React.createElement("button", { className: "term-selector", onClick: () => this.toggleMenu('termSession') },
                    React.createElement(Icon, { name: "terminal", size: 14 }),
                    React.createElement("span", null, s.activeTerm),
                    React.createElement(Icon, { name: "chevron-down", size: 12 })),
                this.menu('termSession', s.termSessions.map(n => ({ label: n, icon: 'terminal', checked: s.activeTerm === n, action: () => this.setState({ activeTerm: n, termLogs: n === 'shell' ? [] : s.termLogs }) })))),
            React.createElement(Btn, { icon: "plus", title: "New terminal", onClick: () => { const name = 'shell ' + (s.termSessions.length + 1); this.setState({ termSessions: [...s.termSessions, name], activeTerm: name, termLogs: [], termRunning: false, termTab: 'terminal' }); } }),
            React.createElement(Btn, { icon: "trash", title: "Clear terminal", onClick: () => this.setState({ termLogs: [], termRunning: false }) }),
            React.createElement(Btn, { icon: s.termMaximized ? "restore" : "maximize", title: s.termMaximized ? "Restore terminal" : "Maximize terminal", active: s.termMaximized, onClick: this.toggleTerminalMaximized }),
            React.createElement(Btn, { icon: "x", title: "Close terminal", onClick: this.closeTerminal }),
            s.termMaximized && this.renderWorkbenchControls(true)),
        s.termTab === 'terminal' ? React.createElement("div", { className: "terminal-body" },
            React.createElement("div", { className: "terminal-lines" },
                s.termLogs.map((l, i) => React.createElement("div", { className: 'term-line ' + l.kind, key: i },
                    l.kind === 'command' && React.createElement("span", { className: "term-prompt" },
                        "\u279C ",
                        React.createElement("span", null, this.project().name),
                        " "),
                    l.text)),
                s.termRunning && React.createElement("div", { className: "term-running" },
                    React.createElement(Dot, { status: "running" }),
                    " Verifier is running tests ",
                    React.createElement("button", { onClick: () => { this.setState({ termRunning: false, termLogs: [...s.termLogs, { kind: 'muted', text: 'Process stopped by user.' }] }); this.updateTask('t3', 'paused'); } }, "Stop")),
                React.createElement("form", { onSubmit: this.terminalCommand, className: "terminal-input" },
                    React.createElement("span", { className: "term-prompt" },
                        "\u279C ",
                        React.createElement("span", null, this.project().name),
                        " "),
                    React.createElement("input", { "aria-label": "Terminal command", placeholder: "Type a command (try help)", value: s.termInput, onChange: e => this.setState({ termInput: e.target.value }), spellCheck: "false" })),
                React.createElement("div", { ref: e => this.terminalEnd = e }))) : s.termTab === 'tasks' ? React.createElement("div", { className: "terminal-task-list" }, s.tasks.filter(t => t.session === s.session).map(t => React.createElement("div", { key: t.id },
            React.createElement(Status, { status: t.status }),
            React.createElement("span", null, t.title),
            React.createElement(Btn, { icon: t.status === 'running' ? 'pause' : 'play', title: "Toggle task", onClick: () => this.updateTask(t.id, t.status === 'running' ? 'paused' : 'running') })))) : s.termTab === 'problems' ? React.createElement("div", { className: "terminal-empty" },
            React.createElement(Icon, { name: "circle-check", size: 18, className: "success-text" }),
            " No problems detected in this workspace.") : React.createElement("div", { className: "terminal-lines output-lines" },
            React.createElement("div", null, "[10:24:11] Orchestrator initialized"),
            React.createElement("div", null, "[10:24:15] Architect context loaded: 14 files"),
            React.createElement("div", null, "[10:25:31] Builder proposed 3 file changes"),
            React.createElement("div", null, "[10:26:02] Verifier started integration tests"),
            React.createElement("div", { className: "muted" }, "All events are simulated."))); }
    renderBrowser() { const s = this.state; return React.createElement("div", { className: "browser-view" },
        React.createElement("div", { className: "browser-toolbar" },
            React.createElement(Btn, { icon: "arrow-left", title: "Back", disabled: s.historyIndex === 0, onClick: () => this.browserBack(-1) }),
            React.createElement(Btn, { icon: "arrow-right", title: "Forward", disabled: s.historyIndex === s.browserHistory.length - 1, onClick: () => this.browserBack(1) }),
            React.createElement(Btn, { icon: "refresh", title: "Reload preview", onClick: () => this.navigateBrowser(s.browserUrl, false) }),
            React.createElement("form", { className: "address-bar", onSubmit: e => { e.preventDefault(); this.navigateBrowser(s.address); } },
                React.createElement(Icon, { name: "lock", size: 14 }),
                React.createElement("input", { value: s.address, onChange: e => this.setState({ address: e.target.value }), "aria-label": "Browser URL" }),
                React.createElement("button", { title: "Navigate" },
                    React.createElement(Icon, { name: "arrow-right", size: 14 }))),
            React.createElement(Btn, { icon: "monitor", title: "Toggle mobile viewport", active: s.browserDevice === 'mobile', onClick: () => this.setState({ browserDevice: s.browserDevice === 'mobile' ? 'desktop' : 'mobile' }) }),
            React.createElement(Btn, { icon: "external", title: "Open external URL in real browser", onClick: () => { if (/^https?:\/\//i.test(s.browserUrl))
                    window.open(s.browserUrl, '_blank', 'noopener,noreferrer'); } }),
            this.renderWorkbenchControls()),
        React.createElement("div", { className: "browser-notice" },
            React.createElement(Icon, { name: "info", size: 13 }),
            " Embedded browser concept \u00B7 simulated local preview ",
            React.createElement("div", { className: "spacer" }),
            React.createElement("button", { onClick: () => { this.setState({ context: [...s.context, 'Browser: ' + s.browserUrl] }); this.toast('Browser context attached'); } },
                React.createElement(Icon, { name: "at-sign", size: 13 }),
                " Attach context")),
        React.createElement("div", { className: 'browser-canvas ' + (s.browserDevice === 'mobile' ? 'mobile' : '') }, s.browserLoading ? React.createElement("div", { className: "browser-loading" },
            React.createElement("div", { className: "loading-spinner" }),
            " Loading preview\u2026") : s.browserPage === 'external' ? React.createElement(Empty, { icon: "globe", title: "External navigation preview", desc: 'The real desktop application would navigate to ' + s.browserUrl + '. This offline prototype does not load external pages.', action: React.createElement(Btn, { label: "Return to local preview", icon: "arrow-left", onClick: () => this.navigateBrowser('http://localhost:5173/checkout') }) }) : React.createElement("div", { className: "store" },
            React.createElement("div", { className: "store-nav" },
                React.createElement("span", { className: "store-brand" },
                    React.createElement("span", null, "N"),
                    " NexGear"),
                React.createElement("div", null,
                    React.createElement("button", { onClick: () => this.navigateBrowser('http://localhost:5173/') }, "Store"),
                    React.createElement("button", { onClick: () => this.navigateBrowser('http://localhost:5173/checkout') },
                        "Cart (",
                        s.cartQty,
                        ")"))),
            s.browserPage === 'home' ? React.createElement("div", { className: "store-home" },
                React.createElement("span", { className: "eyebrow" }, "NEXGEAR DEMO STORE"),
                React.createElement("h1", null, "Gear for your next build."),
                React.createElement("p", null, "Explore our curated selection of desktop accessories."),
                React.createElement(Btn, { label: "View cart", kind: "primary", icon: "arrow-right", onClick: () => this.navigateBrowser('http://localhost:5173/checkout') })) : React.createElement("div", { className: "store-content" },
                React.createElement("div", { className: "store-breadcrumb" }, "Home / Shopping cart / Checkout"),
                React.createElement("h1", null, "Checkout"),
                React.createElement("p", null, "Review your order before placing it."),
                React.createElement("div", { className: "store-grid" },
                    React.createElement("div", null,
                        React.createElement("h3", null, "Shipping details"),
                        React.createElement("label", null,
                            "Full name",
                            React.createElement("input", { placeholder: "Jane Smith" })),
                        React.createElement("label", null,
                            "Email address",
                            React.createElement("input", { placeholder: "jane@example.com", type: "email" })),
                        React.createElement("label", null,
                            "Shipping address",
                            React.createElement("input", { placeholder: "Street address" })),
                        React.createElement("div", { className: "store-form-row" },
                            React.createElement("label", null,
                                "City",
                                React.createElement("input", { placeholder: "Ho Chi Minh City" })),
                            React.createElement("label", null,
                                "Postal code",
                                React.createElement("input", { placeholder: "700000" }))),
                        React.createElement("button", { className: "store-submit", onClick: () => this.setState({ browserNotice: 'Validation demo: enter a name, email and shipping address. No order was placed.' }) },
                            "Place order ",
                            React.createElement(Icon, { name: "arrow-right", size: 15 })),
                        s.browserNotice && React.createElement("div", { className: "store-alert" }, s.browserNotice)),
                    React.createElement("div", { className: "store-summary" },
                        React.createElement("h3", null, "Order summary"),
                        React.createElement("div", { className: "store-product" },
                            React.createElement("div", { className: "product-visual" },
                                React.createElement(Icon, { name: "monitor", size: 32 })),
                            React.createElement("div", null,
                                React.createElement("strong", null, "Studio Display"),
                                React.createElement("small", null, "27 inch \u00B7 Midnight"),
                                React.createElement("b", null, "$299.00"))),
                        React.createElement("div", { className: "quantity" },
                            React.createElement("span", null, "Quantity"),
                            React.createElement("button", { onClick: () => this.setState({ cartQty: Math.max(1, s.cartQty - 1) }) }, "\u2212"),
                            React.createElement("b", null, s.cartQty),
                            React.createElement("button", { onClick: () => this.setState({ cartQty: s.cartQty + 1 }) }, "+")),
                        React.createElement("div", { className: "order-line" },
                            React.createElement("span", null, "Subtotal"),
                            React.createElement("b", null,
                                "$",
                                (s.cartQty * 299).toFixed(2))),
                        React.createElement("div", { className: "order-line" },
                            React.createElement("span", null, "Shipping"),
                            React.createElement("b", null, "Free")),
                        React.createElement("div", { className: "order-total" },
                            React.createElement("span", null, "Total"),
                            React.createElement("b", null,
                                "$",
                                (s.cartQty * 299).toFixed(2))))))))); }
    renderAgentCard(a, compact = false) { const s = this.state; return React.createElement("div", { key: a.id, className: 'agent-card ' + (compact ? 'compact' : '') + ' ' + (s.activeAgent === a.id ? 'chosen' : '') },
        React.createElement("div", { className: "agent-card-top" },
            React.createElement("span", { className: 'agent-symbol ' + a.color },
                React.createElement(Icon, { name: a.icon, size: 20 })),
            React.createElement("div", null,
                React.createElement("strong", null, a.name),
                React.createElement("small", null, a.role)),
            React.createElement("div", { className: "spacer" }),
            React.createElement(Status, { status: a.status })),
        React.createElement("div", { className: "agent-model" },
            React.createElement(Icon, { name: "sparkles", size: 13 }),
            a.model,
            React.createElement("span", null, "\u00B7"),
            React.createElement("span", null, s.sessions.find(x => x.id === a.session)?.title || 'Unassigned')),
        React.createElement("div", { className: "agent-current" },
            React.createElement("span", null, "Current task"),
            React.createElement("strong", null, a.task)),
        React.createElement("div", { className: "agent-progress" },
            React.createElement("div", { className: "progress-track" },
                React.createElement("i", { style: { width: a.progress + '%' }, className: a.status === 'done' ? 'green-bar' : '' })),
            React.createElement("span", null,
                a.progress,
                "%")),
        React.createElement("div", { className: "agent-card-footer" },
            React.createElement(Btn, { icon: "activity", label: "Activity", onClick: () => this.setState({ activeAgent: a.id, modal: 'agentDetail' }) }),
            React.createElement("div", { className: "spacer" }),
            a.status === 'waiting' ? React.createElement(Btn, { label: "Review", icon: "git-diff", onClick: () => { if (a.session)
                    this.selectSession(a.session); this.openView('review'); } }) : a.status !== 'done' ? React.createElement(Btn, { label: a.status === 'running' ? 'Pause' : 'Run', icon: a.status === 'running' ? 'pause' : 'play', onClick: () => this.toggleAgent(a.id) }) : React.createElement("span", { className: "success-text" },
                React.createElement(Icon, { name: "check", size: 14 }),
                " Finished"))); }
    renderAgentPanel() { let agents = this.state.agents.filter(a => a.session === this.state.session); return React.createElement("div", { className: "pane-scroll agent-panel" },
        React.createElement("div", { className: "pane-heading" },
            React.createElement("div", null,
                React.createElement("h2", null, "Session agents"),
                React.createElement("p", null, "Coordinate independent workers in this session.")),
            React.createElement("div", { className: "agent-pane-actions" },
                React.createElement(Btn, { icon: "plus", label: "Add agent", onClick: () => this.openModal('agent') }),
                this.renderWorkbenchControls())),
        React.createElement("div", { className: "orchestrator-node" },
            React.createElement("span", { className: "agent-symbol orchestrator" },
                React.createElement(Logo, { size: 23 })),
            React.createElement("div", null,
                React.createElement("strong", null, "Aster Orchestrator"),
                React.createElement("small", null, "Delegates \u00B7 monitors \u00B7 consolidates")),
            React.createElement(Status, { status: agents.some(a => a.status === 'running') ? 'running' : 'idle' })),
        agents.length ? React.createElement("div", { className: "agent-connection" },
            React.createElement("div", { className: "connection-label" },
                agents.length,
                " assigned agents"),
            agents.map(a => this.renderAgentCard(a, true))) : React.createElement(Empty, { icon: "bot", title: "No agents assigned", desc: "Add an agent to start coordinating work.", action: React.createElement(Btn, { label: "Add agent", icon: "plus", onClick: () => this.openModal('agent') }) })); }
    renderArtifact() { const s = this.state; return React.createElement("div", { className: "artifact-view" },
        React.createElement("div", { className: "artifact-sidebar" },
            React.createElement("div", { className: "tree-title" },
                "ARTIFACTS ",
                React.createElement("span", { className: "count-pill" }, "3")),
            [['plan', 'Implementation plan', 'Draft · 3 steps'], ['walkthrough', 'Walkthrough', 'Updated just now'], ['test', 'Test report', '24 / 32 passed']].map(([id, t, d]) => React.createElement("button", { key: id, className: 'artifact-row ' + (s.artifact === id ? 'active' : ''), onClick: () => this.setState({ artifact: id }) },
                React.createElement(Icon, { name: "file-text", size: 17 }),
                React.createElement("span", null,
                    React.createElement("strong", null, t),
                    React.createElement("small", null, d))))),
        React.createElement("div", { className: "artifact-content" },
            React.createElement("div", { className: "artifact-doc-toolbar" },
                React.createElement("span", null,
                    React.createElement(Icon, { name: "file-text", size: 15 }),
                    " ",
                    s.artifact === 'plan' ? 'implementation-plan.md' : s.artifact === 'test' ? 'test-report.md' : 'walkthrough.md'),
                React.createElement("div", { className: "spacer" }),
                React.createElement(Btn, { icon: "copy", title: "Copy artifact text", onClick: () => this.copyText(s.artifact === 'plan' ? 'Implementation plan: inspect checkout, implement validator, run tests.' : s.artifact === 'test' ? '24 / 32 passed; 0 failed.' : 'Checkout validator integrated.') }),
                React.createElement(Btn, { icon: "download", title: "Export artifact", onClick: () => this.exportArtifact() }),
                this.renderWorkbenchControls()),
            React.createElement("article", { className: "artifact-doc" },
                React.createElement("span", { className: "eyebrow" }, "GENERATED ARTIFACT \u00B7 PREVIEW"),
                s.artifact === 'plan' ? React.createElement(Fragment, null,
                    React.createElement("h1", null, "Checkout validation"),
                    React.createElement("p", { className: "lead" }, "Implementation plan"),
                    React.createElement("div", { className: "doc-metadata" },
                        React.createElement("span", null, "Author: Architect"),
                        React.createElement("span", null, "3 steps"),
                        React.createElement("span", null, "10:24 today")),
                    React.createElement("h3", null, "Objective"),
                    React.createElement("p", null, "Ensure invalid checkout requests are rejected before order creation. Preserve existing domain boundaries and validate input consistently."),
                    React.createElement("h3", null, "Proposed changes"),
                    s.tasks.filter(t => t.session === 's1').map((t, i) => React.createElement("div", { className: "doc-step", key: t.id },
                        React.createElement("span", null, i + 1),
                        React.createElement("div", null,
                            React.createElement("strong", null, t.title),
                            React.createElement("p", null, t.detail),
                            React.createElement(Status, { status: t.status })))),
                    React.createElement("h3", null, "Verification"),
                    React.createElement("p", null, "Run the full unit test suite and inspect the generated diff before accepting changes.")) : s.artifact === 'walkthrough' ? React.createElement(Fragment, null,
                    React.createElement("h1", null, "Implementation walkthrough"),
                    React.createElement("p", { className: "lead" }, "Validation integration"),
                    React.createElement("h3", null, "What changed"),
                    React.createElement("p", null, "Added an independent checkout validator and wired it into the service before order persistence."),
                    React.createElement("h3", null, "Files"),
                    this.currentFiles().filter(f => f.change).map(f => React.createElement("button", { className: "doc-file", key: f.name, onClick: () => this.openFile(f.name) },
                        React.createElement(FileIcon, { file: f }),
                        f.name,
                        React.createElement(Icon, { name: "arrow-right", size: 14 }))),
                    React.createElement("h3", null, "Next steps"),
                    React.createElement("p", null, "Complete the test run and approve the proposed changes.")) : React.createElement(Fragment, null,
                    React.createElement("h1", null, "Test report"),
                    React.createElement("p", { className: "lead" }, "Checkout validation suite"),
                    React.createElement("div", { className: "test-metrics" },
                        React.createElement("div", null,
                            React.createElement("strong", null, "24"),
                            React.createElement("small", null, "Passed")),
                        React.createElement("div", null,
                            React.createElement("strong", null, "0"),
                            React.createElement("small", null, "Failed")),
                        React.createElement("div", null,
                            React.createElement("strong", null, "8"),
                            React.createElement("small", null, "Pending"))),
                    React.createElement("h3", null, "Latest test cases"),
                    ['RejectsEmptyCart', 'CreatesValidOrder', 'RejectsInvalidQuantity'].map(n => React.createElement("div", { className: "test-case", key: n },
                        React.createElement(Icon, { name: "circle-check", className: "success-text" }),
                        " ",
                        n,
                        " ",
                        React.createElement("span", { className: "spacer" }),
                        React.createElement("span", null, "Passed"))),
                    React.createElement("p", null, "Simulated test output for the UI prototype."))))); }
    renderWorkbench() { const s = this.state; return React.createElement("section", { className: "workbench " + (s.workbench ? "workbench-open" : "workbench-hidden") + (s.terminal && s.termMaximized ? " terminal-fullscreen" : ""), ref: el => this.workbenchNode = el, "aria-hidden": !s.workbench, inert: s.workbench ? undefined : "", onTransitionEnd: e => { if (e.target === e.currentTarget)
            this.revealSelectedTabs(); } },
        React.createElement("div", { className: "tool-surface", "aria-hidden": s.terminal && s.termMaximized, inert: s.terminal && s.termMaximized ? "" : undefined },
            React.createElement("div", { className: "workbench-content", key: s.tab }, s.tab === 'editor' ? this.renderEditor() : s.tab === 'review' ? this.renderReview() : s.tab === 'browser' ? this.renderBrowser() : s.tab === 'agents' ? this.renderAgentPanel() : this.renderArtifact())),
        this.renderTerminal()); }
    renderOverview() { const s = this.state, filtered = s.agents.filter(a => s.sessionFilter === 'all' || s.sessions.find(x => x.id === a.session)?.project === s.sessionFilter); return React.createElement("div", { className: "page agent-manager" },
        React.createElement("div", { className: "page-top" },
            React.createElement("div", { className: "breadcrumb" },
                React.createElement(Icon, { name: "bot", size: 16 }),
                " Agent manager"),
            React.createElement("div", { className: "spacer" }),
            React.createElement(Btn, { icon: "refresh", title: "Refresh agents", onClick: () => this.toast('Agent state refreshed (mock)') }),
            React.createElement(Btn, { icon: "plus", label: "New agent", kind: "primary", onClick: () => this.openModal('agent') })),
        React.createElement("div", { className: "page-scroll" },
            React.createElement("div", { className: "page-inner" },
                React.createElement("div", { className: "page-heading" },
                    React.createElement("h1", null, "Agent manager"),
                    React.createElement("p", null, "Coordinate active sessions and inspect agent activity.")),
                React.createElement("div", { className: "agent-list-toolbar" },
                    React.createElement("div", { className: "agent-status-summary" }, [['running', 'Running'], ['waiting', 'Need review'], ['done', 'Completed']].map(([id, l]) => React.createElement("span", { key: id },
                        React.createElement(Dot, { status: id }),
                        s.agents.filter(a => a.status === id).length,
                        " ",
                        l.toLowerCase()))),
                    React.createElement("select", { value: s.sessionFilter, "aria-label": "Filter agents", onChange: e => this.setState({ sessionFilter: e.target.value }) },
                        React.createElement("option", { value: "all" }, "All projects"),
                        s.projects.map(p => React.createElement("option", { key: p.id, value: p.id }, p.name)))),
                React.createElement("div", { className: "agent-list" },
                    React.createElement("div", { className: "agent-list-header" },
                        React.createElement("span", null, "Agent / model"),
                        React.createElement("span", null, "Current task"),
                        React.createElement("span", null, "Status"),
                        React.createElement("span", null, "Actions")),
                    filtered.map(a => React.createElement("div", { className: "agent-list-row", key: a.id },
                        React.createElement("button", { className: "agent-list-name", onClick: () => this.setState({ activeAgent: a.id, modal: 'agentDetail' }) },
                            React.createElement("span", { className: 'agent-symbol ' + a.color },
                                React.createElement(Icon, { name: a.icon, size: 17 })),
                            React.createElement("span", null,
                                React.createElement("strong", null, a.name),
                                React.createElement("small", null,
                                    a.role,
                                    " \u00B7 ",
                                    a.model))),
                        React.createElement("div", { className: "agent-list-task" },
                            React.createElement("strong", null, a.task),
                            React.createElement("small", null, s.sessions.find(x => x.id === a.session)?.title || 'Unassigned'),
                            React.createElement("div", { className: "agent-progress" },
                                React.createElement("div", { className: "progress-track" },
                                    React.createElement("i", { className: a.status === 'done' ? 'green-bar' : '', style: { width: a.progress + '%' } })),
                                React.createElement("span", null,
                                    a.progress,
                                    "%"))),
                        React.createElement(Status, { status: a.status }),
                        React.createElement("div", { className: "agent-list-actions" },
                            React.createElement(Btn, { icon: "activity", title: "Agent activity", onClick: () => this.setState({ activeAgent: a.id, modal: 'agentDetail' }) }),
                            a.status === 'waiting' ? React.createElement(Btn, { icon: "git-diff", title: "Review changes", onClick: () => { if (a.session)
                                    this.selectSession(a.session); this.openView('review'); } }) : a.status !== 'done' && React.createElement(Btn, { icon: a.status === 'running' ? 'pause' : 'play', title: a.status === 'running' ? 'Pause agent' : 'Run agent', onClick: () => this.toggleAgent(a.id) })))),
                    !filtered.length && React.createElement(Empty, { icon: "bot", title: "No agents", desc: "Choose another project or create an agent." })),
                React.createElement("div", { className: "page-section-heading" },
                    React.createElement("div", null,
                        React.createElement("h2", null, "Sessions")),
                    React.createElement(Btn, { icon: "list-check", label: "Task queue", onClick: () => this.navigate('tasks') })),
                React.createElement("div", { className: "overview-sessions" }, s.sessions.map(x => React.createElement("button", { key: x.id, onClick: () => this.selectSession(x.id) },
                    React.createElement(Icon, { name: "folder", size: 16 }),
                    React.createElement("span", null,
                        React.createElement("strong", null, x.title),
                        React.createElement("small", null,
                            s.projects.find(p => p.id === x.project)?.name,
                            " \u00B7 ",
                            x.kind)),
                    React.createElement(Status, { status: x.status }),
                    React.createElement(Icon, { name: "chevron-right", size: 15 }))))))); }
    renderTasks() { const s = this.state; let tasks = s.tasks.filter(t => s.taskFilter === 'all' || t.status === s.taskFilter); return React.createElement("div", { className: "page" },
        React.createElement("div", { className: "page-top" },
            React.createElement("div", { className: "breadcrumb" },
                React.createElement(Icon, { name: "layers", size: 15 }),
                " Workspace ",
                React.createElement(Icon, { name: "chevron-right", size: 12 }),
                " Tasks"),
            React.createElement("div", { className: "spacer" }),
            React.createElement(Btn, { icon: "plus", label: "New task", kind: "primary", onClick: () => this.openModal('task') })),
        React.createElement("div", { className: "page-scroll" },
            React.createElement("div", { className: "page-inner" },
                React.createElement("div", { className: "page-heading" },
                    React.createElement("span", { className: "eyebrow" }, "Work management"),
                    React.createElement("h1", null, "Task queue"),
                    React.createElement("p", null, "Track running jobs, queued work and human approval gates.")),
                React.createElement("div", { className: "task-summary" }, [['running', 'Running'], ['waiting', 'Awaiting approval'], ['queued', 'Queued'], ['done', 'Completed']].map(([id, l]) => React.createElement("button", { key: id, onClick: () => this.setState({ taskFilter: s.taskFilter === id ? 'all' : id }), className: s.taskFilter === id ? 'active' : '' },
                    React.createElement(Dot, { status: id }),
                    React.createElement("span", null, l),
                    React.createElement("strong", null, s.tasks.filter(t => t.status === id).length)))),
                React.createElement("div", { className: "page-section-heading" },
                    React.createElement("div", { className: "segmented" }, [['all', 'All tasks'], ['running', 'Running'], ['waiting', 'Needs review'], ['done', 'Done'], ['paused', 'Paused']].map(([v, l]) => React.createElement("button", { key: v, className: s.taskFilter === v ? 'active' : '', onClick: () => this.setState({ taskFilter: v }) }, l))),
                    React.createElement("select", { "aria-label": "Task sorting", value: s.taskSort, onChange: e => this.setState({ taskSort: e.target.value }) },
                        React.createElement("option", { value: "status" }, "By status"),
                        React.createElement("option", { value: "name" }, "By name"))),
                React.createElement("div", { className: "task-table" },
                    React.createElement("div", { className: "task-table-head" },
                        React.createElement("span", null, "Task"),
                        React.createElement("span", null, "Agent / Project"),
                        React.createElement("span", null, "Status"),
                        React.createElement("span", null, "Actions")),
                    tasks.sort((a, b) => s.taskSort === 'name' ? a.title.localeCompare(b.title) : 0).map(t => React.createElement("div", { key: t.id, className: "task-table-row" },
                        React.createElement("button", { className: "task-name", onClick: () => this.openModal('taskDetail', { selectedTask: t.id }) },
                            React.createElement(Icon, { name: t.status === 'done' ? 'circle-check' : 'list-check', className: t.status === 'done' ? 'success-text' : '', size: 19 }),
                            React.createElement("span", null,
                                React.createElement("strong", null, t.title),
                                React.createElement("small", null, t.detail))),
                        React.createElement("div", null,
                            React.createElement("strong", null, t.agent),
                            React.createElement("small", null, s.projects.find(p => p.id === s.sessions.find(x => x.id === t.session)?.project)?.name || 'Workspace')),
                        React.createElement(Status, { status: t.status }),
                        React.createElement("div", { className: "task-actions" },
                            t.status !== 'done' && React.createElement(Btn, { icon: t.status === 'running' ? 'pause' : t.status === 'waiting' ? 'check' : 'play', title: t.status === 'waiting' ? 'Approve task' : 'Toggle task', onClick: () => this.updateTask(t.id, t.status === 'running' ? 'paused' : t.status === 'waiting' ? 'done' : 'running') }),
                            React.createElement(Btn, { icon: "external", title: "Open session", onClick: () => t.session ? this.selectSession(t.session) : this.toast('Task is not assigned to a session') })))),
                    !tasks.length && React.createElement(Empty, { icon: "list-check", title: "No tasks in this filter", desc: "Switch filters or create a task." }))))); }
    renderAutomations() { const s = this.state; return React.createElement("div", { className: "page" },
        React.createElement("div", { className: "page-top" },
            React.createElement("div", { className: "breadcrumb" },
                React.createElement(Icon, { name: "layers", size: 15 }),
                " Workspace ",
                React.createElement(Icon, { name: "chevron-right", size: 12 }),
                " Automations"),
            React.createElement("div", { className: "spacer" }),
            React.createElement(Btn, { icon: "plus", label: "New automation", kind: "primary", onClick: () => this.openModal('automation') })),
        React.createElement("div", { className: "page-scroll" },
            React.createElement("div", { className: "page-inner" },
                React.createElement("div", { className: "page-heading" },
                    React.createElement("span", { className: "eyebrow" }, "SCHEDULED WORK"),
                    React.createElement("h1", null, "Automations"),
                    React.createElement("p", null, "Set recurring agent workflows and keep your projects moving.")),
                React.createElement("div", { className: "info-strip" },
                    React.createElement(Icon, { name: "info", size: 19 }),
                    React.createElement("div", null,
                        React.createElement("strong", null, "Automation design preview"),
                        React.createElement("p", null, "Schedules and manual runs are simulated. Nothing executes in the background."))),
                React.createElement("div", { className: "automation-list" }, s.automations.map(a => React.createElement("div", { key: a.id, className: "automation-card" },
                    React.createElement("span", { className: "agent-symbol blue" },
                        React.createElement(Icon, { name: a.icon, size: 22 })),
                    React.createElement("div", { className: "automation-content" },
                        React.createElement("h3", null, a.title),
                        React.createElement("p", null, a.description),
                        React.createElement("div", null,
                            React.createElement(Icon, { name: "calendar", size: 14 }),
                            a.schedule,
                            React.createElement("span", null, "\u00B7"),
                            React.createElement(Icon, { name: "folder", size: 14 }),
                            a.project)),
                    React.createElement("div", { className: "automation-actions" },
                        React.createElement(Switch, { on: a.enabled, label: 'Enable ' + a.title, click: () => this.setState({ automations: s.automations.map(x => x.id === a.id ? { ...x, enabled: !x.enabled } : x) }) }),
                        React.createElement(Btn, { icon: "play", label: "Run now", onClick: () => { this.setState({ tasks: [{ id: 't' + Date.now(), title: a.title, agent: 'Automation', status: 'queued', session: s.session, detail: 'Manual simulation run' }, ...s.tasks] }); this.toast('Automation added to simulated task queue'); } })))))))); }
    renderPlugins() { const s = this.state; return React.createElement("div", { className: "page" },
        React.createElement("div", { className: "page-top" },
            React.createElement("div", { className: "breadcrumb" },
                React.createElement(Icon, { name: "layers", size: 15 }),
                " Workspace ",
                React.createElement(Icon, { name: "chevron-right", size: 12 }),
                " Plugins"),
            React.createElement("div", { className: "spacer" }),
            React.createElement(Btn, { icon: "plus", label: "Add connector", kind: "primary", onClick: () => this.openModal('plugin') })),
        React.createElement("div", { className: "page-scroll" },
            React.createElement("div", { className: "page-inner" },
                React.createElement("div", { className: "page-heading" },
                    React.createElement("span", { className: "eyebrow" }, "EXTEND YOUR WORKSPACE"),
                    React.createElement("h1", null, "Plugins & tools"),
                    React.createElement("p", null, "Control the tools your agents can access, from developer services to desktop actions.")),
                React.createElement("div", { className: "info-strip" },
                    React.createElement(Icon, { name: "shield", size: 20 }),
                    React.createElement("div", null,
                        React.createElement("strong", null, "Permission-first by design"),
                        React.createElement("p", null, "Tool connections are mock configuration controls. No external account is connected."))),
                React.createElement("div", { className: "plugin-grid" }, s.plugins.map(p => React.createElement("div", { key: p.name, className: "plugin-card" },
                    React.createElement("div", { className: "plugin-card-top" },
                        React.createElement("span", { className: "agent-symbol blue" },
                            React.createElement(Icon, { name: p.icon, size: 23 })),
                        React.createElement(Switch, { on: p.enabled, label: 'Enable ' + p.name, click: () => this.setState({ plugins: s.plugins.map(x => x.name === p.name ? { ...x, enabled: !x.enabled } : x) }) })),
                    React.createElement("h3", null, p.name),
                    React.createElement("p", null, p.description),
                    React.createElement("div", { className: "plugin-footer" },
                        React.createElement("span", { className: "muted" }, p.category),
                        React.createElement("span", { className: p.enabled ? 'success-text' : 'muted' },
                            React.createElement(Dot, { status: p.enabled ? 'done' : 'idle' }),
                            p.enabled ? 'Enabled' : 'Disabled')))))))); }
    renderSettings() { const s = this.state; const setting = (key, title, desc) => React.createElement("div", { className: "setting-row", key: key },
        React.createElement("div", null,
            React.createElement("strong", null, title),
            React.createElement("p", null, desc)),
        React.createElement(Switch, { on: s.settings[key], label: title, click: () => this.setState({ settings: { ...s.settings, [key]: !s.settings[key] } }) })); return React.createElement("div", { className: "page" },
        React.createElement("div", { className: "page-top" },
            React.createElement("div", { className: "breadcrumb" },
                React.createElement(Icon, { name: "settings", size: 15 }),
                " Settings"),
            React.createElement("div", { className: "spacer" }),
            React.createElement("span", { className: "muted" }, "Aster preview")),
        React.createElement("div", { className: "page-scroll" },
            React.createElement("div", { className: "page-inner" },
                React.createElement("div", { className: "page-heading" },
                    React.createElement("span", { className: "eyebrow" }, "Preferences"),
                    React.createElement("h1", null, "Settings"),
                    React.createElement("p", null, "Customize your personal agent workspace.")),
                React.createElement("div", { className: "settings-layout" },
                    React.createElement("div", { className: "settings-nav", tabIndex: 0, "aria-label": "Settings sections" }, ['General', 'Appearance', 'Models & agents', 'Permissions', 'Keyboard shortcuts', 'About'].map(x => React.createElement("button", { key: x, className: s.settingTab === x ? 'active' : '', onClick: () => this.setState({ settingTab: x }) }, x))),
                    React.createElement("div", { className: "settings-content" },
                        React.createElement("h2", null, s.settingTab),
                        s.settingTab === 'General' ? React.createElement(Fragment, null,
                            setting('notifications', 'Desktop notifications', 'Show completion and approval notifications.'),
                            setting('restore', 'Restore workspace', 'Reopen sessions when launching the application.'),
                            setting('autoSave', 'Auto-save edits', 'Save file changes automatically in the editor.'),
                            setting('telemetry', 'Usage analytics', 'Share optional diagnostic information.')) : s.settingTab === 'Appearance' ? React.createElement(Fragment, null,
                            React.createElement("div", { className: "setting-row" },
                                React.createElement("div", null,
                                    React.createElement("strong", null, "Color theme"),
                                    React.createElement("p", null, "Choose the appearance of your workspace.")),
                                React.createElement("div", { className: "segmented" },
                                    React.createElement("button", { className: s.theme === 'light' ? 'active' : '', onClick: () => this.setState({ theme: 'light' }) },
                                        React.createElement(Icon, { name: "sun", size: 15 }),
                                        " Light"),
                                    React.createElement("button", { className: s.theme === 'dark' ? 'active' : '', onClick: () => this.setState({ theme: 'dark' }) },
                                        React.createElement(Icon, { name: "moon", size: 15 }),
                                        " Dark"))),
                            React.createElement("div", { className: "setting-row" },
                                React.createElement("div", null,
                                    React.createElement("strong", null, "Layout density"),
                                    React.createElement("p", null, "Default uses floating surfaces; Compact joins the panels.")),
                                React.createElement("div", { className: "segmented" },
                                    React.createElement("button", { className: s.density === 'default' ? 'active' : '', onClick: () => this.setState({ density: 'default' }) }, "Default"),
                                    React.createElement("button", { className: s.density === 'compact' ? 'active' : '', onClick: () => this.setState({ density: 'compact' }) }, "Compact"))),
                            React.createElement("div", { className: "setting-row" },
                                React.createElement("div", null,
                                    React.createElement("strong", null, "Editor tab style"),
                                    React.createElement("p", null, "Connect the selected tab to its content or use pills.")),
                                React.createElement("div", { className: "segmented" },
                                    React.createElement("button", { className: s.tabStyle === 'connected' ? 'active' : '', onClick: () => this.setState({ tabStyle: 'connected' }) }, "Connected"),
                                    React.createElement("button", { className: s.tabStyle === 'pill' ? 'active' : '', onClick: () => this.setState({ tabStyle: 'pill' }) }, "Pill"))),
                            React.createElement("div", { className: "setting-row" },
                                React.createElement("div", null,
                                    React.createElement("strong", null, "Window material"),
                                    React.createElement("p", null, "Translucent layers with a blurred, simulated window backdrop.")),
                                React.createElement("div", { className: "segmented" },
                                    React.createElement("button", { className: s.material === 'glass' ? 'active' : '', onClick: () => this.setState({ material: 'glass' }) }, "Glass"),
                                    React.createElement("button", { className: s.material === 'solid' ? 'active' : '', onClick: () => this.setState({ material: 'solid' }) }, "Solid"))),
                            React.createElement("div", { className: "setting-row" },
                                React.createElement("div", null,
                                    React.createElement("strong", null, "Surface opacity"),
                                    React.createElement("p", null, "Lower values reveal more of the backdrop.")),
                                React.createElement("div", { className: "opacity-control" },
                                    React.createElement("input", { type: "range", "aria-label": "Surface opacity", min: "45", max: "95", step: "1", value: s.glassOpacity, disabled: s.material === 'solid', onChange: e => this.setState({ glassOpacity: +e.target.value }) }),
                                    React.createElement("output", null,
                                        s.glassOpacity,
                                        "%"))),
                            React.createElement("div", { className: "setting-row" },
                                React.createElement("div", null,
                                    React.createElement("strong", null, "Explorer on the right"),
                                    React.createElement("p", null, "Show the file tree in the Editor view.")),
                                React.createElement(Switch, { on: s.explorerVisible, label: "Show right Explorer", click: () => this.setState({ explorerVisible: !s.explorerVisible }) })),
                            React.createElement("div", { className: "setting-row" },
                                React.createElement("div", null,
                                    React.createElement("strong", null, "Changes on the right"),
                                    React.createElement("p", null, "Show the changed-file list in the Review view.")),
                                React.createElement(Switch, { on: s.changesVisible, label: "Show right Changes", click: () => this.setState({ changesVisible: !s.changesVisible }) })),
                            React.createElement("div", { className: "setting-row" },
                                React.createElement("div", null,
                                    React.createElement("strong", null, "Show sidebar"),
                                    React.createElement("p", null, "Keep project navigation visible.")),
                                React.createElement(Switch, { on: s.sidebar, label: "Show sidebar", click: () => this.setState({ sidebar: !s.sidebar }) }))) : s.settingTab === 'Models & agents' ? React.createElement(Fragment, null,
                            React.createElement("div", { className: "setting-row" },
                                React.createElement("div", null,
                                    React.createElement("strong", null, "Default model"),
                                    React.createElement("p", null, "Model selection is simulated.")),
                                React.createElement("select", { value: s.model, onChange: e => this.setState({ model: e.target.value }) }, ['Claude Sonnet', 'GPT High', 'Gemini Pro', 'DeepSeek', 'Auto routing'].map(x => React.createElement("option", { key: x }, x)))),
                            React.createElement("div", { className: "setting-row" },
                                React.createElement("div", null,
                                    React.createElement("strong", null, "Default execution mode"),
                                    React.createElement("p", null, "Set agent behavior for new sessions.")),
                                React.createElement("select", { value: s.mode, onChange: e => this.setState({ mode: e.target.value }) }, ['Multi-agent', 'Build', 'Plan', 'Ask', 'Computer use'].map(x => React.createElement("option", { key: x }, x)))),
                            React.createElement("div", { className: "setting-row" },
                                React.createElement("div", null,
                                    React.createElement("strong", null, "Max concurrent agents"),
                                    React.createElement("p", null, "Proposed concurrency limit.")),
                                React.createElement("input", { type: "number", min: "1", max: "16", value: s.agentCount, onChange: e => this.setState({ agentCount: Math.max(1, Math.min(16, +e.target.value)) }) }))) : s.settingTab === 'Permissions' ? React.createElement(Fragment, null,
                            React.createElement("div", { className: "setting-row" },
                                React.createElement("div", null,
                                    React.createElement("strong", null, "Default approval policy"),
                                    React.createElement("p", null, "Control when the agent requests confirmation.")),
                                React.createElement("select", { value: s.approval, onChange: e => this.setState({ approval: e.target.value }) }, ['Ask for approval', 'Read only', 'Auto approve'].map(x => React.createElement("option", { key: x }, x)))),
                            setting('confirm', 'Confirm sensitive actions', 'Request confirmation before shell commands, external actions and writes.')) : s.settingTab === 'Keyboard shortcuts' ? this.shortcutList() : React.createElement(Fragment, null,
                            React.createElement("div", { className: "about-brand" },
                                React.createElement(Logo, { size: 44 }),
                                React.createElement("div", null,
                                    React.createElement("h2", null, "Aster"),
                                    React.createElement("p", null, "Agent workspace \u00B7 v0.3 Translucent UI prototype"))),
                            React.createElement("p", null, "This concept is an offline React prototype. No real agents, shell processes, system access or authentication are included."),
                            React.createElement(Btn, { label: "Reset preview preferences", icon: "refresh", onClick: () => { try {
                                    localStorage.removeItem('aster-preview');
                                }
                                catch (e) { } location.reload(); } }))))))); }
    shortcutList() { return React.createElement("div", { className: "shortcut-list" }, [['Command palette', 'Ctrl / Cmd K'], ['Quick open file', 'Ctrl / Cmd P'], ['New session', 'Ctrl / Cmd N'], ['Toggle sidebar', 'Ctrl / Cmd B'], ['Show Explorer', 'Ctrl / Cmd Shift E'], ['Toggle terminal', 'Ctrl / Cmd ` · Ctrl / Cmd Alt 6'], ['Switch workbench view', 'Ctrl / Cmd Alt 1–5'], ['Send message', 'Enter'], ['New line', 'Shift Enter'], ['Close overlay', 'Escape']].map(([l, k]) => React.createElement("div", { key: l },
        React.createElement("span", null, l),
        React.createElement("kbd", null, k)))); }
    renderModal() {
        const s = this.state, m = s.modal;
        if (!m)
            return null;
        const project = this.project(), query = s.query.toLowerCase();
        const close = () => this.setState({ modal: null });
        let title = '', sub = '', body = null, actions = null, wide = false;
        const commands = [['plus', 'New session', 'Ctrl N', this.newSession], ['folder', 'Open project', '', () => this.openModal('project')], ['file', 'Open file', 'Ctrl P', () => this.openModal('file')], ['bot', 'Agent manager', '', () => this.navigate('orchestrator')], ['list-check', 'Task queue', '', () => this.navigate('tasks')], ['globe', 'Open browser', '', () => this.openView('browser')], ['code', 'Open editor', '', () => this.openView('editor')], ['git-diff', 'Review changes', '', () => this.openView('review')], ['bot', 'Open session agents', '', () => this.openView('agents')], ['file-text', 'Open artifacts', '', () => this.openView('plan')], ['terminal', 'Toggle terminal', 'Ctrl `', this.toggleTerminal], ['sidebar', 'Toggle sidebar', 'Ctrl B', this.toggleSidebar], ['panel-right', 'Toggle workbench', '', this.toggleWorkbench], ['maximize', 'Maximize / restore workbench', '', this.toggleWorkbenchMax], ['sidebar', 'Show session panel', '', this.showPrimary], ['x', 'Close session panel', '', this.closePrimary], ['folder', 'Show Explorer', 'Ctrl Shift E', () => this.showExplorer('files')], ['panel-right', 'Toggle Explorer', '', this.toggleExplorer], ['layers', 'Toggle glass / solid surfaces', '', () => this.setState({ material: s.material === 'glass' ? 'solid' : 'glass' })], ['settings', 'Preferences', '', this.togglePreferences]];
        const searchBox = (placeholder) => React.createElement("div", { className: "modal-search" },
            React.createElement(Icon, { name: "search", size: 18 }),
            React.createElement("input", { autoFocus: true, placeholder: placeholder, value: s.query, onChange: e => this.setState({ query: e.target.value }) }),
            React.createElement("kbd", null, "Esc"));
        const submit = (fn, label) => React.createElement(Fragment, null,
            React.createElement(Btn, { label: "Cancel", onClick: close }),
            React.createElement(Btn, { kind: "primary", label: label, disabled: !s.newTitle.trim(), onClick: fn }));
        const field = (placeholder) => React.createElement("label", { className: "form-label" },
            "Name",
            React.createElement("input", { autoFocus: true, value: s.newTitle, placeholder: placeholder, onChange: e => this.setState({ newTitle: e.target.value }) }));
        if (m === 'command') {
            title = 'Command palette';
            body = React.createElement(Fragment, null,
                searchBox('Type a command…'),
                React.createElement("div", { className: "modal-list" }, commands.filter(x => x[1].toLowerCase().includes(query)).map(([ic, l, k, fn]) => React.createElement("button", { key: l, onClick: () => { close(); fn(); } },
                    React.createElement(Icon, { name: ic }),
                    React.createElement("span", null, l),
                    k && React.createElement("kbd", null, k)))));
        }
        else if (m === 'file' || m === 'context' || m === 'changedFile') {
            title = m === 'file' ? 'Quick open' : m === 'changedFile' ? 'Search changed files' : 'Attach context';
            sub = project.name + ' · Project files';
            body = React.createElement(Fragment, null,
                searchBox('Search files by name or path…'),
                React.createElement("div", { className: "modal-list" }, this.currentFiles().filter(f => (m !== 'changedFile' || f.change) && f.path.toLowerCase().includes(query)).map(f => React.createElement("button", { key: f.name, onClick: () => m === 'file' ? this.openFile(f.name) : m === 'changedFile' ? this.openReviewFile(f.name) : this.setState({ context: [...s.context, f.name], modal: null }) },
                    React.createElement(FileIcon, { file: f }),
                    React.createElement("span", null,
                        f.name,
                        React.createElement("small", null, f.path)),
                    React.createElement(Icon, { name: "arrow-right", size: 14 })))));
        }
        else if (m === 'sessionSearch') {
            title = 'Search sessions';
            body = React.createElement(Fragment, null,
                searchBox('Find a session…'),
                React.createElement("div", { className: "modal-list" }, s.sessions.filter(x => x.title.toLowerCase().includes(query)).map(x => React.createElement("button", { key: x.id, onClick: () => { close(); this.selectSession(x.id); } },
                    React.createElement(Dot, { status: x.status }),
                    React.createElement("span", null,
                        x.title,
                        React.createElement("small", null, s.projects.find(p => p.id === x.project)?.name)),
                    React.createElement(Status, { status: x.status })))));
        }
        else if (m === 'project') {
            title = 'Open project';
            sub = 'Choose an existing mock project or add a workspace.';
            body = React.createElement(Fragment, null,
                React.createElement("div", { className: "modal-list project-modal-list" }, s.projects.map(p => React.createElement("button", { key: p.id, onClick: () => { close(); this.selectProject(p.id); } },
                    React.createElement("span", { className: "project-icon", style: { background: p.color } }, p.letter),
                    React.createElement("span", null,
                        p.name,
                        React.createElement("small", null,
                            p.path,
                            " \u00B7 ",
                            p.type)),
                    React.createElement(Icon, { name: "chevron-right", size: 15 })))),
                React.createElement("div", { className: "form-divider" }),
                field('Project name'));
            actions = submit(() => { let name = s.newTitle.trim(), id = 'p' + Date.now(); this.setState({ projects: [...s.projects, { id, name, letter: name[0].toUpperCase(), color: '#6283ac', branch: 'main', path: '~/dev/' + name, type: 'Local project' }], project: id, session: null, view: 'home', nav: 'sessions', modal: null, file: null, fileTabs: [], expanded: { ...s.expanded, [id]: true } }); this.toast('Mock project added'); }, 'Add project');
        }
        else if (m === 'rename') {
            title = 'Rename session';
            body = field('Session name');
            actions = submit(() => this.setState({ sessions: s.sessions.map(x => x.id === s.renameSession ? { ...x, title: s.newTitle.trim() } : x), modal: null }), 'Rename');
        }
        else if (m === 'agent') {
            title = 'New agent';
            sub = 'Create a custom agent profile for the current session.';
            body = React.createElement(Fragment, null,
                field('e.g. Security reviewer'),
                React.createElement("label", { className: "form-label" },
                    "Model",
                    React.createElement("select", { value: s.model, onChange: e => this.setState({ model: e.target.value }) }, ['Claude Sonnet', 'GPT High', 'Gemini Pro', 'DeepSeek', 'Auto routing'].map(x => React.createElement("option", { key: x }, x)))),
                React.createElement("div", { className: "info-strip compact-info" },
                    React.createElement(Icon, { name: "info" }),
                    React.createElement("p", null, "New agents are local mock records, not running model instances.")));
            actions = submit(this.addAgent, 'Create agent');
        }
        else if (m === 'task') {
            title = 'New task';
            sub = 'Add a task to your simulated queue.';
            body = field('Describe the task');
            actions = submit(() => { this.setState({ tasks: [{ id: 't' + Date.now(), title: s.newTitle.trim(), agent: 'Unassigned', status: 'queued', session: s.session, detail: 'Waiting for assignment' }, ...s.tasks], modal: null, taskFilter: 'all' }); this.toast('Task queued'); }, 'Create task');
        }
        else if (m === 'automation') {
            title = 'New automation';
            sub = 'Define a recurring workflow (simulation only).';
            body = React.createElement(Fragment, null,
                field('Workflow name'),
                React.createElement("label", { className: "form-label" },
                    "Schedule",
                    React.createElement("input", { value: s.newSchedule, onChange: e => this.setState({ newSchedule: e.target.value }) })),
                React.createElement("label", { className: "form-label" },
                    "Project",
                    React.createElement("select", { value: s.newProject, onChange: e => this.setState({ newProject: e.target.value }) }, s.projects.map(p => React.createElement("option", { value: p.id, key: p.id }, p.name)))));
            actions = submit(() => this.setState({ automations: [...s.automations, { id: 'auto' + Date.now(), title: s.newTitle.trim(), schedule: s.newSchedule, project: s.projects.find(p => p.id === s.newProject)?.name || 'Workspace', icon: 'clock', enabled: true, description: 'Custom scheduled workflow' }], modal: null }), 'Create automation');
        }
        else if (m === 'plugin') {
            title = 'Add connector';
            sub = 'Design a local placeholder connector.';
            body = field('Connector name');
            actions = submit(() => { if (s.plugins.some(p => p.name.toLowerCase() === s.newTitle.trim().toLowerCase())) {
                this.toast('A connector with that name already exists');
                return;
            } this.setState({ plugins: [...s.plugins, { name: s.newTitle.trim(), description: 'Custom connector · configuration placeholder', icon: 'puzzle', enabled: false, category: 'Custom' }], modal: null }); }, 'Add connector');
        }
        else if (m === 'agentDetail') {
            let a = s.agents.find(x => x.id === s.activeAgent);
            if (!a)
                return null;
            title = a.name + ' · Activity';
            sub = a.role + ' · ' + a.model;
            body = React.createElement(Fragment, null,
                this.renderAgentCard(a),
                React.createElement("div", { className: "activity-timeline" }, [['circle-check', 'Context initialized', '10:24:11'], ['file-text', 'Task assigned: ' + a.task, '10:24:16'], ['activity', a.status === 'done' ? 'Agent run completed' : 'Agent state: ' + a.status, '10:26:02']].map(([ic, t, time]) => React.createElement("div", { key: t },
                    React.createElement(Icon, { name: ic, size: 16 }),
                    React.createElement("span", null, t),
                    React.createElement("small", null, time)))));
            actions = React.createElement(Btn, { label: "Close", onClick: close });
        }
        else if (m === 'taskDetail') {
            let t = s.tasks.find(x => x.id === s.selectedTask);
            if (!t)
                return null;
            title = t.title;
            sub = 'Task details';
            body = React.createElement("div", { className: "task-detail" },
                React.createElement(Status, { status: t.status }),
                React.createElement("p", null, t.detail),
                React.createElement("div", { className: "detail-row" },
                    React.createElement("span", null, "Assigned agent"),
                    React.createElement("strong", null, t.agent)),
                React.createElement("div", { className: "detail-row" },
                    React.createElement("span", null, "Session"),
                    React.createElement("strong", null, s.sessions.find(x => x.id === t.session)?.title || 'Unassigned')),
                React.createElement("p", { className: "muted" }, "Task events and statuses are simulated."));
            actions = React.createElement(Fragment, null,
                React.createElement(Btn, { label: "Close", onClick: close }),
                t.session && React.createElement(Btn, { label: "Open session", icon: "external", onClick: () => { close(); this.selectSession(t.session); } }),
                t.status !== 'done' && React.createElement(Btn, { kind: "primary", label: t.status === 'running' ? 'Pause' : 'Mark complete', onClick: () => { this.updateTask(t.id, t.status === 'running' ? 'paused' : 'done'); close(); } }));
        }
        else if (m === 'notifications') {
            title = 'Notifications';
            sub = 'Workspace events';
            body = React.createElement("div", { className: "notification-list" }, [['shield', 'Approval requested', 'Builder proposed 3 file changes', 's1'], ['circle-check', 'Architecture plan ready', 'Architect completed the checkout plan', 's1'], ['activity', 'Dashboard agent running', 'EStudy · Student learning dashboard', 's4']].map(([ic, t, d, id]) => React.createElement("button", { key: t, onClick: () => { close(); this.selectSession(id); } },
                React.createElement("span", { className: "agent-symbol blue" },
                    React.createElement(Icon, { name: ic })),
                React.createElement("span", null,
                    React.createElement("strong", null, t),
                    React.createElement("small", null, d)),
                React.createElement(Icon, { name: "chevron-right" }))));
        }
        else if (m === 'shortcuts') {
            title = 'Keyboard shortcuts';
            body = this.shortcutList();
        }
        else {
            title = 'About Aster';
            body = React.createElement(Fragment, null,
                React.createElement("div", { className: "about-brand" },
                    React.createElement(Logo, { size: 44 }),
                    React.createElement("div", null,
                        React.createElement("h2", null, "Aster"),
                        React.createElement("p", null, "Personal agent workspace \u00B7 v0.3.3"))),
                React.createElement("p", null, "A design prototype for an agent-first desktop IDE and multi-agent orchestrator. Every tool, process and project is simulated, with no access to real machine resources."));
        }
        return React.createElement("div", { className: "modal-overlay", onMouseDown: e => { if (e.target === e.currentTarget)
                close(); } },
            React.createElement("section", { className: 'modal ' + (wide ? 'wide-modal' : ''), role: "dialog", "aria-modal": "true", "aria-label": title },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("div", null,
                        React.createElement("h2", null, title),
                        sub && React.createElement("p", null, sub)),
                    React.createElement(Btn, { icon: "x", title: "Close dialog", onClick: close })),
                React.createElement("div", { className: "modal-body" }, body),
                actions && React.createElement("div", { className: "modal-actions" }, actions)));
    }
    renderStatusbar() { const s = this.state, p = this.project(); return React.createElement("footer", { className: "statusbar" },
        React.createElement("button", { onClick: () => this.openModal('project') },
            React.createElement(Icon, { name: "monitor", size: 13 }),
            React.createElement("span", null, "Local")),
        React.createElement("span", { className: "status-divider" }),
        React.createElement("button", { onClick: () => this.openView('review') },
            React.createElement(Icon, { name: "git-branch", size: 13 }),
            p.branch),
        React.createElement("button", { title: "Show problems", onClick: () => { this.setState({ terminal: true, termTab: 'problems', workbench: true }); } },
            React.createElement(Icon, { name: "circle", size: 12 }),
            " 0 ",
            React.createElement(Icon, { name: "alert", size: 12 }),
            " 0"),
        React.createElement("div", { className: "spacer" }),
        !s.workbench && React.createElement("button", { title: "Open terminal (Ctrl / Cmd Alt 6)", "aria-label": "Open terminal", onClick: this.openTerminal },
            React.createElement(Icon, { name: "terminal", size: 14 })),
        React.createElement("button", { onClick: () => this.navigate('orchestrator') },
            React.createElement(Dot, { status: "running" }),
            s.agents.filter(a => a.status === 'running').length,
            " agents running"),
        React.createElement("button", { onClick: () => this.navigate('tasks') },
            React.createElement(Icon, { name: "list-check", size: 13 }),
            s.tasks.filter(t => t.status === 'running').length,
            " tasks"),
        React.createElement("span", { className: "status-divider" }),
        React.createElement("button", { onClick: () => this.openModal('about') },
            React.createElement(Icon, { name: "shield", size: 12 }),
            " Simulation"),
        React.createElement("button", { onClick: () => this.openModal('notifications'), title: "Notifications" },
            React.createElement(Icon, { name: "bell", size: 13 }))); }
    render() { const s = this.state; return React.createElement("div", { className: 'app theme-' + s.theme + ' density-' + s.density + ' tabs-' + s.tabStyle + ' material-' + s.material, style: { '--glass-opacity': s.glassOpacity + '%' } },
        React.createElement("a", { className: "skip-link", href: "#main-area" }, "Skip to workspace"),
        this.renderTitle(),
        React.createElement("div", { className: "app-body" },
            React.createElement("div", { className: "navigation-shell " + (s.sidebar ? "expanded" : "collapsed"), style: { "--sidebar-width": s.sideWidth + "px" }, onTransitionEnd: e => { if (e.target === e.currentTarget)
                    this.revealSelectedTabs(); } },
                React.createElement("div", { className: "navigation-expanded", "aria-hidden": !s.sidebar, inert: s.sidebar ? undefined : "" }, this.renderSidebar()),
                React.createElement("div", { className: "navigation-collapsed", "aria-hidden": s.sidebar, inert: s.sidebar ? "" : undefined }, this.renderRail())),
            React.createElement("main", { id: "main-area", className: 'main-area view-' + s.view, ref: el => this.main = el },
                React.createElement("div", { className: 'primary-pane ' + (s.workbench && s.layout === 'workbench' ? 'primary-hidden' : s.workbench ? 'primary-split' : 'primary-full'), style: { '--primary-width': s.chatWidth + '%' }, "aria-hidden": s.workbench && s.layout === 'workbench', inert: s.workbench && s.layout === 'workbench' ? '' : undefined, onTransitionEnd: e => { if (e.target === e.currentTarget)
                        this.revealSelectedTabs(); } },
                    React.createElement("div", { className: "primary-content", key: s.view }, s.view === 'workspace' ? this.renderChat() : s.view === 'home' ? this.renderHome() : s.view === 'orchestrator' ? this.renderOverview() : s.view === 'tasks' ? this.renderTasks() : s.view === 'automations' ? this.renderAutomations() : s.view === 'plugins' ? this.renderPlugins() : this.renderSettings()),
                    s.workbench && s.layout !== 'workbench' && React.createElement("div", { className: "resize-handle vertical primary-resize", title: "Resize session area", onMouseDown: e => this.startDrag('chat', e) })),
                this.renderWorkbench())),
        this.renderStatusbar(),
        this.renderModal(),
        s.toast && React.createElement("div", { className: "toast", role: "status" },
            React.createElement("span", { className: "toast-icon" },
                React.createElement(Icon, { name: "info", size: 18 })),
            React.createElement("span", null, s.toast),
            React.createElement(Btn, { icon: "x", title: "Dismiss", onClick: () => this.setState({ toast: '' }) }))); }
}
const ShellApp = window.AsterShell.createApp(App, { Icon, Btn });
ReactDOM.render(React.createElement(ShellApp, null), document.getElementById('root'));
