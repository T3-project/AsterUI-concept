/* Aster desktop interaction prototype. No real filesystem, shell, network or model calls. */
const D = window.AsterData;
const {Component} = React;
const Fragment = React.Fragment || function FragmentFallback(props) {
  return props.children || null;
};
const glyphs = {
  'aster': 'M12 2 14.6 9.4 22 12 14.6 14.6 12 22 9.4 14.6 2 12 9.4 9.4Z M12 7v10 M7 12h10',
  'pin':'M16 3 21 8l-4 2-3 6-2-2-7 7m7-7-2-2 6-3 2-4z',
  'plus':'M12 5v14 M5 12h14',
  'minus':'M5 12h14',
  'x':'M6 6l12 12M18 6 6 18',
  'check':'m5 12 4 4L19 6',
  'search':'M21 21l-5-5 M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z',
  'chevron-down':'m6 9 6 6 6-6',
  'chevron-right':'m9 18 6-6-6-6',
  'chevron-left':'m15 18-6-6 6-6',
  'arrow-up':'M12 19V5m-6 6 6-6 6 6',
  'arrow-right':'M4 12h16m-6-6 6 6-6 6',
  'arrow-left':'M20 12H4m6-6-6 6 6 6',
  'refresh':'M20 11a8 8 0 1 0-2 6 M20 4v7h-7',
  'sidebar':'M3 4h18v16H3z M9 4v16',
  'panel-right':'M3 4h18v16H3z M15 4v16',
  'panel-bottom':'M3 4h18v16H3z M3 15h18',
  'maximize':'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  'restore':'M4 10h6V4m10 6h-6V4m0 16v-6h6M4 14h6v6',
  'square':'M5 5h14v14H5z',
  'layout':'M3 4h18v16H3z M3 9h18M10 9v11',
  'home':'m3 10 9-7 9 7v10h-6v-7H9v7H3z',
  'chat':'M20 11a8 8 0 0 1-8 8H5l-2 2v-7a8 8 0 1 1 17-3z',
  'messages':'M4 4h13v11H8l-4 4z M19 8h2v12h-8',
  'folder':'M3 6h7l2 2h9v12H3z',
  'folder-open':'M3 20V5h7l2 2h8v4 M3 20l4-9h15l-4 9z',
  'file':'M5 3h9l5 5v13H5z M14 3v6h5',
  'file-text':'M5 3h9l5 5v13H5z M14 3v6h5M8 13h8M8 17h8',
  'code':'m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18',
  'terminal':'M3 4h18v16H3z M7 8l4 4-4 4m7 0h4',
  'globe':'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M2 12h20 M12 2c5 5 5 15 0 20M12 2c-5 5-5 15 0 20',
  'git-branch':'M6 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M6 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M18 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M6 7v10m12-10c0 7-12 4-12 10',
  'git-pull-request':'M6 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M6 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M18 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M6 7v10m12 0V9a4 4 0 0 0-4-4h-2m3-3-3 3 3 3',
  'git-diff':'M6 4v16M3 7h6M6 4l-3 3m3-3 3 3M18 4v16M15 17h6m-3 3-3-3m3 3 3-3',
  'bot':'M5 9h14v11H5z M12 9V5m-2 0h4M2 12v5m20-5v5M9 13v2m6-2v2',
  'users':'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm10 10v-2a4 4 0 0 0-3-4m0-12a4 4 0 0 1 0 8',
  'layers':'m12 3 10 5-10 5-10-5zm-10 9 10 5 10-5M2 16l10 5 10-5',
  'list-check':'m3 6 2 2 3-4m3 3h10M3 13l2 2 3-4m3 3h10M3 20l2 2 3-4m3 3h10',
  'clock':'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2',
  'calendar':'M3 5h18v16H3z M7 3v4m10-4v4M3 10h18',
  'puzzle':'M3 3h7v3a2 2 0 1 0 4 0V3h7v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3z',
  'settings':'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M10 2h4l1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-3L1 9l2-4 3 1 3-1z',
  'more':'M5 12h.01M12 12h.01M19 12h.01',
  'sliders':'M4 6h16M4 12h16M4 18h16M9 3v6m6 0v6m-7 0v6',
  'shield':'M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6z M8 12l3 3 5-6',
  'lock':'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',
  'monitor':'M3 3h18v13H3z M12 16v5m-5 0h10',
  'zap':'m13 2-10 12h8l-1 8 11-13h-8z',
  'play':'m8 4 12 8-12 8z',
  'pause':'M8 5v14m8-14v14',
  'stop':'M6 6h12v12H6z',
  'circle-check':'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M7 12l3 3 7-7',
  'alert':'M12 3 2 21h20z M12 9v5m0 3h.01',
  'info':'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 10v7m0-10h.01',
  'circle':'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  'activity':'M2 12h5l3-8 4 16 3-8h5',
  'paperclip':'m9 14 7-7a3 3 0 0 1 4 4L9 22a5 5 0 0 1-7-7L13 4a4 4 0 0 1 6 6L8 21',
  'at-sign':'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm4-8v6c0 4 6 4 6-2A10 10 0 1 0 18 20',
  'mic':'M9 4a3 3 0 0 1 6 0v8a3 3 0 0 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1M12 19v3m-4 0h8',
  'copy':'M8 8h13v13H8z M16 8V3H3v13h5',
  'thumbs-up':'M8 10 12 3l3 1-1 6h6l1 2-2 8H8z M3 10h5v10H3z',
  'external':'M13 3h8v8m0-8-11 11M10 3H3v18h18v-7',
  'sun':'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
  'moon':'M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11z',
  'github':'M9 19c-4 1-4-2-6-2m12 5v-4c0-1 0-2-1-3 4-.5 6-2 6-6a5 5 0 0 0-2-4 5 5 0 0 0 0-3s-2 0-4 2a12 12 0 0 0-4 0C8 2 6 2 6 2a5 5 0 0 0 0 3 5 5 0 0 0-2 4c0 4 2 5.5 6 6-1 1-1 2-1 3v4',
  'command':'M8 8h8v8H8z M8 8H5a3 3 0 1 1 3-3zm8 0V5a3 3 0 1 1 3 3zm0 8h3a3 3 0 1 1-3 3zm-8 0v3a3 3 0 1 1-3-3z',
  'filter':'M3 5h18l-7 8v6l-4 2v-8z',
  'bell':'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9zm-8 12a2 2 0 0 0 4 0',
  'book':'M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3z M12 6v16',
  'sparkles':'m12 3 2 6 6 3-6 2-2 7-2-7-6-2 6-3z M20 2v4m-2-2h4M4 17v4m-2-2h4',
  'edit':'m4 16 12-12 4 4L8 20H4z M14 6l4 4',
  'trash':'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  'download':'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',
  'link':'M9 15l6-6m-7 8-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m2 6a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2',
  'user':'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M3 22v-2a9 9 0 0 1 18 0v2',
  'database':'M3 6c0-5 18-5 18 0s-18 5-18 0z M3 6v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
  'wifi':'M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0m-4 4h.01'
};
function Icon({name,size=16,className=''}) {
  return <svg
    className={'icon '+className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={name==='more'?3:1.65}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={glyphs[name]||glyphs.circle}/>
  </svg>
}
function Btn({icon,label,title,onClick,active,disabled,kind='',children,className=''}) {
  return <button
    type="button"
    title={title||label}
    aria-label={label||title||icon}
    disabled={disabled}
    onClick={onClick}
    className={'btn '+kind+' '+(active?'selected ':'')+className}
  >{icon&&<Icon name={icon}/>} {children||label&&<span>{label}</span>}</button>
}
function Dot({status='idle'}) {
  return <span className={'status-dot '+status} title={status}/>
}
function Status({status}) {
  return <span className={'status-label '+status}>
    <Dot status={status}/>
    {{
      running:'Running',
      waiting:'Awaiting approval',
      done:'Completed',
      idle:'Idle',
      paused:'Paused',
      queued:'Queued'
    }[status]||status}
  </span>
}
function FileIcon({file}) {
  return <span className={'file-icon '+file.type}>
    {file.type==='cs'?'C♯':file.type==='json'?'{}':file.type==='tsx'?'⚛':file.type==='rs'?'R':'M↓'}
  </span>
}
function Logo({size=24}) {
  return <span className="brand-mark" style={{width:size,height:size}}>
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path d="M16 2.5 29 26.5h-6.3L16 14 9.3 26.5H3L16 2.5Z" fill="currentColor"/>
      <path d="M16 19.5 19.8 26.5h-7.6L16 19.5Z" fill="currentColor" opacity=".55"/>
    </svg>
  </span>
}
function Switch({on,click,label}) {
  return <button
    role="switch"
    aria-checked={!!on}
    aria-label={label}
    className={'switch '+(on?'on':'')}
    onClick={click}
  >
    <span/>
  </button>
}
function Empty({icon,title,desc,action}) {
  return <div className="empty">
    <span className="empty-icon"><Icon name={icon} size={30}/></span>
    <h3>{title}</h3>
    <p>{desc}</p>
    {action}
  </div>
}
function readPrefs(){
  try{
    return JSON.parse(localStorage.getItem('aster-preview')||'{}')
  }catch(e){
    return {}
  }
}
const initial=readPrefs();
const scrollableTabSelector='.session-tabs,.file-tabs,.terminal-tabs,.settings-nav';
const viewDefs=[
  ['editor','code','Editor'],
  ['review','git-diff','Review'],
  ['browser','globe','Browser'],
  ['agents','bot','Agents'],
  ['plan','file-text','Artifacts']
];
class App extends Component {
  constructor(props){
    super(props);
    this.state={
      theme:initial.theme||'light',
      sidebar:initial.sidebar!==false,
      density:initial.density||'default',
      tabStyle:initial.tabStyle||'connected',
      material:initial.material==='solid'?'solid':'glass',
      glassOpacity:Number.isFinite(initial.glassOpacity)?Math.max(45,Math.min(95,initial.glassOpacity)):72,
      explorerVisible:initial.explorerVisible!==false,
      changesVisible:initial.changesVisible!==false,
      explorerWidth:Number.isFinite(initial.explorerWidth)?Math.max(180,Math.min(340,initial.explorerWidth)):220,
      workbench:false,
      terminal:false,
      sideWidth:250,
      chatWidth:46,
      termHeight:230,
      termMaximized:false,
      view:'home',
      nav:'sessions',
      project:'nex',
      session:null,
      sessionTabs:['s1','s2','s4'],
      pinnedSessions:[],
      sessionViews:{},
      lastSessionByProject:{},
      sessions:D.sessions.map(x=>({...x})),
      projects:D.projects.map(x=>({...x})),
      agents:D.agents.map(x=>({...x})),
      tasks:D.tasks.map(x=>({...x})),
      automations:D.automations.map(x=>({...x})),
      plugins:D.plugins.map(x=>({...x})),
      tab:'review',
      reviewFile:'CheckoutService.cs',
      file:'CheckoutService.cs',
      files:D.files.map(x=>({...x})),
      fileTabs:['CheckoutService.cs','CheckoutValidator.cs'],
      editMode:false,
      expanded:{src:true,app:true,checkout:true,api:true,tests:true,nex:true,estudy:true,pleiades:false},
      prompt:'',
      messages:{},
      context:[],
      modal:null,
      query:'',
      menu:null,
      toast:'',
      model:initial.model||'Claude Sonnet',
      mode:initial.mode||'Multi-agent',
      approval:initial.approval||'Ask for approval',
      agentCount:3,
      termTab:'terminal',
      termInput:'',
      termLogs:[
        {kind:'command',text:'dotnet test --no-build --verbosity minimal'},
        {kind:'muted',text:'Test run for NexGear.Tests.dll (.NET 10.0)'},
        {kind:'normal',text:'Starting test execution, please wait...'},
        {kind:'success',text:'Passed  CheckoutServiceTests.RejectsEmptyCart'},
        {kind:'success',text:'Passed  CheckoutServiceTests.CreatesValidOrder'},
        {kind:'success',text:'Passed  CheckoutValidatorTests.RejectsInvalidQuantity'},
        {kind:'muted',text:'24 / 32 tests passed · 0 failed · Running...'}
      ],
      termRunning:true,
      browserUrl:'http://localhost:5173/checkout',
      address:'http://localhost:5173/checkout',
      browserPage:'checkout',
      browserLoading:false,
      cartQty:1,
      browserDevice:'desktop',
      artifact:'plan',
      taskFilter:'all',
      sessionFilter:'all',
      settingTab:'General',
      settings:{notifications:true,confirm:true,restore:true,telemetry:false,autoSave:true},
      approved:false,
      revFilter:'all',
      layout:'split',
      diffMode:'unified',
      reviewed:[],
      activeAgent:'a2',
      newTitle:'',
      newSchedule:'Weekdays · 09:00',
      newProject:'nex',
      renameSession:null,
      selectedTask:null,
      termSessions:['dotnet test','shell'],
      activeTerm:'dotnet test',
      browserHistory:['http://localhost:5173/checkout'],
      historyIndex:0,
      openFileQuery:'',
      sessionSearch:'',
      chatSearch:false,
      sessionMenu:null,
      sideSearch:'',
      browserNotice:'',
      taskSort:'status'
    };
    this.toastTimer=null;
    this.replyTimers=[];
    this.drag=null;
  }
  componentDidMount(){
    document.addEventListener('keydown',this.keys,true);
    document.addEventListener('click',this.outside);
    document.addEventListener('wheel',this.scrollTabs,{passive:false});
    document.title='Aster · Agent workspace';
    window.addEventListener('resize',this.revealSelectedTabs);
    this.revealSelectedTabs()
  }
  componentWillUnmount(){
    window.removeEventListener('resize',this.revealSelectedTabs);
    document.removeEventListener('keydown',this.keys,true);
    document.removeEventListener('click',this.outside);
    document.removeEventListener('wheel',this.scrollTabs);
    clearTimeout(this.toastTimer);
    this.replyTimers.forEach(clearTimeout)
  }
  componentDidUpdate(prev,old){
    if(old.theme!==this.state.theme||old.model!==this.state.model||old.approval!==this.state.approval||old.mode!==this.state.mode||old.sidebar!==this.state.sidebar||old.density!==this.state.density||old.tabStyle!==this.state.tabStyle||old.material!==this.state.material||old.glassOpacity!==this.state.glassOpacity||old.explorerVisible!==this.state.explorerVisible||old.changesVisible!==this.state.changesVisible||old.explorerWidth!==this.state.explorerWidth){
      try{
        localStorage.setItem('aster-preview',JSON.stringify({
          theme:this.state.theme,
          model:this.state.model,
          approval:this.state.approval,
          mode:this.state.mode,
          sidebar:this.state.sidebar,
          density:this.state.density,
          tabStyle:this.state.tabStyle,
          material:this.state.material,
          glassOpacity:this.state.glassOpacity,
          explorerVisible:this.state.explorerVisible,
          changesVisible:this.state.changesVisible,
          explorerWidth:this.state.explorerWidth
        }))
      }catch(e){}
    }
    if(old.messages!==this.state.messages&&this.chatEnd&&this.state.layout!=='workbench')this.chatEnd.scrollIntoView({block:'nearest',behavior:'smooth'});
    if(old.session!==this.state.session||old.sessionTabs!==this.state.sessionTabs||old.pinnedSessions!==this.state.pinnedSessions||old.project!==this.state.project||old.view!==this.state.view||old.workbench!==this.state.workbench||old.tab!==this.state.tab||old.file!==this.state.file||old.tabStyle!==this.state.tabStyle||old.layout!==this.state.layout||old.density!==this.state.density||old.explorerWidth!==this.state.explorerWidth||old.explorerVisible!==this.state.explorerVisible||old.changesVisible!==this.state.changesVisible||old.sideWidth!==this.state.sideWidth||old.chatWidth!==this.state.chatWidth||old.sidebar!==this.state.sidebar||old.fileTabs!==this.state.fileTabs||old.termTab!==this.state.termTab||old.termMaximized!==this.state.termMaximized||old.terminal!==this.state.terminal||old.settingTab!==this.state.settingTab)this.revealSelectedTabs();
  }
  keys=(e)=>{
    if((e.ctrlKey||e.metaKey)&&((!e.altKey&&(e.code==='Backquote'||e.key==='`'||e.key==='~'))||(e.altKey&&!e.shiftKey&&(e.code==='Digit6'||e.key==='6')))){
      e.preventDefault();
      e.stopPropagation();
      if(!e.repeat)this.toggleTerminal();
      return
    }
    if((e.ctrlKey||e.metaKey)&&e.altKey&&!e.shiftKey&&/^[1-5]$/.test(e.key)){
      e.preventDefault();
      this.openView(viewDefs[Number(e.key)-1][0]);
      return
    }
    if(e.target instanceof Element&&e.target.matches(scrollableTabSelector)&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)&&e.target.scrollWidth>e.target.clientWidth){
      e.preventDefault();
      const strip=e.target;
      strip.scrollLeft=e.key==='Home'?0:e.key==='End'?strip.scrollWidth:strip.scrollLeft+(e.key==='ArrowRight'?1:-1)*Math.max(60,strip.clientWidth*.65);
      return
    }
    if((e.ctrlKey||e.metaKey)&&['k','p'].includes(e.key.toLowerCase())){
      e.preventDefault();
      this.openModal(e.key.toLowerCase()==='p'?'file':'command')
    }
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='n'){
      e.preventDefault();
      this.newSession()
    }
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='b'){
      e.preventDefault();
      this.toggleSidebar()
    }
    if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='e'){
      e.preventDefault();
      this.showExplorer('files')
    }
    if(e.key==='Escape')this.setState({modal:null,menu:null,sessionMenu:null})
  };
  outside=(e)=>{
    if(this.state.menu&&!e.target.closest('.menu-wrap'))this.setState({menu:null});
    if(this.state.sessionMenu&&!e.target.closest('.session-menu-wrap'))this.setState({sessionMenu:null})
  };
  toast=(msg)=>{
    clearTimeout(this.toastTimer);
    this.setState({toast:msg});
    this.toastTimer=setTimeout(()=>this.setState({toast:''}),3300)
  };
  openModal=(modal,extra={})=>this.setState({modal,query:'',menu:null,newTitle:'',...extra});
  project=()=>this.state.projects.find(p=>p.id===this.state.project)||this.state.projects[0];
  session=()=>this.state.sessions.find(s=>s.id===this.state.session);
  currentFiles=()=>this.state.files.filter(f=>this.state.project==='nex'?!['StudentDashboard.tsx','lib.rs'].includes(f.name):this.state.project==='estudy'?['StudentDashboard.tsx','README.md'].includes(f.name):this.state.project==='pleiades'?['lib.rs','README.md'].includes(f.name):false);
  captureSessionView=(s)=>({
    file:s.file,
    fileTabs:s.fileTabs,
    reviewFile:s.reviewFile,
    prompt:s.prompt,
    context:s.context,
    chatSearch:s.chatSearch,
    sessionSearch:s.sessionSearch,
    editMode:s.editMode
  });
  defaultSessionView=(project)=>{
    const file=project==='estudy'?'StudentDashboard.tsx':project==='pleiades'?'lib.rs':project==='nex'?'CheckoutService.cs':null;
    return {
      file,
      fileTabs:project==='nex'?['CheckoutService.cs','CheckoutValidator.cs']:file?[file]:[],
      reviewFile:project==='nex'?'CheckoutService.cs':null,
      prompt:'',
      context:[],
      chatSearch:false,
      sessionSearch:'',
      editMode:false
    }
  };
  selectSession=(id)=>this.setState(s=>{
    const next=s.sessions.find(x=>x.id===id);
    if(!next)return null;
    const views=s.session&&s.session!==id?{...s.sessionViews,[s.session]:this.captureSessionView(s)}:s.sessionViews;
    const current=s.session===id?this.captureSessionView(s):views[id]||this.defaultSessionView(next.project);
    return {
      ...current,
      session:id,
      project:next.project,
      view:'workspace',
      nav:'sessions',
      layout:'split',
      sessionViews:views,
      sessionTabs:s.sessionTabs.includes(id)?s.sessionTabs:[...s.sessionTabs,id],
      lastSessionByProject:{...s.lastSessionByProject,[next.project]:id},
      menu:null,
      sessionMenu:null,
      expanded:{...s.expanded,[next.project]:true}
    }
  });
  projectSessionTabs=(s=this.state)=>{
    const available=s.sessionTabs.map(id=>s.sessions.find(x=>x.id===id&&x.project===s.project)).filter(Boolean);
    return [...available.filter(x=>s.pinnedSessions.includes(x.id)),...available.filter(x=>!s.pinnedSessions.includes(x.id))]
  };
  closeSessionTab=(id)=>{
    if(this.state.pinnedSessions.includes(id))return;
    const visible=this.projectSessionTabs(),index=visible.findIndex(x=>x.id===id),fallback=visible[index+1]||visible[index-1];
    this.setState(s=>({sessionTabs:s.sessionTabs.filter(x=>x!==id),menu:null}),()=>{
      if(this.state.session===id){
        if(fallback)this.selectSession(fallback.id);else this.newSession()
      }
    })
  };
  toggleSessionPin=(id)=>this.setState(s=>({
    pinnedSessions:s.pinnedSessions.includes(id)?s.pinnedSessions.filter(x=>x!==id):[...s.pinnedSessions,id],
    sessionTabs:s.sessionTabs.includes(id)?s.sessionTabs:[...s.sessionTabs,id],
    menu:null,
    sessionMenu:null
  }));
  removeSession=(id)=>{
    const wasActive=this.state.session===id,remaining=this.projectSessionTabs().filter(x=>x.id!==id);
    this.setState(s=>({
      sessions:s.sessions.filter(x=>x.id!==id),
      sessionTabs:s.sessionTabs.filter(x=>x!==id),
      pinnedSessions:s.pinnedSessions.filter(x=>x!==id),
      sessionViews:Object.fromEntries(Object.entries(s.sessionViews).filter(([key])=>key!==id)),
      sessionMenu:null,
      ...(wasActive?{session:null}: {})
    }),()=>{
      if(wasActive){
        if(remaining.length)this.selectSession(remaining[0].id);else this.newSession()
      }
      this.toast('Session removed from demo')
    })
  };
  selectProject=(id)=>{
    const s=this.state,candidates=s.sessions.filter(x=>x.project===id),last=candidates.find(x=>x.id===s.lastSessionByProject[id]&&s.sessionTabs.includes(x.id)),first=last||candidates.find(x=>s.sessionTabs.includes(x.id))||candidates[0];
    if(first)this.selectSession(first.id);else this.setState(q=>({
      ...this.defaultSessionView(id),
      project:id,
      session:null,
      view:'home',
      nav:'sessions',
      layout:'split',
      menu:null,
      sessionViews:q.session?{...q.sessionViews,[q.session]:this.captureSessionView(q)}:q.sessionViews,
      expanded:{...q.expanded,[id]:true}
    }))
  };
  newSession=()=>this.setState(s=>({
    view:'home',
    nav:'sessions',
    session:null,
    layout:'split',
    prompt:'',
    context:[],
    chatSearch:false,
    sessionSearch:'',
    menu:null,
    sessionMenu:null,
    sessionViews:s.session?{...s.sessionViews,[s.session]:this.captureSessionView(s)}:s.sessionViews
  }));
  navigate=(view)=>{
    if(view==='sessions'){
      this.setState(s=>({nav:view,view:s.session?'workspace':'home',layout:'split',menu:null}))
    }else if(view==='files'||view==='changes'){
      this.showExplorer(view)
    }else this.setState({view,nav:view,layout:'split',menu:null})
  };
  showExplorer=(tab='files')=>this.setState({
    [tab==='changes'?'changesVisible':'explorerVisible']:true,
    termMaximized:false,
    workbench:true,
    tab:tab==='changes'?'review':'editor',
    menu:null
  });
  toggleExplorer=()=>{
    const s=this.state;
    if(s.workbench&&['editor','review'].includes(s.tab)){
      const key=s.tab==='review'?'changesVisible':'explorerVisible';
      this.setState({[key]:!s[key]})
    }else this.showExplorer('files')
  };
  openView=(tab)=>{
    if(!viewDefs.some(v=>v[0]===tab))return;
    this.setState({tab,termMaximized:false,workbench:true,menu:null})
  };
  openFile=(name)=>this.setState(s=>({
    file:name,
    fileTabs:s.fileTabs.includes(name)?s.fileTabs:[...s.fileTabs,name],
    tab:'editor',
    termMaximized:false,
    workbench:true,
    editMode:false,
    modal:null,
    menu:null
  }));
  closeFile=(name)=>this.setState(s=>{
    const tabs=s.fileTabs.filter(x=>x!==name);
    return {fileTabs:tabs,file:s.file===name?tabs[tabs.length-1]||null:s.file}
  });
  openReviewFile=(name)=>this.setState({reviewFile:name,tab:'review',termMaximized:false,workbench:true,modal:null,menu:null});
  toggleMenu=(menu)=>this.setState(s=>({menu:s.menu===menu?null:menu}));
  send=()=>{
    const text=this.state.prompt.trim();
    if(!text)return;
    let id=this.state.session;
    const newSession=!id;
    if(!id)id='s'+Date.now();
    const ctx=[...this.state.context];
    const record={id:'m'+Date.now(),text,context:ctx,reply:null};
    this.setState(s=>({
      session:id,
      view:'workspace',
      nav:'sessions',
      prompt:'',
      context:[],
      sessionTabs:s.sessionTabs.includes(id)?s.sessionTabs:[...s.sessionTabs,id],
      lastSessionByProject:{...s.lastSessionByProject,[s.project]:id},
      sessions:newSession?[{
        id,
        project:s.project,
        title:text.length>46?text.slice(0,46)+'…':text,
        status:'running',
        time:'Now',
        kind:s.mode
      },...s.sessions]:s.sessions,
      messages:{...s.messages,[id]:[...(s.messages[id]||[]),record]}
    }));
    this.replyTimers.push(setTimeout(()=>this.setState(s=>({
      messages:{
        ...s.messages,
        [id]:(s.messages[id]||[]).map(m=>m.id===record.id?{
          ...m,
          reply:s.mode==='Ask'?'I can help you reason through this. I would inspect the project context, identify the relevant files, and propose the next steps. No files have been modified in this prototype.':'I’ve prepared a plan for this request. I would inspect the relevant project files, delegate implementation and verification, and present changes for review. This is a simulated agent response; no local tools were executed.'
        }:m)
      },
      sessions:s.sessions.map(x=>x.id===id?{...x,status:'waiting'}:x)
    })),900));
  };
  updateTask=(id,status)=>{
    this.setState(s=>({tasks:s.tasks.map(t=>t.id===id?{...t,status}:t)}));
    this.toast(status==='done'?'Task marked complete':status==='running'?'Task resumed (simulation)':'Task paused')
  };
  toggleAgent=(id)=>this.setState(s=>({agents:s.agents.map(a=>a.id===id?{...a,status:a.status==='running'?'paused':'running'}:a)}));
  addAgent=()=>{
    let name=this.state.newTitle.trim();
    if(!name)return;
    this.setState(s=>({
      agents:[...s.agents,{
        id:'a'+Date.now(),
        name,
        role:'Custom agent',
        model:s.model,
        status:'idle',
        task:'Ready for assignment',
        progress:0,
        icon:'bot',
        color:'violet',
        session:s.session
      }],
      modal:null
    }));
    this.toast('Agent added to workspace')
  };
  approve=()=>{
    this.setState(s=>({
      approved:true,
      reviewed:s.files.filter(f=>f.change).map(f=>f.name),
      tasks:s.tasks.map(t=>t.id==='t2'?{...t,status:'done'}:t),
      agents:s.agents.map(a=>a.id==='a2'?{...a,status:'done',progress:100}:a)
    }));
    this.toast('Changes approved in prototype · no files written')
  };
  terminalCommand=(e)=>{
    e.preventDefault();
    let cmd=this.state.termInput.trim();
    if(!cmd)return;
    if(cmd==='clear'){
      this.setState({termLogs:[],termInput:''});
      return;
    }
    const responses={
      'ls':'src/  tests/  docs/  NexGear.sln  README.md',
      'pwd':this.project().path,
      'git status':'On branch '+this.project().branch+'\nChanges not staged for commit:\n  modified: CheckoutService.cs\n  new file: CheckoutValidator.cs',
      'dotnet build':'Build succeeded.\n    0 Warning(s)\n    0 Error(s)',
      'dotnet test':'Passed! Failed: 0, Passed: 32, Skipped: 0, Total: 32',
      'help':'Mock commands: ls, pwd, git status, dotnet build, dotnet test, clear, help'
    };
    this.setState(s=>({
      termInput:'',
      termLogs:[
        ...s.termLogs,
        {kind:'command',text:cmd},
        {
          kind:cmd==='dotnet test'||cmd==='dotnet build'?'success':'normal',
          text:responses[cmd]||'Simulation only — command not executed: '+cmd
        }
      ],
      termRunning:false
    }),()=>{
      if(this.terminalEnd)this.terminalEnd.scrollIntoView({block:'nearest'})
    });
  };
  navigateBrowser=(url,push=true)=>{
    let addr=url.trim();
    if(!addr)return;
    if(!/^https?:\/\//i.test(addr))addr='https://'+addr;
    let page=addr.includes('localhost')?(addr.includes('/checkout')?'checkout':'home'):'external';
    this.setState(s=>({
      address:addr,
      browserUrl:addr,
      browserPage:page,
      browserLoading:true,
      browserNotice:'',
      ...(push?{browserHistory:[...s.browserHistory.slice(0,s.historyIndex+1),addr],historyIndex:s.historyIndex+1}:{})
    }));
    this.replyTimers.push(setTimeout(()=>this.setState({browserLoading:false}),300))
  };
  browserBack=(dir)=>{
    let i=this.state.historyIndex+dir;
    if(i>=0&&i<this.state.browserHistory.length){
      this.setState({historyIndex:i});
      this.navigateBrowser(this.state.browserHistory[i],false)
    }
  };
  toggleSidebar=()=>this.setState(s=>({sidebar:!s.sidebar,menu:null,sessionMenu:null}));
  toggleWorkbench=()=>this.setState(s=>({workbench:!s.workbench,layout:'split',menu:null}));
  toggleWorkbenchMax=()=>this.setState(s=>({workbench:true,layout:s.workbench&&s.layout==='workbench'?'split':'workbench',menu:null}));
  closePrimary=()=>this.setState({workbench:true,layout:'workbench',menu:null});
  showPrimary=()=>this.setState({layout:'split',menu:null});
  togglePreferences=()=>this.setState(s=>s.view==='settings'?{
    view:this.beforePreferences|| (s.session?'workspace':'home'),
    nav:this.beforePreferencesNav||'sessions',
    menu:null
  }:(this.beforePreferences=s.view,this.beforePreferencesNav=s.nav,{view:'settings',nav:'settings',layout:'split',menu:null}));
  renderWorkbenchControls(terminalMax=false){
    const s=this.state;
    return <div className="workbench-controls" role="group" aria-label="Workbench layout controls">
      {!terminalMax&&<Btn
        icon="terminal"
        title={(s.terminal?'Hide':'Open')+' terminal (Ctrl / Cmd ` or Ctrl / Cmd Alt 6)'}
        active={s.terminal}
        onClick={this.toggleTerminal}
      />}
      <Btn
        icon={s.layout==='workbench'?'restore':'maximize'}
        title={s.layout==='workbench'?'Restore workbench split (show session panel)':'Maximize workbench'}
        active={s.layout==='workbench'}
        onClick={this.toggleWorkbenchMax}
      />
    </div>
  }
  toggleTerminal=()=>this.setState(s=>({terminal:!(s.workbench&&s.terminal),termMaximized:false,workbench:true,menu:null}));
  openTerminal=()=>this.setState({terminal:true,termMaximized:false,workbench:true,menu:null});
  closeTerminal=()=>this.setState({terminal:false,termMaximized:false,menu:null});
  toggleTerminalMaximized=()=>this.setState(s=>({termMaximized:!s.termMaximized,menu:null}));
  scrollTabs=(e)=>{
    const strip=e.target instanceof Element?e.target.closest(scrollableTabSelector):null;
    if(!strip||e.ctrlKey||e.metaKey||e.altKey||strip.scrollWidth<=strip.clientWidth+1)return;/* Native horizontal gestures already work. Translate a vertical wheel only when it dominates. */
    if(Math.abs(e.deltaX)>=Math.abs(e.deltaY)||!e.deltaY)return;
    const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?strip.clientWidth:1);
    const next=Math.max(0,Math.min(strip.scrollWidth-strip.clientWidth,strip.scrollLeft+delta));
    if(next!==strip.scrollLeft){
      e.preventDefault();
      strip.scrollLeft=next
    }
  };
  startDrag=(type,e)=>{
    e.preventDefault();
    const start={
      x:e.clientX,
      y:e.clientY,
      sideWidth:this.state.sideWidth,
      chatWidth:this.state.chatWidth,
      termHeight:this.state.termHeight,
      explorerWidth:this.state.explorerWidth
    };
    document.body.style.cursor=type==='terminal'?'row-resize':'col-resize';
    document.body.classList.add('aster-resizing');
    const move=ev=>{
      if(type==='sidebar')this.setState({sideWidth:Math.max(204,Math.min(340,start.sideWidth+ev.clientX-start.x))});
      if(type==='chat'&&this.main)this.setState({chatWidth:Math.max(31,Math.min(68,start.chatWidth+(ev.clientX-start.x)/this.main.clientWidth*100))});
      if(type==='explorer')this.setState({explorerWidth:Math.max(180,Math.min(340,start.explorerWidth+start.x-ev.clientX))});
      if(type==='terminal'){
        const height=this.workbenchNode?.clientHeight||this.main?.clientHeight||600;
        const gap=this.state.density==='compact'?0:8;
        this.setState({termHeight:Math.max(100,Math.min(Math.max(100,height-128-gap),start.termHeight+start.y-ev.clientY))})
      }
    };
    const up=()=>{
      document.body.style.cursor='';
      document.body.classList.remove('aster-resizing');
      document.removeEventListener('mousemove',move);
      document.removeEventListener('mouseup',up)
    };
    document.addEventListener('mousemove',move);
    document.addEventListener('mouseup',up)
  };
  menu=(name,items)=>this.state.menu===name&&<div className={'dropdown '+(name==='project'?'wide':'')}>
    {items.map((item,i)=>item.divider?<div className="menu-divider" key={i}/>:<button
      key={i}
      className="menu-item"
      onClick={()=>{
        this.setState({menu:null});
        item.action&&item.action()
      }}
    >
      <Icon name={item.icon||'circle'} size={15}/>
      <span>{item.label}</span>
      {item.shortcut&&<kbd>{item.shortcut}</kbd>}
      {item.checked&&<Icon name="check" size={14}/>}
    </button>)}
  </div>;
  renderViewSwitcher(){
    const s=this.state,active=s.workbench&&!(s.terminal&&s.termMaximized);
    return <div
      className="view-switcher"
      role="group"
      aria-label="Workbench views"
      onKeyDown={e=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
        const buttons=Array.from(e.currentTarget.querySelectorAll('button'));
        const index=buttons.indexOf(document.activeElement);
        if(index<0)return;
        e.preventDefault();
        buttons[e.key==='Home'?0:e.key==='End'?buttons.length-1:(index+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length].focus()
      }}
    >
      {viewDefs.map(([id,icon,label],index)=>{
        const count=id==='review'?this.currentFiles().filter(f=>f.change&&!s.reviewed.includes(f.name)).length:id==='agents'?s.agents.filter(a=>a.session===s.session&&a.status==='waiting').length:0;
        const selected=active&&s.tab===id;
        return <button
          type="button"
          key={id}
          className={'view-switch-button '+(selected?'active':'')}
          title={label+' (Ctrl / Cmd Alt '+(index+1)+')'+(count?' · '+count+(id==='review'?' unreviewed':' awaiting approval'):'')}
          aria-label={label}
          aria-pressed={selected}
          onClick={()=>this.openView(id)}
        >
          <Icon name={icon} size={17}/>
          {count>0&&<span className="view-attention" aria-hidden="true">{count>99?'99+':count}</span>}
        </button>
      })}
    </div>
  }
  renderTitle(){
    const s=this.state;
    return <header className="titlebar">
      <button
        type="button"
        className={"app-title brand-toggle "+(s.sidebar?"sidebar-open":"")}
        title={(s.sidebar?"Hide":"Show")+" sidebar (Ctrl / Cmd B)"}
        aria-label="Toggle sidebar"
        aria-expanded={s.sidebar}
        onClick={this.toggleSidebar}
      >
        <span className="brand-toggle-icons">
          <Logo size={23}/>
          <Icon name="sidebar" size={21} className="sidebar-glyph"/>
        </span>
        <strong>Aster</strong>
      </button>
      <div className="menubar">
        {['File','Edit','View','Workspace','Help'].map(m=><div className="menu-wrap" key={m}>
          <button className="native-menu" onClick={()=>this.toggleMenu(m)}>{m}</button>
          {this.menu(m,m==='File'?[
            {label:'New session',icon:'plus',shortcut:'Ctrl N',action:this.newSession},
            {label:'Open project',icon:'folder',action:()=>this.openModal('project')},
            {label:'Open file',icon:'file',shortcut:'Ctrl P',action:()=>this.openModal('file')}
          ]:m==='Edit'?[{label:'Command palette',icon:'command',shortcut:'Ctrl K',action:()=>this.openModal('command')},{label:'Preferences',icon:'settings',action:this.togglePreferences}]:m==='View'?[
            {label:'Toggle sidebar',icon:'sidebar',shortcut:'Ctrl B',action:this.toggleSidebar},
            {label:'Toggle Explorer',icon:'panel-right',action:this.toggleExplorer},
            {label:'Toggle workbench',icon:'panel-right',action:this.toggleWorkbench},
            {label:'Toggle terminal',icon:'terminal',shortcut:'Ctrl `',action:this.toggleTerminal}
          ]:m==='Workspace'?[
            {label:'New agent',icon:'bot',action:()=>this.openModal('agent')},
            {label:'Task manager',icon:'list-check',action:()=>this.navigate('tasks')},
            {label:'Automations',icon:'clock',action:()=>this.navigate('automations')}
          ]:[{label:'Keyboard shortcuts',icon:'command',action:()=>this.openModal('shortcuts')},{label:'About this prototype',icon:'info',action:()=>this.openModal('about')}])}
        </div>)}
      </div>
      <button className="command-center" onClick={()=>this.openModal('command')}>
        <Icon name="search" size={14}/>
        <span>{this.project().name} <span className="command-hint">— Search commands</span></span>
        <kbd>Ctrl K</kbd>
      </button>
      {this.renderViewSwitcher()}
      <div className="title-actions">
        <button
          type="button"
          className={'avatar small header-preferences '+(s.view==='settings'?'selected':'')}
          title="Preferences"
          aria-label="Preferences"
          onClick={this.togglePreferences}
        >
          <Icon name="settings" size={17}/>
        </button>
        <div className="menu-wrap">
          <button
            type="button"
            className={'btn header-layout '+(s.menu==='layout-options'?'selected':'')}
            title="Customize layout"
            aria-label="Customize layout"
            aria-expanded={s.menu==='layout-options'}
            onClick={()=>this.toggleMenu('layout-options')}
          >
            <Icon name="sliders" size={17}/>
          </button>
          {this.menu('layout-options',[
            {
              label:s.terminal&&s.workbench?'Hide terminal':'Open terminal',
              icon:'terminal',
              shortcut:'Ctrl `',
              action:this.toggleTerminal
            },
            {
              label:s.layout==='workbench'&&s.workbench?'Restore split':'Maximize workbench',
              icon:'maximize',
              action:this.toggleWorkbenchMax
            },
            {divider:true},
            {
              label:'Default density',
              icon:'layout',
              checked:s.density==='default',
              action:()=>this.setState({density:'default'})
            },
            {
              label:'Compact density',
              icon:'layout',
              checked:s.density==='compact',
              action:()=>this.setState({density:'compact'})
            },
            {divider:true},
            {
              label:'Connected tabs',
              icon:'panel-right',
              checked:s.tabStyle==='connected',
              action:()=>this.setState({tabStyle:'connected'})
            },
            {
              label:'Pill tabs',
              icon:'square',
              checked:s.tabStyle==='pill',
              action:()=>this.setState({tabStyle:'pill'})
            },
            {divider:true},
            {
              label:'Translucent surfaces',
              icon:'layers',
              checked:s.material==='glass',
              action:()=>this.setState({material:'glass'})
            },
            {
              label:'Solid surfaces',
              icon:'square',
              checked:s.material==='solid',
              action:()=>this.setState({material:'solid'})
            }
          ])}
        </div>
        <button
          type="button"
          className={'btn header-workbench '+(s.workbench?'selected':'')}
          title="Toggle workbench"
          aria-label="Toggle workbench"
          aria-pressed={s.workbench}
          onClick={this.toggleWorkbench}
        >
          <Icon name="panel-right" size={17}/>
        </button>
      </div>
    </header>
  }
  renderRail(){
    const s=this.state;
    const links=[
      ['sessions','messages','Sessions'],
      ['orchestrator','bot','Agent manager'],
      ['tasks','list-check','Tasks'],
      ['automations','clock','Automations'],
      ['plugins','puzzle','Plugins']
    ];
    return <aside className="activity-rail">
      <button
        className={'rail-btn home-btn '+(s.view==='home'?'active':'')}
        title="Home / New session"
        onClick={this.newSession}
      >
        <Icon name="home" size={20}/>
      </button>
      <div className="rail-line"/>
      {links.map(([id,ic,label])=><button
        key={id}
        className={'rail-btn '+(s.nav===id&&s.view!=='home'?'active':'')}
        title={label}
        aria-label={label}
        onClick={()=>this.navigate(id)}
      >
        <Icon name={ic} size={20}/>
        {id==='orchestrator'&&<span className="rail-badge">{s.agents.filter(a=>a.status==='running').length}</span>}
        {id==='changes'&&<span className="rail-indicator"/>}
      </button>)}
      <div className="rail-bottom">
        <button className="rail-btn" title="Notifications" onClick={()=>this.openModal('notifications')}>
          <Icon name="bell" size={20}/>
          <span className="rail-indicator"/>
        </button>
      </div>
    </aside>
  }
  renderSidebar(){
    const s=this.state;
    return <aside className="sidebar" style={{width:s.sideWidth}}>
      <div className="side-top sidebar-island navigation-island">
        <div className="side-title">Sessions<div className="inline-actions">
          <Btn icon="search" title="Search sessions" onClick={()=>this.openModal('sessionSearch')}/>
          <Btn icon="more" title="Workspace options" onClick={()=>this.openModal('command')}/>
        </div></div>
        <div className="side-navigation">
          <button className="new-session" title="Home / New session" onClick={this.newSession}>
            <Icon name="plus" size={16}/>
            <span>New session</span>
            <kbd>Ctrl N</kbd>
          </button>
          <button
            className="quick-link"
            title="Search sessions"
            onClick={()=>this.openModal('sessionSearch')}
          >
            <Icon name="search" size={15}/>
            <span>Search sessions</span>
          </button>
          {[
            ['orchestrator','bot','Agent manager'],
            ['tasks','list-check','Task queue'],
            ['automations','clock','Automations'],
            ['plugins','puzzle','Plugins']
          ].map(([id,ic,label])=><button
            key={id}
            title={id==='tasks'?'Tasks':label}
            className={'quick-link '+(s.view===id?'active':'')}
            onClick={()=>this.navigate(id)}
          >
            <Icon name={ic} size={15}/>
            <span>{label}</span>
            {id==='orchestrator'&&<span className="nav-count">{s.agents.filter(a=>a.status==='running').length}</span>}
          </button>)}
        </div>
      </div>
      <div className="side-stack sidebar-island projects-island">
        <div className="side-scroll">
          <div className="section-heading">
            <span>Projects <small>{s.projects.length}</small></span>
            <Btn icon="plus" title="Add project" onClick={()=>this.openModal('project')}/>
          </div>
          {s.projects.map(p=><div key={p.id} className={'project-group '+(s.project===p.id?'is-focused':'')}>
            <div className="project-line">
              <button
                className="project-toggle"
                title={(s.expanded[p.id]?'Collapse ':'Expand ')+p.name}
                aria-label={(s.expanded[p.id]?'Collapse ':'Expand ')+p.name}
                aria-expanded={!!s.expanded[p.id]}
                onClick={()=>this.setState({expanded:{...s.expanded,[p.id]:!s.expanded[p.id]}})}
              >
                <Icon name={s.expanded[p.id]?'chevron-down':'chevron-right'} size={12}/>
              </button>
              <button
                className="project-row"
                aria-current={s.project===p.id?'true':undefined}
                title={'Focus '+p.name}
                onClick={()=>{
                  if(s.project!==p.id)this.selectProject(p.id);else if(!s.expanded[p.id])this.setState({expanded:{...s.expanded,[p.id]:true}})
                }}
              >
                <Icon name={s.expanded[p.id]?'folder-open':'folder'} size={15}/>
                <span>{p.name}</span>
                {s.sessions.some(x=>x.project===p.id&&x.status==='running')&&<Dot status="running"/>}
              </button>
            </div>
            {s.expanded[p.id]&&<div className="session-list">
              {s.sessions.filter(x=>x.project===p.id).map(x=><div key={x.id} className={'session-row session-menu-wrap '+(s.session===x.id&&s.view==='workspace'?'active':'')}>
                <button onClick={()=>this.selectSession(x.id)} title={x.title}>
                  <Dot status={x.status}/>
                  <span>{x.title}</span>
                  <small>{x.time}</small>
                </button>
                <button
                  className="session-more"
                  title="Session actions"
                  onClick={()=>this.setState({sessionMenu:s.sessionMenu===x.id?null:x.id})}
                >
                  <Icon name="more" size={14}/>
                </button>
                {s.sessionMenu===x.id&&<div className="dropdown session-dropdown">
                  <button className="menu-item" onClick={()=>this.openModal('rename',{newTitle:x.title,renameSession:x.id,sessionMenu:null})}>
                    <Icon name="edit"/>
                    <span>Rename</span>
                  </button>
                  <button className="menu-item" onClick={()=>{
                    this.setState({
                      sessions:s.sessions.map(a=>a.id===x.id?{...a,status:a.status==='paused'?'running':'paused'}:a),
                      sessionMenu:null
                    });
                    this.toast('Session status updated')
                  }}>
                    <Icon name={x.status==='paused'?'play':'pause'}/>
                    <span>{x.status==='paused'?'Resume':'Pause'}</span>
                  </button>
                  <button className="menu-item" onClick={()=>this.toggleSessionPin(x.id)}>
                    <Icon name="pin"/>
                    <span>{s.pinnedSessions.includes(x.id)?'Unpin session tab':'Pin session tab'}</span>
                  </button>
                  {s.sessionTabs.includes(x.id)&&!s.pinnedSessions.includes(x.id)&&<button className="menu-item" onClick={()=>{
                    this.setState({sessionMenu:null});
                    this.closeSessionTab(x.id)
                  }}>
                    <Icon name="x"/>
                    <span>Close session tab</span>
                  </button>}
                  <button className="menu-item danger" onClick={()=>this.removeSession(x.id)}>
                    <Icon name="trash"/>
                    <span>Remove</span>
                  </button>
                </div>}
              </div>)}
            </div>}
          </div>)}
        </div>
      </div>
      <div className="side-bottom">
        <div className="sidebar-island status-island">
          <button className="live-summary" title="Agent activity" onClick={()=>this.navigate('orchestrator')}>
            <Dot status="running"/>
            <span>{s.agents.filter(a=>a.status==='running').length} running · {s.agents.filter(a=>a.status==='waiting').length} need review</span>
            <Icon name="chevron-right" size={14}/>
          </button>
        </div>
        <div className="sidebar-island account-island">
          <div className="account workspace-identity">
            <span className="avatar"><Icon name="monitor" size={16}/></span>
            <span><strong>Personal workspace</strong><small>Local environment</small></span>
          </div>
        </div>
      </div>
      <div className="resize-handle vertical" onMouseDown={e=>this.startDrag('sidebar',e)}/>
    </aside>
  }
  renderRightExplorer(view){
    const s=this.state,visible=view==='files'?s.explorerVisible:s.changesVisible,p=this.project(),files=this.currentFiles().filter(f=>f.change),reviewed=s.reviewed.filter(n=>files.some(f=>f.name===n)).length;
    return <section
      className={"right-explorer "+(visible?"explorer-open":"explorer-hidden")}
      aria-hidden={!visible}
      inert={visible?undefined:""}
      aria-label={view==='files'?'Project files':'Review changes explorer'}
      style={{width:visible?s.explorerWidth:0}}
    >
      <header className="explorer-header">
        <span>{view==='files'?'Explorer':'Changes'}</span>
        <div className="inline-actions">
          <Btn
            icon="search"
            title={view==='files'?'Quick open file':'Search changed files'}
            onClick={()=>this.openModal(view==='files'?'file':'changedFile')}
          />
          <Btn
            icon="refresh"
            title={view==='files'?'Refresh files':'Refresh changes'}
            onClick={()=>this.toast(view==='files'?'Files refreshed (mock)':'Changes refreshed (mock)')}
          />
          <Btn
            icon="x"
            title={view==='files'?'Hide Explorer':'Hide Changes panel'}
            onClick={()=>this.setState({[view==='files'?'explorerVisible':'changesVisible']:false})}
          />
        </div>
      </header>
      <div className="explorer-scroll">
        {view==='files'?<Fragment>
          <div className="explorer-root">
            <Icon name="folder-open" size={14}/>
            <span>{p.name}</span>
            <span className="spacer"/>
            <Icon name="git-branch" size={12}/>
          </div>
          {this.renderTree(false)}
        </Fragment>:<Fragment>
          {this.renderChangedFiles(true)}
          {files.length>0&&<div className="review-progress">
            <div>
              <strong>{reviewed} / {files.length} reviewed</strong>
              <span>{Math.round(reviewed/files.length*100)}%</span>
            </div>
            <div className="progress-track"><i style={{width:reviewed/files.length*100+'%'}}/></div>
          </div>}
        </Fragment>}
      </div>
      <div
        className="resize-handle vertical explorer-resize"
        title="Resize Explorer"
        onMouseDown={e=>this.startDrag('explorer',e)}
      />
    </section>
  }
  renderComposer(home=false){
    const s=this.state;
    return <div className={'composer '+(home?'home-composer':'')}>
      <div className="composer-context">
        {s.context.map((c,i)=><span className="context-chip" key={i}>
          <Icon name="file" size={12}/>
          {c}
          <button title="Remove context" onClick={()=>this.setState({context:s.context.filter((_,j)=>j!==i)})}>
            <Icon name="x" size={12}/>
          </button>
        </span>)}
      </div>
      <textarea
        value={s.prompt}
        placeholder={home?'Ask Aster to build, plan, or automate anything…':'Send instructions to your agents…'}
        onChange={e=>this.setState({prompt:e.target.value})}
        onKeyDown={e=>{
          if(e.key==='Enter'&&!e.shiftKey){
            e.preventDefault();
            this.send()
          }
        }}
        rows={home?3:2}
      />
      <div className="composer-tools">
        <div className="menu-wrap up">
          <Btn icon="plus" title="Add context" onClick={()=>this.toggleMenu('context')}/>
          {this.menu('context',[
            {label:'Attach project file',icon:'file',action:()=>this.openModal('context')},
            {
              label:'Reference current file',
              icon:'at-sign',
              action:()=>this.setState({context:[...s.context,s.file||'Workspace']})
            },
            {
              label:'Reference browser',
              icon:'globe',
              action:()=>this.setState({context:[...s.context,'Browser: '+s.browserUrl]})
            }
          ])}
        </div>
        <div className="menu-wrap up">
          <button className="composer-select mode-select" onClick={()=>this.toggleMenu('mode')}>
            <Icon name={s.mode==='Multi-agent'?'users':s.mode==='Plan'?'layers':'bot'} size={15}/>
            <span>{s.mode}</span>
            <Icon name="chevron-down" size={12}/>
          </button>
          {this.menu('mode',['Multi-agent','Build','Plan','Ask','Computer use'].map(v=>({label:v,icon:'bot',checked:s.mode===v,action:()=>this.setState({mode:v})})))}
        </div>
        <div className="menu-wrap up model-wrap">
          <button className="composer-select" onClick={()=>this.toggleMenu('model')}>
            <span className="model-spark">✦</span>
            <span>{s.model}</span>
            <Icon name="chevron-down" size={12}/>
          </button>
          {this.menu('model',['Claude Sonnet','GPT High','Gemini Pro','DeepSeek','Auto routing'].map(v=>({label:v,icon:'sparkles',checked:s.model===v,action:()=>this.setState({model:v})})))}
        </div>
        <div className="spacer"/>
        <div className="menu-wrap up approval-wrap">
          <button
            className="composer-select approval-select"
            title="Permission mode"
            onClick={()=>this.toggleMenu('approval')}
          >
            <Icon name="shield" size={15}/>
            <span>{s.approval==='Ask for approval'?'Ask':s.approval==='Read only'?'Read only':'Auto'}</span>
            <Icon name="chevron-down" size={12}/>
          </button>
          {this.menu('approval',['Ask for approval','Read only','Auto approve'].map(v=>({
            label:v,
            icon:'shield',
            checked:s.approval===v,
            action:()=>{
              this.setState({approval:v});
              this.toast('Permission preset changed (simulation)')
            }
          })))}
        </div>
        <button
          className="send-button"
          disabled={!s.prompt.trim()}
          title="Send message (Enter)"
          onClick={this.send}
        >
          <Icon name="arrow-up" size={19}/>
        </button>
      </div>
    </div>
  }
  revealSelectedTabs=()=>{
    document.querySelectorAll(scrollableTabSelector).forEach(strip=>{
      if(!strip.clientWidth||strip.closest('[aria-hidden="true"]'))return;
      const active=strip.querySelector('.active');
      if(!active)return;
      const a=active.getBoundingClientRect(),b=strip.getBoundingClientRect();
      if(a.left<b.left)strip.scrollLeft+=a.left-b.left-3;else if(a.right>b.right)strip.scrollLeft+=a.right-b.right+3
    })
  };
  renderSessionTabs(home=false){
    const s=this.state,p=this.project(),visible=this.projectSessionTabs(),all=s.sessions.filter(x=>x.project===p.id),menuItems=[
      ...(s.session?[{
        label:s.pinnedSessions.includes(s.session)?'Unpin current session':'Pin current session',
        icon:'pin',
        action:()=>this.toggleSessionPin(s.session)
      },{divider:true}]:[]),
      ...all.map(x=>({
        label:x.title,
        icon:s.pinnedSessions.includes(x.id)?'pin':s.sessionTabs.includes(x.id)?'chat':'clock',
        checked:x.id===s.session,
        action:()=>this.selectSession(x.id)
      })),
      {divider:true},
      {label:'New session',icon:'plus',action:this.newSession}
    ];
    return <div className="session-tabbar">
      <div className="session-tabs" tabIndex={0} role="tablist" aria-label={p.name+' sessions'}>
        {visible.map(x=>{
          const pinned=s.pinnedSessions.includes(x.id);
          return <div key={x.id} className={'session-tab '+(x.id===s.session&&!home?'active':'')+(pinned?' pinned':'')}>
            <button
              role="tab"
              aria-selected={x.id===s.session&&!home}
              title={x.title+' · '+x.status}
              aria-label={x.title}
              onClick={()=>this.selectSession(x.id)}
            >
              <Dot status={x.status}/>
              {pinned&&<Icon name="pin" size={11}/>}
              <span>{x.title}</span>
            </button>
            {!pinned&&<button
              className="tab-close"
              title={'Close session tab: '+x.title}
              aria-label={'Close session tab: '+x.title}
              onClick={()=>this.closeSessionTab(x.id)}
            >
              <Icon name="x" size={12}/>
            </button>}
          </div>
        })}
        {(home||!s.session)&&<div className="session-tab draft-tab active">
          <button role="tab" aria-selected={true} title="New session draft" onClick={()=>{}}>
            <Icon name="chat" size={14}/>
            <span>New session</span>
          </button>
        </div>}
      </div>
      <div className="session-tab-actions">
        <Btn icon="plus" title="New session in this project" onClick={this.newSession}/>
        <div className="menu-wrap">
          <Btn
            icon="chevron-down"
            title="Project sessions and pinning"
            onClick={()=>this.toggleMenu('sessionTabs')}
          />
          {this.menu('sessionTabs',menuItems)}
        </div>
      </div>
    </div>
  }
  renderHome(){
    const s=this.state,p=this.project(),recent=s.sessions.find(x=>x.project===s.project&&x.status==='running')||s.sessions.find(x=>x.project===s.project);
    return <div className="home-view">
      {this.renderSessionTabs(true)}
      <div className="home-top">
        <div><Icon name="home" size={15}/> <span>New session</span></div>
        <Btn icon="x" title="Close session panel" onClick={this.closePrimary}/>
      </div>
      <div className="home-content">
        <div className="home-hero"><Logo size={58}/><h1>What shall we build?</h1></div>
        <div className="home-bottom">
          {recent&&<button className="resume-link" onClick={()=>this.selectSession(recent.id)}>
            <Icon name="git-branch" size={15}/>
            <span>Continue: {recent.title}</span>
            <Icon name="arrow-right" size={13}/>
          </button>}
          <div className="home-input">
            <div className="home-context-bar">
              <Icon name="monitor" size={15}/>
              <span>This computer</span>
              <span className="vertical-divider"/>
              <div className="menu-wrap">
                <button className="composer-select" onClick={()=>this.toggleMenu('home-project')}>
                  <Icon name="folder" size={15}/>
                  {p.name}
                  <Icon name="chevron-down" size={12}/>
                </button>
                {this.menu('home-project',s.projects.map(q=>({
                  label:q.name,
                  icon:'folder',
                  action:()=>this.setState({...this.defaultSessionView(q.id),project:q.id,prompt:s.prompt,context:[]})
                })))}
              </div>
              <span className="vertical-divider"/>
              <Icon name="git-branch" size={14}/>
              <span>{p.branch}</span>
            </div>
            {this.renderComposer(true)}
          </div>
          <div className="home-hints">
            {[
              ['code','Build','Implement a new feature in this project'],
              ['git-diff','Review','Review recent changes and identify issues'],
              ['layers','Plan','Create an implementation plan'],
              ['monitor','Computer use','Inspect and automate a desktop workflow']
            ].map(([ic,l,text])=><button key={l} onClick={()=>this.setState({prompt:text,mode:l==='Review'?'Ask':l==='Computer use'?'Computer use':l})}>
              <Icon name={ic} size={14}/>
              {l}
            </button>)}
          </div>
        </div>
      </div>
    </div>
  }
  renderChat(){
    const s=this.state,session=this.session(),p=this.project(),demo=s.session==='s1',agents=s.agents.filter(a=>a.session===s.session),messages=s.messages[s.session]||[];
    return <section className={"chat-pane "+(!s.workbench?"chat-only":"")}  onTransitionEnd={e=>{
      if(e.target===e.currentTarget)this.revealSelectedTabs()
    }}>
      {this.renderSessionTabs()}
      <div className="chat-header session-context-header">
        <div className="session-context-path" title={p.name+' · '+p.branch}>
          <Icon name="folder" size={13}/>
          <span className="context-project">{p.name}</span>
          <Icon name="git-branch" size={12}/>
          <span className="branch-name">{p.branch}</span>
        </div>
        <span className="session-context-status" title={session?.status||'idle'}>
          <Status status={session?.status||'idle'}/>
        </span>
        <div className="spacer"/>
        <button
          className="agent-chip"
          title={agents.length+' agents in this session'}
          onClick={()=>this.openView('agents')}
        >
          <Icon name="bot" size={14}/>
          <span>{agents.length}</span>
        </button>
        <div className="chat-header-actions">
          <Btn
            icon="search"
            title="Find in conversation"
            active={s.chatSearch}
            onClick={()=>this.setState({chatSearch:!s.chatSearch,sessionSearch:''})}
          />
          <Btn icon="x" title="Close session panel" onClick={this.closePrimary}/>
          <div className="menu-wrap">
            <Btn icon="more" title="Session options" onClick={()=>this.toggleMenu('chat')}/>
            {this.menu('chat',[
              {
                label:'Rename session',
                icon:'edit',
                action:()=>this.openModal('rename',{newTitle:session?.title||'',renameSession:s.session})
              },
              {
                label:s.pinnedSessions.includes(s.session)?'Unpin session tab':'Pin session tab',
                icon:'pin',
                action:()=>s.session&&this.toggleSessionPin(s.session)
              },
              {
                label:'Pause session',
                icon:'pause',
                action:()=>{
                  this.setState({sessions:s.sessions.map(x=>x.id===s.session?{...x,status:'paused'}:x)});
                  this.toast('Session paused')
                }
              },
              {label:'New session',icon:'plus',action:this.newSession}
            ])}
          </div>
        </div>
      </div>
      {s.chatSearch&&<div className="chat-find">
        <Icon name="search"/>
        <input
          value={s.sessionSearch}
          onChange={e=>this.setState({sessionSearch:e.target.value})}
          placeholder="Find in conversation…"
          autoFocus
        />
        <Btn icon="x" title="Close find" onClick={()=>this.setState({chatSearch:false,sessionSearch:''})}/>
      </div>}
      <div className="chat-scroll" key={s.session||'draft'}>
        <div className="date-divider"><span>Today</span></div>
        {demo?<Fragment>
          <div className="message user-message">
            <div className="message-meta">
              <span className="avatar tiny">H</span>
              <strong>You</strong>
              <small>10:24</small>
            </div>
            <div className="user-bubble">Implement checkout validation across the order flow. Add unit tests, verify the build, and let me review the changes before committing.</div>
          </div>
          <div className="message assistant-message">
            <div className="message-meta">
              <span className="assistant-avatar"><Logo size={17}/></span>
              <strong>Aster</strong>
              <span className="muted">Orchestrator</span>
              <small>10:24</small>
            </div>
            <p>I’ll coordinate this across three agents. First, we’ll inspect the existing checkout flow, then implement validation and verify it with tests.</p>
            <div className="plan-card">
              <div className="plan-card-head">
                <span className="artifact-icon"><Icon name="file-text" size={18}/></span>
                <div><strong>Implementation plan</strong><small>3 steps · 3 agents assigned</small></div>
                <Btn
                  icon="external"
                  title="Open implementation plan"
                  onClick={()=>{
                    this.setState({artifact:'plan'});
                    this.openView('plan')
                  }}
                />
              </div>
              {s.tasks.filter(t=>t.session==='s1').map(t=><button
                className="plan-row"
                key={t.id}
                onClick={()=>this.openModal('taskDetail',{selectedTask:t.id})}
              >
                <Icon
                  name={t.status==='done'?'circle-check':t.status==='running'?'activity':'circle'}
                  className={t.status==='done'?'success-text':t.status==='running'?'accent-text':'muted'}
                  size={16}
                />
                <span>{t.title}<small>{t.agent}</small></span>
                <span className={'plan-status '+t.status}>
                  {t.status==='done'?'Done':t.status==='running'?'Running':t.status==='paused'?'Paused':'Pending'}
                </span>
              </button>)}
            </div>
            <div className="tool-trace">
              <button onClick={()=>{
                this.openView('agents')
              }}>
                <Icon name="chevron-right" size={13}/>
                <Icon name="terminal" size={14}/>
                <span>12 tool calls · 14 files inspected</span>
                <span className="muted">1m 42s</span>
              </button>
            </div>
            <p>The validator is now integrated into <button className="inline-code" onClick={()=>this.openFile('CheckoutService.cs')}>CheckoutService.cs</button>. The verifier is running the test suite in parallel.</p>
            <div className="changes-card">
              <div className="changes-head">
                <Icon name="git-diff" size={17}/>
                <strong>3 files changed</strong>
                <span className="diff-add">+96</span>
                <span className="diff-del">−6</span>
                <div className="spacer"/>
                <button className="text-button" onClick={()=>this.openView('review')}>Review <Icon name="chevron-right" size={13}/></button>
              </div>
              <div className="changes-preview">
                {s.files.filter(f=>f.change).map(f=><button key={f.name} onClick={()=>this.openReviewFile(f.name)}>
                  <FileIcon file={f}/>
                  <span>{f.name}</span>
                  <span className="diff-add">+{f.adds}</span>
                  <span className="diff-del">−{f.dels}</span>
                </button>)}
              </div>
            </div>
            <div className="message-feedback">
              <Btn
                icon="copy"
                title="Copy response"
                onClick={()=>this.copyText('Implementation plan: inspect, implement, verify. 3 files changed.')}
              />
              <Btn icon="thumbs-up" title="Helpful" onClick={()=>this.toast('Feedback recorded locally')}/>
              <span className="muted">10:26</span>
            </div>
          </div>
          {!s.approved?<div className="approval-card">
            <Icon name="shield" size={18}/>
            <div>
              <strong>Review required</strong>
              <p>Builder has proposed changes to 3 files. Approve after inspecting the diff.</p>
              <div className="approval-actions">
                <Btn label="Review changes" icon="git-diff" onClick={()=>this.openView('review')}/>
                <Btn label="Approve" icon="check" kind="primary" onClick={this.approve}/>
              </div>
            </div>
          </div>:<div className="approved-banner"><Icon name="circle-check" size={17}/> Changes approved in preview</div>}
        </Fragment>:session&&session.id.startsWith('s')&&!messages.length?<Fragment>
          <div className="message user-message">
            <div className="message-meta">
              <span className="avatar tiny">H</span>
              <strong>You</strong>
              <small>{session.time}</small>
            </div>
            <div className="user-bubble">{session.title}. Inspect the project and prepare the next steps.</div>
          </div>
          <div className="message assistant-message">
            <div className="message-meta">
              <span className="assistant-avatar"><Logo size={17}/></span>
              <strong>Aster</strong>
              <span className="muted">Orchestrator</span>
            </div>
            <p>
              {session.status==='done'?'The requested review is complete. You can inspect the workspace and continue from here.':'I’ve prepared the workspace context for this session. Open Agents or Tasks to see the current activity.'}
            </p>
            <button className="small-action" onClick={()=>this.openView('agents')}><Icon name="bot"/> View assigned agents <Icon name="arrow-right" size={14}/></button>
          </div>
        </Fragment>:!messages.length&&<Empty
          icon="chat"
          title="Start a conversation"
          desc="Describe the next thing you want Aster to do."
        />}
        {messages.filter(m=>!s.sessionSearch||m.text.toLowerCase().includes(s.sessionSearch.toLowerCase())||(m.reply||'').toLowerCase().includes(s.sessionSearch.toLowerCase())).map(m=><div key={m.id}>
          <div className="message user-message">
            <div className="message-meta">
              <span className="avatar tiny">H</span>
              <strong>You</strong>
              <small>Just now</small>
            </div>
            <div className="user-bubble">
              {m.text}
              {m.context.length>0&&<div className="message-context">
                {m.context.map((x,i)=><span key={i}><Icon name="file" size={12}/>{x}</span>)}
              </div>}
            </div>
          </div>
          <div className="message assistant-message">
            <div className="message-meta">
              <span className="assistant-avatar"><Logo size={17}/></span>
              <strong>Aster</strong>
              <span className="muted">Orchestrator</span>
            </div>
            {m.reply?<p>{m.reply}</p>:<div className="thinking"><span/><span/><span/> Preparing workspace…</div>}
          </div>
        </div>)}
        <div ref={el=>this.chatEnd=el}/>
      </div>
      <div className="chat-compose">
        <div className="running-line">
          <Dot status={session?.status||'idle'}/>
          <span>
            {session?.status==='running'?'Agents working in the background':session?.status==='waiting'?'Waiting for your input':'Ready for instructions'}
          </span>
          <div className="spacer"/>
          <button className="text-button" onClick={()=>this.openView('agents')}>View activity <Icon name="arrow-right" size={12}/></button>
        </div>
        {this.renderComposer()}
        <div className="composer-foot">
          <span><Icon name="shield" size={12}/> {s.approval}</span>
          <span>Shift + Enter for new line</span>
        </div>
      </div>
    </section>
  }
  copyText=(text)=>{
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(()=>this.toast('Copied')).catch(()=>this.toast('Clipboard not available'));else this.toast('Clipboard not available in this preview')
  };
  renderTree(inPanel=true){
    const s=this.state,files=this.currentFiles(),p=this.project();
    const row=(f,level)=> <button
      key={f.name}
      className={'tree-file '+(s.file===f.name?'active':'')}
      style={{paddingLeft:level*13+10}}
      onClick={()=>this.openFile(f.name)}
    >
      <FileIcon file={f}/>
      <span>{f.name}</span>
      {f.change&&<span className={'file-change '+(f.change==='A'?'added':'modified')}>{f.change}</span>}
    </button>;
    const folder=(key,label,level)=> <button
      className="tree-folder"
      style={{paddingLeft:level*13+7}}
      onClick={()=>this.setState({expanded:{...s.expanded,[key]:!s.expanded[key]}})}
    >
      <Icon name={s.expanded[key]?'chevron-down':'chevron-right'} size={12}/>
      <Icon name={s.expanded[key]?'folder-open':'folder'} size={14}/>
      <span>{label}</span>
    </button>;
    return <div className="tree">
      {inPanel&&<div className="tree-title">
        {p.name.toUpperCase()}
        <Btn icon="refresh" title="Refresh files" onClick={()=>this.toast('Files refreshed (mock)')}/>
      </div>}
      {folder('src','src',0)}
      {s.expanded.src&&(s.project==='nex'?<Fragment>
        {folder('app','NexGear.Application',1)}
        {s.expanded.app&&<Fragment>
          {folder('checkout','Checkout',2)}
          {s.expanded.checkout&&files.filter(f=>f.path.includes('/Checkout/')).map(f=>row(f,3))}
        </Fragment>}
        {folder('api','NexGear.Api',1)}
        {s.expanded.api&&files.filter(f=>f.type==='json').map(f=>row(f,2))}
      </Fragment>:files.filter(f=>f.path.startsWith('src/')).map(f=>row(f,1)))}
      {s.project==='nex'&&<Fragment>
        {folder('tests','tests',0)}
        {s.expanded.tests&&files.filter(f=>f.path.startsWith('tests/')).map(f=>row(f,1))}
      </Fragment>}
      {files.filter(f=>!f.path.includes('/')).map(f=>row(f,0))}
    </div>
  }
  renderChangedFiles(panel=true){
    const s=this.state,files=this.currentFiles().filter(f=>f.change&&(s.revFilter==='all'||(s.revFilter==='pending'?!s.reviewed.includes(f.name):s.reviewed.includes(f.name))));
    return <div className="changed-tree">
      {panel&&<Fragment>
        <div className="tree-title">Changed files <span className="count-pill">{files.length}</span></div>
        <div className="change-filter">
          <select
            aria-label="Filter changed files"
            value={s.revFilter}
            onChange={e=>this.setState({revFilter:e.target.value})}
          >
            <option value="all">All changes</option>
            <option value="pending">Unreviewed</option>
            <option value="reviewed">Reviewed</option>
          </select>
        </div>
      </Fragment>}
      {files.map(f=><button
        key={f.name}
        className={'changed-file '+((files.find(x=>x.name===s.reviewFile)||files[0])?.name===f.name?'active':'')}
        onClick={()=>this.openReviewFile(f.name)}
      >
        <FileIcon file={f}/>
        <span><strong>{f.name}</strong><small>{f.path.split('/').slice(0,-1).join('/')}</small></span>
        {s.reviewed.includes(f.name)?<Icon name="check" className="success-text" size={14}/>:<span className={'file-change '+(f.change==='A'?'added':'modified')}>{f.change}</span>}
      </button>)}
      {!files.length&&<div className="tiny-empty">No changes in this view.</div>}
    </div>
  }
  highlight(line){
    const parts=line.split(/(\/\/.*$|"[^"]*"|'[^']*'|\b(?:using|namespace|public|sealed|class|private|readonly|async|await|return|if|new|default|var|false|true|void|const|let|function|export|impl|pub|struct|fn|self)\b|\b\d+\b|\b[A-Z][\w]*\b)/g);
    return parts.map((x,i)=><span key={i} className={/^(using|namespace|public|sealed|class|private|readonly|async|await|return|if|new|default|var|false|true|void|const|let|function|export|impl|pub|struct|fn|self)$/.test(x)?'syntax-key':/^['"]/.test(x)?'syntax-str':/^\/\//.test(x)?'syntax-comment':/^\d+$/.test(x)?'syntax-num':/^[A-Z]\w*$/.test(x)?'syntax-type':''}>
      {x}
    </span>)
  }
  renderCode(file,diff=false){
    const s=this.state;
    if(!file)return <Empty icon="file" title="No file selected" desc="Choose a file from the explorer."/>;
    const lines=file.code.split('\n');
    let mods=file.name==='CheckoutService.cs'?[9,12,13,16,21,22,23,24,25,26]:file.name==='CheckoutValidator.cs'?lines.map((_,i)=>i):[9,10,11,12,16,17,18];
    if(s.editMode&&!diff)return <textarea
      spellCheck="false"
      className="code-textarea"
      aria-label="Edit source"
      value={file.code}
      onChange={e=>this.setState({files:s.files.map(f=>f.name===file.name?{...f,code:e.target.value}:f)})}
    />;
    const renderLine=(line,i,kind='',prefix='')=><div key={kind+i+prefix} className={'code-line '+kind}>
      <span className="line-number">{i+1}</span>
      {diff&&<span className="diff-gutter">{prefix}</span>}
      <code>{this.highlight(line)||' '}</code>
    </div>;
    const removed={
      9:'    private readonly IOrderRepository _repository;',
      12:'        IOrderRepository orders)',
      21:'        var order = Order.Create(request);'
    };
    if(diff&&s.diffMode==='split')return <div className="split-diff">
      <div className="split-column">
        <div className="split-label">BEFORE</div>
        {lines.map((l,i)=>renderLine(removed[i]||l,i,mods.includes(i)?'removed':'',mods.includes(i)?'−':''))}
      </div>
      <div className="split-column">
        <div className="split-label">AFTER</div>
        {lines.map((l,i)=>renderLine(l,i,mods.includes(i)?'inserted':'',mods.includes(i)?'+':''))}
      </div>
    </div>;
    return <div className="code-lines">
      {lines.map((l,i)=><Fragment key={i}>
        {diff&&file.name==='CheckoutService.cs'&&removed[i]&&renderLine(removed[i],i,'removed','−')}
        {renderLine(l,i,diff&&mods.includes(i)?'inserted':'',diff&&mods.includes(i)?'+':'')}
      </Fragment>)}
    </div>
  }
  renderEditor(){
    const s=this.state,file=s.files.find(f=>f.name===s.file);
    return <div className="editor-view">
      <div className="file-tabbar">
        <div className="file-tabs" tabIndex={0} role="tablist" aria-label="Open editor files">
          {s.fileTabs.map(name=>{
            let f=s.files.find(x=>x.name===name);
            return f&&<div key={name} className={'file-tab '+(name===s.file?'active':'')}>
              <button
                role="tab"
                aria-selected={name===s.file}
                title={name}
                onClick={()=>this.setState({file:name,editMode:false})}
              >
                <FileIcon file={f}/>
                <span>{name}</span>
              </button>
              <button className="tab-close" title={'Close '+name} onClick={()=>this.closeFile(name)}>
                <Icon name="x" size={13}/>
              </button>
            </div>
          })}
        </div>
        <div className="file-tab-actions">
          <Btn icon="plus" title="Open file" onClick={()=>this.openModal('file')}/>
          {this.renderWorkbenchControls()}
        </div>
      </div>
      <div className="editor-breadcrumb">
        <span>{file?file.path.replace(/\//g,' › '):'No file'}</span>
        <div className="spacer"/>
        {file&&<Btn
          icon={s.editMode?'check':'edit'}
          title={s.editMode?'Finish editing':'Edit file'}
          active={s.editMode}
          onClick={()=>{
            this.setState({editMode:!s.editMode});
            if(s.editMode)this.toast('Saved in demo memory')
          }}
        />}
        {file&&<Btn icon="copy" title="Copy code" onClick={()=>this.copyText(file.code)}/>}
        <Btn
          icon="panel-right"
          title={s.explorerVisible?'Hide Files':'Show Files'}
          active={s.explorerVisible}
          onClick={this.toggleExplorer}
          className="explorer-toggle"
        />
      </div>
      <div className="editor-body">
        <div className="editor-main">
          <div className="code-scroll">{this.renderCode(file)}</div>
          <div className="editor-footer">
            <span>{file?file.type==='cs'?'C#':file.type.toUpperCase():'Plain text'}</span>
            <span>UTF-8</span>
            <span>Spaces: 4</span>
            <span>{s.editMode?'Editing':'Preview'}</span>
          </div>
        </div>
        {this.renderRightExplorer('files')}
      </div>
    </div>
  }
  renderReview(){
    const s=this.state,files=this.currentFiles().filter(f=>f.change),file=files.find(f=>f.name===s.reviewFile)||files[0];
    return <div className="review-view">
      <div className="review-toolbar">
        <div className="review-heading">
          <Icon name="git-pull-request" size={17}/>
          <strong>Review changes</strong>
          <span className="muted">{files.length} files</span>
          <span className="diff-add">+{files.reduce((a,f)=>a+f.adds,0)}</span>
          <span className="diff-del">−{files.reduce((a,f)=>a+f.dels,0)}</span>
        </div>
        <div className="spacer"/>
        <Btn
          icon="layout"
          title="Toggle split / unified diff"
          active={s.diffMode==='split'}
          onClick={()=>this.setState({diffMode:s.diffMode==='split'?'unified':'split'})}
        />
        <Btn
          icon="check"
          label={s.approved?'Approved':'Approve all'}
          kind={s.approved?'subtle':'primary'}
          disabled={s.approved||!files.length}
          onClick={this.approve}
        />
        <Btn
          icon="panel-right"
          title={s.changesVisible?'Hide Changes':'Show Changes'}
          active={s.changesVisible}
          onClick={this.toggleExplorer}
          className="explorer-toggle"
        />
        {this.renderWorkbenchControls()}
      </div>
      <div className="review-body">
        <div className="editor-main">
          {!files.length?<Empty
            icon="git-diff"
            title="No pending changes"
            desc="This project has no proposed changes in the demo."
            action={<Btn icon="code" label="Open editor" onClick={()=>this.openView('editor')}/>}
          />:<Fragment>
            <div className="diff-file-head">
              <FileIcon file={file}/>
              <strong>{file.name}</strong>
              <span className="diff-add">+{file.adds}</span>
              <span className="diff-del">−{file.dels}</span>
              <div className="spacer"/>
              <Btn icon="code" title="Open in editor" onClick={()=>this.openFile(file.name)}/>
              <Btn
                icon="check"
                title={s.reviewed.includes(file.name)?'Mark unreviewed':'Mark reviewed'}
                active={s.reviewed.includes(file.name)}
                onClick={()=>this.setState({reviewed:s.reviewed.includes(file.name)?s.reviewed.filter(n=>n!==file.name):[...s.reviewed,file.name]})}
              />
            </div>
            <div className="diff-path">{file.path}</div>
            <div className="diff-hunk">
              <Icon name="chevron-down" size={12}/>
              <span>@@ -8,18 +8,32 @@</span>
              <span className="spacer"/>
              <span>{s.diffMode==='split'?'Side by side':'Unified'}</span>
            </div>
            <div className="code-scroll">{this.renderCode(file,true)}</div>
          </Fragment>}
        </div>
        {this.renderRightExplorer('changes')}
      </div>
    </div>
  }
  renderTerminal(){
    const s=this.state;
    return <section
      className={"terminal-panel "+(!s.terminal?"terminal-hidden":s.termMaximized?"terminal-maximized":"")}
      aria-hidden={!s.terminal||!s.workbench}
      inert={s.terminal&&s.workbench?undefined:""}
      style={{height:!s.terminal?0:s.termMaximized?"100%":s.termHeight}}
    >
      {!s.termMaximized&&<div
        className="resize-handle horizontal"
        title="Drag to resize terminal"
        onMouseDown={e=>this.startDrag('terminal',e)}
      />}
      <div className="terminal-header">
        <div className="terminal-tabs" tabIndex={0} role="tablist" aria-label="Terminal views">
          {[['terminal','Terminal'],['output','Output'],['problems','Problems'],['tasks','Tasks']].map(([id,l])=><button
            key={id}
            role="tab"
            aria-selected={s.termTab===id}
            className={s.termTab===id?'active':''}
            onClick={()=>this.setState({termTab:id})}
          >
            {l}
            {id==='tasks'&&<span className="mini-count">{s.tasks.filter(t=>t.status==='running').length}</span>}
          </button>)}
        </div>
        <div className="spacer"/>
        <div className="menu-wrap">
          <button className="term-selector" onClick={()=>this.toggleMenu('termSession')}>
            <Icon name="terminal" size={14}/>
            <span>{s.activeTerm}</span>
            <Icon name="chevron-down" size={12}/>
          </button>
          {this.menu('termSession',s.termSessions.map(n=>({
            label:n,
            icon:'terminal',
            checked:s.activeTerm===n,
            action:()=>this.setState({activeTerm:n,termLogs:n==='shell'?[]:s.termLogs})
          })))}
        </div>
        <Btn
          icon="plus"
          title="New terminal"
          onClick={()=>{
            const name='shell '+(s.termSessions.length+1);
            this.setState({
              termSessions:[...s.termSessions,name],
              activeTerm:name,
              termLogs:[],
              termRunning:false,
              termTab:'terminal'
            })
          }}
        />
        <Btn
          icon="trash"
          title="Clear terminal"
          onClick={()=>this.setState({termLogs:[],termRunning:false})}
        />
        <Btn
          icon={s.termMaximized?"restore":"maximize"}
          title={s.termMaximized?"Restore terminal":"Maximize terminal"}
          active={s.termMaximized}
          onClick={this.toggleTerminalMaximized}
        />
        <Btn icon="x" title="Close terminal" onClick={this.closeTerminal}/>
        {s.termMaximized&&this.renderWorkbenchControls(true)}
      </div>
      {s.termTab==='terminal'?<div className="terminal-body">
        <div className="terminal-lines">
          {s.termLogs.map((l,i)=><div className={'term-line '+l.kind} key={i}>
            {l.kind==='command'&&<span className="term-prompt">➜ <span>{this.project().name}</span> </span>}
            {l.text}
          </div>)}
          {s.termRunning&&<div className="term-running"><Dot status="running"/> Verifier is running tests <button onClick={()=>{
            this.setState({termRunning:false,termLogs:[...s.termLogs,{kind:'muted',text:'Process stopped by user.'}]});
            this.updateTask('t3','paused')
          }}>Stop</button></div>}
          <form onSubmit={this.terminalCommand} className="terminal-input">
            <span className="term-prompt">➜ <span>{this.project().name}</span> </span>
            <input
              aria-label="Terminal command"
              placeholder="Type a command (try help)"
              value={s.termInput}
              onChange={e=>this.setState({termInput:e.target.value})}
              spellCheck="false"
            />
          </form>
          <div ref={e=>this.terminalEnd=e}/>
        </div>
      </div>:s.termTab==='tasks'?<div className="terminal-task-list">
        {s.tasks.filter(t=>t.session===s.session).map(t=><div key={t.id}>
          <Status status={t.status}/>
          <span>{t.title}</span>
          <Btn
            icon={t.status==='running'?'pause':'play'}
            title="Toggle task"
            onClick={()=>this.updateTask(t.id,t.status==='running'?'paused':'running')}
          />
        </div>)}
      </div>:s.termTab==='problems'?<div className="terminal-empty"><Icon name="circle-check" size={18} className="success-text"/> No problems detected in this workspace.</div>:<div className="terminal-lines output-lines">
        <div>[10:24:11] Orchestrator initialized</div>
        <div>[10:24:15] Architect context loaded: 14 files</div>
        <div>[10:25:31] Builder proposed 3 file changes</div>
        <div>[10:26:02] Verifier started integration tests</div>
        <div className="muted">All events are simulated.</div>
      </div>}
    </section>
  }
  renderBrowser(){
    const s=this.state;
    return <div className="browser-view">
      <div className="browser-toolbar">
        <Btn
          icon="arrow-left"
          title="Back"
          disabled={s.historyIndex===0}
          onClick={()=>this.browserBack(-1)}
        />
        <Btn
          icon="arrow-right"
          title="Forward"
          disabled={s.historyIndex===s.browserHistory.length-1}
          onClick={()=>this.browserBack(1)}
        />
        <Btn icon="refresh" title="Reload preview" onClick={()=>this.navigateBrowser(s.browserUrl,false)}/>
        <form className="address-bar" onSubmit={e=>{
          e.preventDefault();
          this.navigateBrowser(s.address)
        }}>
          <Icon name="lock" size={14}/>
          <input
            value={s.address}
            onChange={e=>this.setState({address:e.target.value})}
            aria-label="Browser URL"
          />
          <button title="Navigate"><Icon name="arrow-right" size={14}/></button>
        </form>
        <Btn
          icon="monitor"
          title="Toggle mobile viewport"
          active={s.browserDevice==='mobile'}
          onClick={()=>this.setState({browserDevice:s.browserDevice==='mobile'?'desktop':'mobile'})}
        />
        <Btn
          icon="external"
          title="Open external URL in real browser"
          onClick={()=>{
            if(/^https?:\/\//i.test(s.browserUrl))window.open(s.browserUrl,'_blank','noopener,noreferrer')
          }}
        />
        {this.renderWorkbenchControls()}
      </div>
      <div className="browser-notice"><Icon name="info" size={13}/> Embedded browser concept · simulated local preview <div className="spacer"/><button onClick={()=>{
        this.setState({context:[...s.context,'Browser: '+s.browserUrl]});
        this.toast('Browser context attached')
      }}><Icon name="at-sign" size={13}/> Attach context</button></div>
      <div className={'browser-canvas '+(s.browserDevice==='mobile'?'mobile':'')}>
        {s.browserLoading?<div className="browser-loading"><div className="loading-spinner"/> Loading preview…</div>:s.browserPage==='external'?<Empty
          icon="globe"
          title="External navigation preview"
          desc={'The real desktop application would navigate to '+s.browserUrl+'. This offline prototype does not load external pages.'}
          action={<Btn
            label="Return to local preview"
            icon="arrow-left"
            onClick={()=>this.navigateBrowser('http://localhost:5173/checkout')}
          />}
        />:<div className="store">
          <div className="store-nav">
            <span className="store-brand"><span>N</span> NexGear</span>
            <div>
              <button onClick={()=>this.navigateBrowser('http://localhost:5173/')}>Store</button>
              <button onClick={()=>this.navigateBrowser('http://localhost:5173/checkout')}>Cart ({s.cartQty})</button>
            </div>
          </div>
          {s.browserPage==='home'?<div className="store-home">
            <span className="eyebrow">NEXGEAR DEMO STORE</span>
            <h1>Gear for your next build.</h1>
            <p>Explore our curated selection of desktop accessories.</p>
            <Btn
              label="View cart"
              kind="primary"
              icon="arrow-right"
              onClick={()=>this.navigateBrowser('http://localhost:5173/checkout')}
            />
          </div>:<div className="store-content">
            <div className="store-breadcrumb">Home / Shopping cart / Checkout</div>
            <h1>Checkout</h1>
            <p>Review your order before placing it.</p>
            <div className="store-grid">
              <div>
                <h3>Shipping details</h3>
                <label>Full name<input placeholder="Jane Smith"/></label>
                <label>Email address<input placeholder="jane@example.com" type="email"/></label>
                <label>Shipping address<input placeholder="Street address"/></label>
                <div className="store-form-row">
                  <label>City<input placeholder="Ho Chi Minh City"/></label>
                  <label>Postal code<input placeholder="700000"/></label>
                </div>
                <button className="store-submit" onClick={()=>this.setState({browserNotice:'Validation demo: enter a name, email and shipping address. No order was placed.'})}>Place order <Icon name="arrow-right" size={15}/></button>
                {s.browserNotice&&<div className="store-alert">{s.browserNotice}</div>}
              </div>
              <div className="store-summary">
                <h3>Order summary</h3>
                <div className="store-product">
                  <div className="product-visual"><Icon name="monitor" size={32}/></div>
                  <div><strong>Studio Display</strong><small>27 inch · Midnight</small><b>$299.00</b></div>
                </div>
                <div className="quantity">
                  <span>Quantity</span>
                  <button onClick={()=>this.setState({cartQty:Math.max(1,s.cartQty-1)})}>−</button>
                  <b>{s.cartQty}</b>
                  <button onClick={()=>this.setState({cartQty:s.cartQty+1})}>+</button>
                </div>
                <div className="order-line"><span>Subtotal</span><b>${(s.cartQty*299).toFixed(2)}</b></div>
                <div className="order-line"><span>Shipping</span><b>Free</b></div>
                <div className="order-total"><span>Total</span><b>${(s.cartQty*299).toFixed(2)}</b></div>
              </div>
            </div>
          </div>}
        </div>}
      </div>
    </div>
  }
  renderAgentCard(a,compact=false){
    const s=this.state;
    return <div key={a.id} className={'agent-card '+(compact?'compact':'')+' '+(s.activeAgent===a.id?'chosen':'')}>
      <div className="agent-card-top">
        <span className={'agent-symbol '+a.color}><Icon name={a.icon} size={20}/></span>
        <div><strong>{a.name}</strong><small>{a.role}</small></div>
        <div className="spacer"/>
        <Status status={a.status}/>
      </div>
      <div className="agent-model">
        <Icon name="sparkles" size={13}/>
        {a.model}
        <span>·</span>
        <span>{s.sessions.find(x=>x.id===a.session)?.title||'Unassigned'}</span>
      </div>
      <div className="agent-current"><span>Current task</span><strong>{a.task}</strong></div>
      <div className="agent-progress">
        <div className="progress-track">
          <i style={{width:a.progress+'%'}} className={a.status==='done'?'green-bar':''}/>
        </div>
        <span>{a.progress}%</span>
      </div>
      <div className="agent-card-footer">
        <Btn
          icon="activity"
          label="Activity"
          onClick={()=>this.setState({activeAgent:a.id,modal:'agentDetail'})}
        />
        <div className="spacer"/>
        {a.status==='waiting'?<Btn
          label="Review"
          icon="git-diff"
          onClick={()=>{
            if(a.session)this.selectSession(a.session);
            this.openView('review')
          }}
        />:a.status!=='done'?<Btn
          label={a.status==='running'?'Pause':'Run'}
          icon={a.status==='running'?'pause':'play'}
          onClick={()=>this.toggleAgent(a.id)}
        />:<span className="success-text"><Icon name="check" size={14}/> Finished</span>}
      </div>
    </div>
  }
  renderAgentPanel(){
    let agents=this.state.agents.filter(a=>a.session===this.state.session);
    return <div className="pane-scroll agent-panel">
      <div className="pane-heading">
        <div><h2>Session agents</h2><p>Coordinate independent workers in this session.</p></div>
        <div className="agent-pane-actions">
          <Btn icon="plus" label="Add agent" onClick={()=>this.openModal('agent')}/>
          {this.renderWorkbenchControls()}
        </div>
      </div>
      <div className="orchestrator-node">
        <span className="agent-symbol orchestrator"><Logo size={23}/></span>
        <div><strong>Aster Orchestrator</strong><small>Delegates · monitors · consolidates</small></div>
        <Status status={agents.some(a=>a.status==='running')?'running':'idle'}/>
      </div>
      {agents.length?<div className="agent-connection">
        <div className="connection-label">{agents.length} assigned agents</div>
        {agents.map(a=>this.renderAgentCard(a,true))}
      </div>:<Empty
        icon="bot"
        title="No agents assigned"
        desc="Add an agent to start coordinating work."
        action={<Btn label="Add agent" icon="plus" onClick={()=>this.openModal('agent')}/>}
      />}
    </div>
  }
  renderArtifact(){
    const s=this.state;
    return <div className="artifact-view">
      <div className="artifact-sidebar">
        <div className="tree-title">ARTIFACTS <span className="count-pill">3</span></div>
        {[
          ['plan','Implementation plan','Draft · 3 steps'],
          ['walkthrough','Walkthrough','Updated just now'],
          ['test','Test report','24 / 32 passed']
        ].map(([id,t,d])=><button
          key={id}
          className={'artifact-row '+(s.artifact===id?'active':'')}
          onClick={()=>this.setState({artifact:id})}
        >
          <Icon name="file-text" size={17}/>
          <span><strong>{t}</strong><small>{d}</small></span>
        </button>)}
      </div>
      <div className="artifact-content">
        <div className="artifact-doc-toolbar">
          <span><Icon name="file-text" size={15}/> {s.artifact==='plan'?'implementation-plan.md':s.artifact==='test'?'test-report.md':'walkthrough.md'}</span>
          <div className="spacer"/>
          <Btn
            icon="copy"
            title="Copy artifact text"
            onClick={()=>this.copyText(s.artifact==='plan'?'Implementation plan: inspect checkout, implement validator, run tests.':s.artifact==='test'?'24 / 32 passed; 0 failed.':'Checkout validator integrated.')}
          />
          <Btn icon="download" title="Export artifact" onClick={()=>this.exportArtifact()}/>
          {this.renderWorkbenchControls()}
        </div>
        <article className="artifact-doc">
          <span className="eyebrow">GENERATED ARTIFACT · PREVIEW</span>
          {s.artifact==='plan'?<Fragment>
            <h1>Checkout validation</h1>
            <p className="lead">Implementation plan</p>
            <div className="doc-metadata">
              <span>Author: Architect</span>
              <span>3 steps</span>
              <span>10:24 today</span>
            </div>
            <h3>Objective</h3>
            <p>Ensure invalid checkout requests are rejected before order creation. Preserve existing domain boundaries and validate input consistently.</p>
            <h3>Proposed changes</h3>
            {s.tasks.filter(t=>t.session==='s1').map((t,i)=><div className="doc-step" key={t.id}>
              <span>{i+1}</span>
              <div><strong>{t.title}</strong><p>{t.detail}</p><Status status={t.status}/></div>
            </div>)}
            <h3>Verification</h3>
            <p>Run the full unit test suite and inspect the generated diff before accepting changes.</p>
          </Fragment>:s.artifact==='walkthrough'?<Fragment>
            <h1>Implementation walkthrough</h1>
            <p className="lead">Validation integration</p>
            <h3>What changed</h3>
            <p>Added an independent checkout validator and wired it into the service before order persistence.</p>
            <h3>Files</h3>
            {this.currentFiles().filter(f=>f.change).map(f=><button className="doc-file" key={f.name} onClick={()=>this.openFile(f.name)}>
              <FileIcon file={f}/>
              {f.name}
              <Icon name="arrow-right" size={14}/>
            </button>)}
            <h3>Next steps</h3>
            <p>Complete the test run and approve the proposed changes.</p>
          </Fragment>:<Fragment>
            <h1>Test report</h1>
            <p className="lead">Checkout validation suite</p>
            <div className="test-metrics">
              <div><strong>24</strong><small>Passed</small></div>
              <div><strong>0</strong><small>Failed</small></div>
              <div><strong>8</strong><small>Pending</small></div>
            </div>
            <h3>Latest test cases</h3>
            {['RejectsEmptyCart','CreatesValidOrder','RejectsInvalidQuantity'].map(n=><div className="test-case" key={n}><Icon name="circle-check" className="success-text"/> {n} <span className="spacer"/><span>Passed</span></div>)}
            <p>Simulated test output for the UI prototype.</p>
          </Fragment>}
        </article>
      </div>
    </div>
  }
  exportArtifact=()=>{
    const a=this.state.artifact,blob=new Blob([a==='plan'?'# Checkout validation\n\n1. Inspect checkout flow\n2. Add validation rules\n3. Run tests and review':a==='test'?'# Test report\n\n24 passed, 0 failed, 8 pending (simulation).':'# Walkthrough\n\nCheckout validation integrated (simulation).'],{type:'text/markdown'});
    let url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;
    link.download=a+'.md';
    link.click();
    URL.revokeObjectURL(url);
    this.toast('Artifact exported')
  };
  renderWorkbench(){
    const s=this.state;
    return <section
      className={"workbench "+(s.workbench?"workbench-open":"workbench-hidden")+(s.terminal&&s.termMaximized?" terminal-fullscreen":"")}
      ref={el=>this.workbenchNode=el}
      aria-hidden={!s.workbench}
      inert={s.workbench?undefined:""}
      onTransitionEnd={e=>{
        if(e.target===e.currentTarget)this.revealSelectedTabs()
      }}
    >
      <div
        className="tool-surface"
        aria-hidden={s.terminal&&s.termMaximized}
        inert={s.terminal&&s.termMaximized?"":undefined}
      >
        <div className="workbench-content" key={s.tab}>
          {s.tab==='editor'?this.renderEditor():s.tab==='review'?this.renderReview():s.tab==='browser'?this.renderBrowser():s.tab==='agents'?this.renderAgentPanel():this.renderArtifact()}
        </div>
      </div>
      {this.renderTerminal()}
    </section>
  }
  renderOverview(){
    const s=this.state,filtered=s.agents.filter(a=>s.sessionFilter==='all'||s.sessions.find(x=>x.id===a.session)?.project===s.sessionFilter);
    return <div className="page agent-manager">
      <div className="page-top">
        <div className="breadcrumb"><Icon name="bot" size={16}/> Agent manager</div>
        <div className="spacer"/>
        <Btn
          icon="refresh"
          title="Refresh agents"
          onClick={()=>this.toast('Agent state refreshed (mock)')}
        />
        <Btn icon="plus" label="New agent" kind="primary" onClick={()=>this.openModal('agent')}/>
      </div>
      <div className="page-scroll">
        <div className="page-inner">
          <div className="page-heading">
            <h1>Agent manager</h1>
            <p>Coordinate active sessions and inspect agent activity.</p>
          </div>
          <div className="agent-list-toolbar">
            <div className="agent-status-summary">
              {[['running','Running'],['waiting','Need review'],['done','Completed']].map(([id,l])=><span key={id}><Dot status={id}/>{s.agents.filter(a=>a.status===id).length} {l.toLowerCase()}</span>)}
            </div>
            <select
              value={s.sessionFilter}
              aria-label="Filter agents"
              onChange={e=>this.setState({sessionFilter:e.target.value})}
            >
              <option value="all">All projects</option>
              {s.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="agent-list">
            <div className="agent-list-header">
              <span>Agent / model</span>
              <span>Current task</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
            {filtered.map(a=><div className="agent-list-row" key={a.id}>
              <button className="agent-list-name" onClick={()=>this.setState({activeAgent:a.id,modal:'agentDetail'})}>
                <span className={'agent-symbol '+a.color}><Icon name={a.icon} size={17}/></span>
                <span><strong>{a.name}</strong><small>{a.role} · {a.model}</small></span>
              </button>
              <div className="agent-list-task">
                <strong>{a.task}</strong>
                <small>{s.sessions.find(x=>x.id===a.session)?.title||'Unassigned'}</small>
                <div className="agent-progress">
                  <div className="progress-track">
                    <i className={a.status==='done'?'green-bar':''} style={{width:a.progress+'%'}}/>
                  </div>
                  <span>{a.progress}%</span>
                </div>
              </div>
              <Status status={a.status}/>
              <div className="agent-list-actions">
                <Btn
                  icon="activity"
                  title="Agent activity"
                  onClick={()=>this.setState({activeAgent:a.id,modal:'agentDetail'})}
                />
                {a.status==='waiting'?<Btn
                  icon="git-diff"
                  title="Review changes"
                  onClick={()=>{
                    if(a.session)this.selectSession(a.session);
                    this.openView('review')
                  }}
                />:a.status!=='done'&&<Btn
                  icon={a.status==='running'?'pause':'play'}
                  title={a.status==='running'?'Pause agent':'Run agent'}
                  onClick={()=>this.toggleAgent(a.id)}
                />}
              </div>
            </div>)}
            {!filtered.length&&<Empty icon="bot" title="No agents" desc="Choose another project or create an agent."/>}
          </div>
          <div className="page-section-heading">
            <div><h2>Sessions</h2></div>
            <Btn icon="list-check" label="Task queue" onClick={()=>this.navigate('tasks')}/>
          </div>
          <div className="overview-sessions">
            {s.sessions.map(x=><button key={x.id} onClick={()=>this.selectSession(x.id)}>
              <Icon name="folder" size={16}/>
              <span>
                <strong>{x.title}</strong>
                <small>{s.projects.find(p=>p.id===x.project)?.name} · {x.kind}</small>
              </span>
              <Status status={x.status}/>
              <Icon name="chevron-right" size={15}/>
            </button>)}
          </div>
        </div>
      </div>
    </div>
  }
  renderTasks(){
    const s=this.state;
    let tasks=s.tasks.filter(t=>s.taskFilter==='all'||t.status===s.taskFilter);
    return <div className="page">
      <div className="page-top">
        <div className="breadcrumb"><Icon name="layers" size={15}/> Workspace <Icon name="chevron-right" size={12}/> Tasks</div>
        <div className="spacer"/>
        <Btn icon="plus" label="New task" kind="primary" onClick={()=>this.openModal('task')}/>
      </div>
      <div className="page-scroll">
        <div className="page-inner">
          <div className="page-heading">
            <span className="eyebrow">Work management</span>
            <h1>Task queue</h1>
            <p>Track running jobs, queued work and human approval gates.</p>
          </div>
          <div className="task-summary">
            {[['running','Running'],['waiting','Awaiting approval'],['queued','Queued'],['done','Completed']].map(([id,l])=><button
              key={id}
              onClick={()=>this.setState({taskFilter:s.taskFilter===id?'all':id})}
              className={s.taskFilter===id?'active':''}
            >
              <Dot status={id}/>
              <span>{l}</span>
              <strong>{s.tasks.filter(t=>t.status===id).length}</strong>
            </button>)}
          </div>
          <div className="page-section-heading">
            <div className="segmented">
              {[
                ['all','All tasks'],
                ['running','Running'],
                ['waiting','Needs review'],
                ['done','Done'],
                ['paused','Paused']
              ].map(([v,l])=><button
                key={v}
                className={s.taskFilter===v?'active':''}
                onClick={()=>this.setState({taskFilter:v})}
              >
                {l}
              </button>)}
            </div>
            <select
              aria-label="Task sorting"
              value={s.taskSort}
              onChange={e=>this.setState({taskSort:e.target.value})}
            >
              <option value="status">By status</option>
              <option value="name">By name</option>
            </select>
          </div>
          <div className="task-table">
            <div className="task-table-head">
              <span>Task</span>
              <span>Agent / Project</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
            {tasks.sort((a,b)=>s.taskSort==='name'?a.title.localeCompare(b.title):0).map(t=><div key={t.id} className="task-table-row">
              <button className="task-name" onClick={()=>this.openModal('taskDetail',{selectedTask:t.id})}>
                <Icon
                  name={t.status==='done'?'circle-check':'list-check'}
                  className={t.status==='done'?'success-text':''}
                  size={19}
                />
                <span><strong>{t.title}</strong><small>{t.detail}</small></span>
              </button>
              <div>
                <strong>{t.agent}</strong>
                <small>
                  {s.projects.find(p=>p.id===s.sessions.find(x=>x.id===t.session)?.project)?.name||'Workspace'}
                </small>
              </div>
              <Status status={t.status}/>
              <div className="task-actions">
                {t.status!=='done'&&<Btn
                  icon={t.status==='running'?'pause':t.status==='waiting'?'check':'play'}
                  title={t.status==='waiting'?'Approve task':'Toggle task'}
                  onClick={()=>this.updateTask(t.id,t.status==='running'?'paused':t.status==='waiting'?'done':'running')}
                />}
                <Btn
                  icon="external"
                  title="Open session"
                  onClick={()=>t.session?this.selectSession(t.session):this.toast('Task is not assigned to a session')}
                />
              </div>
            </div>)}
            {!tasks.length&&<Empty icon="list-check" title="No tasks in this filter" desc="Switch filters or create a task."/>}
          </div>
        </div>
      </div>
    </div>
  }
  renderAutomations(){
    const s=this.state;
    return <div className="page">
      <div className="page-top">
        <div className="breadcrumb"><Icon name="layers" size={15}/> Workspace <Icon name="chevron-right" size={12}/> Automations</div>
        <div className="spacer"/>
        <Btn icon="plus" label="New automation" kind="primary" onClick={()=>this.openModal('automation')}/>
      </div>
      <div className="page-scroll">
        <div className="page-inner">
          <div className="page-heading">
            <span className="eyebrow">SCHEDULED WORK</span>
            <h1>Automations</h1>
            <p>Set recurring agent workflows and keep your projects moving.</p>
          </div>
          <div className="info-strip">
            <Icon name="info" size={19}/>
            <div>
              <strong>Automation design preview</strong>
              <p>Schedules and manual runs are simulated. Nothing executes in the background.</p>
            </div>
          </div>
          <div className="automation-list">
            {s.automations.map(a=><div key={a.id} className="automation-card">
              <span className="agent-symbol blue"><Icon name={a.icon} size={22}/></span>
              <div className="automation-content">
                <h3>{a.title}</h3>
                <p>{a.description}</p>
                <div>
                  <Icon name="calendar" size={14}/>
                  {a.schedule}
                  <span>·</span>
                  <Icon name="folder" size={14}/>
                  {a.project}
                </div>
              </div>
              <div className="automation-actions">
                <Switch
                  on={a.enabled}
                  label={'Enable '+a.title}
                  click={()=>this.setState({automations:s.automations.map(x=>x.id===a.id?{...x,enabled:!x.enabled}:x)})}
                />
                <Btn
                  icon="play"
                  label="Run now"
                  onClick={()=>{
                    this.setState({tasks:[{
                      id:'t'+Date.now(),
                      title:a.title,
                      agent:'Automation',
                      status:'queued',
                      session:s.session,
                      detail:'Manual simulation run'
                    },...s.tasks]});
                    this.toast('Automation added to simulated task queue')
                  }}
                />
              </div>
            </div>)}
          </div>
        </div>
      </div>
    </div>
  }
  renderPlugins(){
    const s=this.state;
    return <div className="page">
      <div className="page-top">
        <div className="breadcrumb"><Icon name="layers" size={15}/> Workspace <Icon name="chevron-right" size={12}/> Plugins</div>
        <div className="spacer"/>
        <Btn icon="plus" label="Add connector" kind="primary" onClick={()=>this.openModal('plugin')}/>
      </div>
      <div className="page-scroll">
        <div className="page-inner">
          <div className="page-heading">
            <span className="eyebrow">EXTEND YOUR WORKSPACE</span>
            <h1>Plugins & tools</h1>
            <p>Control the tools your agents can access, from developer services to desktop actions.</p>
          </div>
          <div className="info-strip">
            <Icon name="shield" size={20}/>
            <div>
              <strong>Permission-first by design</strong>
              <p>Tool connections are mock configuration controls. No external account is connected.</p>
            </div>
          </div>
          <div className="plugin-grid">
            {s.plugins.map(p=><div key={p.name} className="plugin-card">
              <div className="plugin-card-top">
                <span className="agent-symbol blue"><Icon name={p.icon} size={23}/></span>
                <Switch
                  on={p.enabled}
                  label={'Enable '+p.name}
                  click={()=>this.setState({plugins:s.plugins.map(x=>x.name===p.name?{...x,enabled:!x.enabled}:x)})}
                />
              </div>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <div className="plugin-footer">
                <span className="muted">{p.category}</span>
                <span className={p.enabled?'success-text':'muted'}>
                  <Dot status={p.enabled?'done':'idle'}/>
                  {p.enabled?'Enabled':'Disabled'}
                </span>
              </div>
            </div>)}
          </div>
        </div>
      </div>
    </div>
  }
  renderSettings(){
    const s=this.state;
    const setting=(key,title,desc)=><div className="setting-row" key={key}>
      <div><strong>{title}</strong><p>{desc}</p></div>
      <Switch
        on={s.settings[key]}
        label={title}
        click={()=>this.setState({settings:{...s.settings,[key]:!s.settings[key]}})}
      />
    </div>;
    return <div className="page">
      <div className="page-top">
        <div className="breadcrumb"><Icon name="settings" size={15}/> Settings</div>
        <div className="spacer"/>
        <span className="muted">Aster preview</span>
      </div>
      <div className="page-scroll">
        <div className="page-inner">
          <div className="page-heading">
            <span className="eyebrow">Preferences</span>
            <h1>Settings</h1>
            <p>Customize your personal agent workspace.</p>
          </div>
          <div className="settings-layout">
            <div className="settings-nav" tabIndex={0} aria-label="Settings sections">
              {['General','Appearance','Models & agents','Permissions','Keyboard shortcuts','About'].map(x=><button
                key={x}
                className={s.settingTab===x?'active':''}
                onClick={()=>this.setState({settingTab:x})}
              >
                {x}
              </button>)}
            </div>
            <div className="settings-content">
              <h2>{s.settingTab}</h2>
              {s.settingTab==='General'?<Fragment>
                {setting('notifications','Desktop notifications','Show completion and approval notifications.')}
                {setting('restore','Restore workspace','Reopen sessions when launching the application.')}
                {setting('autoSave','Auto-save edits','Save file changes automatically in the editor.')}
                {setting('telemetry','Usage analytics','Share optional diagnostic information.')}
              </Fragment>:s.settingTab==='Appearance'?<Fragment>
                <div className="setting-row">
                  <div><strong>Color theme</strong><p>Choose the appearance of your workspace.</p></div>
                  <div className="segmented">
                    <button className={s.theme==='light'?'active':''} onClick={()=>this.setState({theme:'light'})}><Icon name="sun" size={15}/> Light</button>
                    <button className={s.theme==='dark'?'active':''} onClick={()=>this.setState({theme:'dark'})}><Icon name="moon" size={15}/> Dark</button>
                  </div>
                </div>
                <div className="setting-row">
                  <div>
                    <strong>Layout density</strong>
                    <p>Default uses floating surfaces; Compact joins the panels.</p>
                  </div>
                  <div className="segmented">
                    <button className={s.density==='default'?'active':''} onClick={()=>this.setState({density:'default'})}>Default</button>
                    <button className={s.density==='compact'?'active':''} onClick={()=>this.setState({density:'compact'})}>Compact</button>
                  </div>
                </div>
                <div className="setting-row">
                  <div>
                    <strong>Editor tab style</strong>
                    <p>Connect the selected tab to its content or use pills.</p>
                  </div>
                  <div className="segmented">
                    <button className={s.tabStyle==='connected'?'active':''} onClick={()=>this.setState({tabStyle:'connected'})}>Connected</button>
                    <button className={s.tabStyle==='pill'?'active':''} onClick={()=>this.setState({tabStyle:'pill'})}>Pill</button>
                  </div>
                </div>
                <div className="setting-row">
                  <div>
                    <strong>Window material</strong>
                    <p>Translucent layers with a blurred, simulated window backdrop.</p>
                  </div>
                  <div className="segmented">
                    <button className={s.material==='glass'?'active':''} onClick={()=>this.setState({material:'glass'})}>Glass</button>
                    <button className={s.material==='solid'?'active':''} onClick={()=>this.setState({material:'solid'})}>Solid</button>
                  </div>
                </div>
                <div className="setting-row">
                  <div><strong>Surface opacity</strong><p>Lower values reveal more of the backdrop.</p></div>
                  <div className="opacity-control">
                    <input
                      type="range"
                      aria-label="Surface opacity"
                      min="45"
                      max="95"
                      step="1"
                      value={s.glassOpacity}
                      disabled={s.material==='solid'}
                      onChange={e=>this.setState({glassOpacity:+e.target.value})}
                    />
                    <output>{s.glassOpacity}%</output>
                  </div>
                </div>
                <div className="setting-row">
                  <div><strong>Explorer on the right</strong><p>Show the file tree in the Editor view.</p></div>
                  <Switch
                    on={s.explorerVisible}
                    label="Show right Explorer"
                    click={()=>this.setState({explorerVisible:!s.explorerVisible})}
                  />
                </div>
                <div className="setting-row">
                  <div>
                    <strong>Changes on the right</strong>
                    <p>Show the changed-file list in the Review view.</p>
                  </div>
                  <Switch
                    on={s.changesVisible}
                    label="Show right Changes"
                    click={()=>this.setState({changesVisible:!s.changesVisible})}
                  />
                </div>
                <div className="setting-row">
                  <div><strong>Show sidebar</strong><p>Keep project navigation visible.</p></div>
                  <Switch on={s.sidebar} label="Show sidebar" click={()=>this.setState({sidebar:!s.sidebar})}/>
                </div>
              </Fragment>:s.settingTab==='Models & agents'?<Fragment>
                <div className="setting-row">
                  <div><strong>Default model</strong><p>Model selection is simulated.</p></div>
                  <select value={s.model} onChange={e=>this.setState({model:e.target.value})}>
                    {['Claude Sonnet','GPT High','Gemini Pro','DeepSeek','Auto routing'].map(x=><option key={x}>{x}</option>)}
                  </select>
                </div>
                <div className="setting-row">
                  <div><strong>Default execution mode</strong><p>Set agent behavior for new sessions.</p></div>
                  <select value={s.mode} onChange={e=>this.setState({mode:e.target.value})}>
                    {['Multi-agent','Build','Plan','Ask','Computer use'].map(x=><option key={x}>{x}</option>)}
                  </select>
                </div>
                <div className="setting-row">
                  <div><strong>Max concurrent agents</strong><p>Proposed concurrency limit.</p></div>
                  <input
                    type="number"
                    min="1"
                    max="16"
                    value={s.agentCount}
                    onChange={e=>this.setState({agentCount:Math.max(1,Math.min(16,+e.target.value))})}
                  />
                </div>
              </Fragment>:s.settingTab==='Permissions'?<Fragment>
                <div className="setting-row">
                  <div>
                    <strong>Default approval policy</strong>
                    <p>Control when the agent requests confirmation.</p>
                  </div>
                  <select value={s.approval} onChange={e=>this.setState({approval:e.target.value})}>
                    {['Ask for approval','Read only','Auto approve'].map(x=><option key={x}>{x}</option>)}
                  </select>
                </div>
                {setting('confirm','Confirm sensitive actions','Request confirmation before shell commands, external actions and writes.')}
              </Fragment>:s.settingTab==='Keyboard shortcuts'?this.shortcutList():<Fragment>
                <div className="about-brand">
                  <Logo size={44}/>
                  <div><h2>Aster</h2><p>Agent workspace · v0.3 Translucent UI prototype</p></div>
                </div>
                <p>This concept is an offline React prototype. No real agents, shell processes, system access or authentication are included.</p>
                <Btn
                  label="Reset preview preferences"
                  icon="refresh"
                  onClick={()=>{
                    try{
                      localStorage.removeItem('aster-preview')
                    }catch(e){}
                    location.reload()
                  }}
                />
              </Fragment>}
            </div>
          </div>
        </div>
      </div>
    </div>
  }
  shortcutList(){
    return <div className="shortcut-list">
      {[
        ['Command palette','Ctrl / Cmd K'],
        ['Quick open file','Ctrl / Cmd P'],
        ['New session','Ctrl / Cmd N'],
        ['Toggle sidebar','Ctrl / Cmd B'],
        ['Show Explorer','Ctrl / Cmd Shift E'],
        ['Toggle terminal','Ctrl / Cmd ` · Ctrl / Cmd Alt 6'],
        ['Switch workbench view','Ctrl / Cmd Alt 1–5'],
        ['Send message','Enter'],
        ['New line','Shift Enter'],
        ['Close overlay','Escape']
      ].map(([l,k])=><div key={l}><span>{l}</span><kbd>{k}</kbd></div>)}
    </div>
  }
  renderModal(){
    const s=this.state,m=s.modal;
    if(!m)return null;
    const project=this.project(),query=s.query.toLowerCase();
    const close=()=>this.setState({modal:null});
    let title='',sub='',body=null,actions=null,wide=false;
    const commands=[
      ['plus','New session','Ctrl N',this.newSession],
      ['folder','Open project','',()=>this.openModal('project')],
      ['file','Open file','Ctrl P',()=>this.openModal('file')],
      ['bot','Agent manager','',()=>this.navigate('orchestrator')],
      ['list-check','Task queue','',()=>this.navigate('tasks')],
      ['globe','Open browser','',()=>this.openView('browser')],
      ['code','Open editor','',()=>this.openView('editor')],
      ['git-diff','Review changes','',()=>this.openView('review')],
      ['bot','Open session agents','',()=>this.openView('agents')],
      ['file-text','Open artifacts','',()=>this.openView('plan')],
      ['terminal','Toggle terminal','Ctrl `',this.toggleTerminal],
      ['sidebar','Toggle sidebar','Ctrl B',this.toggleSidebar],
      ['panel-right','Toggle workbench','',this.toggleWorkbench],
      ['maximize','Maximize / restore workbench','',this.toggleWorkbenchMax],
      ['sidebar','Show session panel','',this.showPrimary],
      ['x','Close session panel','',this.closePrimary],
      ['folder','Show Explorer','Ctrl Shift E',()=>this.showExplorer('files')],
      ['panel-right','Toggle Explorer','',this.toggleExplorer],
      [
        'layers',
        'Toggle glass / solid surfaces',
        '',
        ()=>this.setState({material:s.material==='glass'?'solid':'glass'})
      ],
      ['settings','Preferences','',this.togglePreferences]
    ];
    const searchBox=(placeholder)=> <div className="modal-search">
      <Icon name="search" size={18}/>
      <input
        autoFocus
        placeholder={placeholder}
        value={s.query}
        onChange={e=>this.setState({query:e.target.value})}
      />
      <kbd>Esc</kbd>
    </div>;
    const submit=(fn,label)=> <Fragment>
      <Btn label="Cancel" onClick={close}/>
      <Btn kind="primary" label={label} disabled={!s.newTitle.trim()} onClick={fn}/>
    </Fragment>;
    const field=(placeholder)=> <label className="form-label">Name<input
      autoFocus
      value={s.newTitle}
      placeholder={placeholder}
      onChange={e=>this.setState({newTitle:e.target.value})}
    /></label>;
    if(m==='command'){
      title='Command palette';
      body=<Fragment>
        {searchBox('Type a command…')}
        <div className="modal-list">
          {commands.filter(x=>x[1].toLowerCase().includes(query)).map(([ic,l,k,fn])=><button key={l} onClick={()=>{
            close();
            fn()
          }}>
            <Icon name={ic}/>
            <span>{l}</span>
            {k&&<kbd>{k}</kbd>}
          </button>)}
        </div>
      </Fragment>
    }
    else if(m==='file'||m==='context'||m==='changedFile'){
      title=m==='file'?'Quick open':m==='changedFile'?'Search changed files':'Attach context';
      sub=project.name+' · Project files';
      body=<Fragment>
        {searchBox('Search files by name or path…')}
        <div className="modal-list">
          {this.currentFiles().filter(f=>(m!=='changedFile'||f.change)&&f.path.toLowerCase().includes(query)).map(f=><button key={f.name} onClick={()=>m==='file'?this.openFile(f.name):m==='changedFile'?this.openReviewFile(f.name):this.setState({context:[...s.context,f.name],modal:null})}>
            <FileIcon file={f}/>
            <span>{f.name}<small>{f.path}</small></span>
            <Icon name="arrow-right" size={14}/>
          </button>)}
        </div>
      </Fragment>
    }
    else if(m==='sessionSearch'){
      title='Search sessions';
      body=<Fragment>
        {searchBox('Find a session…')}
        <div className="modal-list">
          {s.sessions.filter(x=>x.title.toLowerCase().includes(query)).map(x=><button key={x.id} onClick={()=>{
            close();
            this.selectSession(x.id)
          }}>
            <Dot status={x.status}/>
            <span>{x.title}<small>{s.projects.find(p=>p.id===x.project)?.name}</small></span>
            <Status status={x.status}/>
          </button>)}
        </div>
      </Fragment>
    }
    else if(m==='project'){
      title='Open project';
      sub='Choose an existing mock project or add a workspace.';
      body=<Fragment>
        <div className="modal-list project-modal-list">
          {s.projects.map(p=><button key={p.id} onClick={()=>{
            close();
            this.selectProject(p.id)
          }}>
            <span className="project-icon" style={{background:p.color}}>{p.letter}</span>
            <span>{p.name}<small>{p.path} · {p.type}</small></span>
            <Icon name="chevron-right" size={15}/>
          </button>)}
        </div>
        <div className="form-divider"/>
        {field('Project name')}
      </Fragment>;
      actions=submit(()=>{
        let name=s.newTitle.trim(),id='p'+Date.now();
        this.setState({
          projects:[...s.projects,{
            id,
            name,
            letter:name[0].toUpperCase(),
            color:'#6283ac',
            branch:'main',
            path:'~/dev/'+name,
            type:'Local project'
          }],
          project:id,
          session:null,
          view:'home',
          nav:'sessions',
          modal:null,
          file:null,
          fileTabs:[],
          expanded:{...s.expanded,[id]:true}
        });
        this.toast('Mock project added')
      },'Add project')
    }
    else if(m==='rename'){
      title='Rename session';
      body=field('Session name');
      actions=submit(()=>this.setState({sessions:s.sessions.map(x=>x.id===s.renameSession?{...x,title:s.newTitle.trim()}:x),modal:null}),'Rename')
    }
    else if(m==='agent'){
      title='New agent';
      sub='Create a custom agent profile for the current session.';
      body=<Fragment>
        {field('e.g. Security reviewer')}
        <label className="form-label">Model<select value={s.model} onChange={e=>this.setState({model:e.target.value})}>
          {['Claude Sonnet','GPT High','Gemini Pro','DeepSeek','Auto routing'].map(x=><option key={x}>{x}</option>)}
        </select></label>
        <div className="info-strip compact-info">
          <Icon name="info"/>
          <p>New agents are local mock records, not running model instances.</p>
        </div>
      </Fragment>;
      actions=submit(this.addAgent,'Create agent')
    }
    else if(m==='task'){
      title='New task';
      sub='Add a task to your simulated queue.';
      body=field('Describe the task');
      actions=submit(()=>{
        this.setState({
          tasks:[{
            id:'t'+Date.now(),
            title:s.newTitle.trim(),
            agent:'Unassigned',
            status:'queued',
            session:s.session,
            detail:'Waiting for assignment'
          },...s.tasks],
          modal:null,
          taskFilter:'all'
        });
        this.toast('Task queued')
      },'Create task')
    }
    else if(m==='automation'){
      title='New automation';
      sub='Define a recurring workflow (simulation only).';
      body=<Fragment>
        {field('Workflow name')}
        <label className="form-label">Schedule<input value={s.newSchedule} onChange={e=>this.setState({newSchedule:e.target.value})}/></label>
        <label className="form-label">Project<select value={s.newProject} onChange={e=>this.setState({newProject:e.target.value})}>
          {s.projects.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}
        </select></label>
      </Fragment>;
      actions=submit(()=>this.setState({
        automations:[...s.automations,{
          id:'auto'+Date.now(),
          title:s.newTitle.trim(),
          schedule:s.newSchedule,
          project:s.projects.find(p=>p.id===s.newProject)?.name||'Workspace',
          icon:'clock',
          enabled:true,
          description:'Custom scheduled workflow'
        }],
        modal:null
      }),'Create automation')
    }
    else if(m==='plugin'){
      title='Add connector';
      sub='Design a local placeholder connector.';
      body=field('Connector name');
      actions=submit(()=>{
        if(s.plugins.some(p=>p.name.toLowerCase()===s.newTitle.trim().toLowerCase())){
          this.toast('A connector with that name already exists');
          return
        }
        this.setState({
          plugins:[...s.plugins,{
            name:s.newTitle.trim(),
            description:'Custom connector · configuration placeholder',
            icon:'puzzle',
            enabled:false,
            category:'Custom'
          }],
          modal:null
        })
      },'Add connector')
    }
    else if(m==='agentDetail'){
      let a=s.agents.find(x=>x.id===s.activeAgent);
      if(!a)return null;
      title=a.name+' · Activity';
      sub=a.role+' · '+a.model;
      body=<Fragment>
        {this.renderAgentCard(a)}
        <div className="activity-timeline">
          {[
            ['circle-check','Context initialized','10:24:11'],
            ['file-text','Task assigned: '+a.task,'10:24:16'],
            ['activity',a.status==='done'?'Agent run completed':'Agent state: '+a.status,'10:26:02']
          ].map(([ic,t,time])=><div key={t}><Icon name={ic} size={16}/><span>{t}</span><small>{time}</small></div>)}
        </div>
      </Fragment>;
      actions=<Btn label="Close" onClick={close}/>
    }
    else if(m==='taskDetail'){
      let t=s.tasks.find(x=>x.id===s.selectedTask);
      if(!t)return null;
      title=t.title;
      sub='Task details';
      body=<div className="task-detail">
        <Status status={t.status}/>
        <p>{t.detail}</p>
        <div className="detail-row"><span>Assigned agent</span><strong>{t.agent}</strong></div>
        <div className="detail-row">
          <span>Session</span>
          <strong>{s.sessions.find(x=>x.id===t.session)?.title||'Unassigned'}</strong>
        </div>
        <p className="muted">Task events and statuses are simulated.</p>
      </div>;
      actions=<Fragment>
        <Btn label="Close" onClick={close}/>
        {t.session&&<Btn label="Open session" icon="external" onClick={()=>{
          close();
          this.selectSession(t.session)
        }}/>}
        {t.status!=='done'&&<Btn
          kind="primary"
          label={t.status==='running'?'Pause':'Mark complete'}
          onClick={()=>{
            this.updateTask(t.id,t.status==='running'?'paused':'done');
            close()
          }}
        />}
      </Fragment>
    }
    else if(m==='notifications'){
      title='Notifications';
      sub='Workspace events';
      body=<div className="notification-list">
        {[
          ['shield','Approval requested','Builder proposed 3 file changes','s1'],
          ['circle-check','Architecture plan ready','Architect completed the checkout plan','s1'],
          ['activity','Dashboard agent running','EStudy · Student learning dashboard','s4']
        ].map(([ic,t,d,id])=><button key={t} onClick={()=>{
          close();
          this.selectSession(id)
        }}>
          <span className="agent-symbol blue"><Icon name={ic}/></span>
          <span><strong>{t}</strong><small>{d}</small></span>
          <Icon name="chevron-right"/>
        </button>)}
      </div>
    }
    else if(m==='shortcuts'){
      title='Keyboard shortcuts';
      body=this.shortcutList()
    }
    else {
      title='About Aster';
      body=<Fragment>
        <div className="about-brand">
          <Logo size={44}/>
          <div><h2>Aster</h2><p>Personal agent workspace · v0.3.3</p></div>
        </div>
        <p>A design prototype for an agent-first desktop IDE and multi-agent orchestrator. Every tool, process and project is simulated, with no access to real machine resources.</p>
      </Fragment>
    }
    return <div className="modal-overlay" onMouseDown={e=>{
      if(e.target===e.currentTarget)close()
    }}>
      <section
        className={'modal '+(wide?'wide-modal':'')}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-header">
          <div><h2>{title}</h2>{sub&&<p>{sub}</p>}</div>
          <Btn icon="x" title="Close dialog" onClick={close}/>
        </div>
        <div className="modal-body">{body}</div>
        {actions&&<div className="modal-actions">{actions}</div>}
      </section>
    </div>
  }
  renderStatusbar(){
    const s=this.state,p=this.project();
    return <footer className="statusbar">
      <button onClick={()=>this.openModal('project')}>
        <Icon name="monitor" size={13}/>
        <span>Local</span>
      </button>
      <span className="status-divider"/>
      <button onClick={()=>this.openView('review')}><Icon name="git-branch" size={13}/>{p.branch}</button>
      <button title="Show problems" onClick={()=>{
        this.setState({terminal:true,termTab:'problems',workbench:true})
      }}><Icon name="circle" size={12}/> 0 <Icon name="alert" size={12}/> 0</button>
      <div className="spacer"/>
      {!s.workbench&&<button
        title="Open terminal (Ctrl / Cmd Alt 6)"
        aria-label="Open terminal"
        onClick={this.openTerminal}
      >
        <Icon name="terminal" size={14}/>
      </button>}
      <button onClick={()=>this.navigate('orchestrator')}><Dot status="running"/>{s.agents.filter(a=>a.status==='running').length} agents running</button>
      <button onClick={()=>this.navigate('tasks')}><Icon name="list-check" size={13}/>{s.tasks.filter(t=>t.status==='running').length} tasks</button>
      <span className="status-divider"/>
      <button onClick={()=>this.openModal('about')}><Icon name="shield" size={12}/> Simulation</button>
      <button onClick={()=>this.openModal('notifications')} title="Notifications">
        <Icon name="bell" size={13}/>
      </button>
    </footer>
  }
  render(){
    const s=this.state;
    return <div className={'app theme-'+s.theme+' density-'+s.density+' tabs-'+s.tabStyle+' material-'+s.material} style={{'--glass-opacity':s.glassOpacity+'%'}}>
      <a className="skip-link" href="#main-area">Skip to workspace</a>
      {this.renderTitle()}
      <div className="app-body">
        <div
          className={"navigation-shell "+(s.sidebar?"expanded":"collapsed")}
          style={{"--sidebar-width":s.sideWidth+"px"}}
          onTransitionEnd={e=>{
            if(e.target===e.currentTarget)this.revealSelectedTabs()
          }}
        >
          <div className="navigation-expanded" aria-hidden={!s.sidebar} inert={s.sidebar?undefined:""}>
            {this.renderSidebar()}
          </div>
          <div className="navigation-collapsed" aria-hidden={s.sidebar} inert={s.sidebar?"":undefined}>
            {this.renderRail()}
          </div>
        </div>
        <main id="main-area" className={'main-area view-'+s.view} ref={el=>this.main=el}>
          <div
            className={'primary-pane '+(s.workbench&&s.layout==='workbench'?'primary-hidden':s.workbench?'primary-split':'primary-full')}
            style={{'--primary-width':s.chatWidth+'%'}}
            aria-hidden={s.workbench&&s.layout==='workbench'}
            inert={s.workbench&&s.layout==='workbench'?'':undefined}
            onTransitionEnd={e=>{
              if(e.target===e.currentTarget)this.revealSelectedTabs()
            }}
          >
            <div className="primary-content" key={s.view}>
              {s.view==='workspace'?this.renderChat():s.view==='home'?this.renderHome():s.view==='orchestrator'?this.renderOverview():s.view==='tasks'?this.renderTasks():s.view==='automations'?this.renderAutomations():s.view==='plugins'?this.renderPlugins():this.renderSettings()}
            </div>
            {s.workbench&&s.layout!=='workbench'&&<div
              className="resize-handle vertical primary-resize"
              title="Resize session area"
              onMouseDown={e=>this.startDrag('chat',e)}
            />}
          </div>
          {this.renderWorkbench()}
        </main>
      </div>
      {this.renderStatusbar()}
      {this.renderModal()}
      {s.toast&&<div className="toast" role="status">
        <span className="toast-icon"><Icon name="info" size={18}/></span>
        <span>{s.toast}</span>
        <Btn icon="x" title="Dismiss" onClick={()=>this.setState({toast:''})}/>
      </div>}
    </div>
  }
}
const ShellApp = window.AsterShell.createApp(App, {Icon, Btn});
ReactDOM.render(<ShellApp/>, document.getElementById('root'));
