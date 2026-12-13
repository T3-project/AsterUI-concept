/* Application Shell concept — layout presets only, no agent-mode or execution changes. */
(function () {
  'use strict';

  const h = React.createElement;
  const tools = [
    ['editor','code','Editor'], ['review','git-diff','Review'],
    ['browser','globe','Browser'], ['desktop','monitor','Desktop'],
    ['agents','bot','Agents'], ['plan','file-text','Artifacts'],
    ['research','search','Research'], ['canvas','layers','Canvas'], ['office','file-text','Office']
  ];
  const extensions = [
    ['canvas','layers','Aster Canvas','Visual thinking and whiteboards'],
    ['documents','file-text','Aster Documents','Document workspace'],
    ['sheets','layout','Aster Spreadsheets','Tables and data'],
    ['slides','monitor','Aster Slides','Presentation workspace'],
    ['pdf','file','Aster PDF','Read and annotate PDFs']
  ];
  const officeTypes = [['documents','Documents'],['sheets','Spreadsheets'],['slides','Slides'],['pdf','PDF']];
  const layouts = [
    {id:'assistant',label:'Assistant',icon:'chat',desc:'Ask, discuss and brainstorm',tab:'editor',tabs:['editor','browser'],sidebar:true,workbench:false,dock:false,side:'left',width:46},
    {id:'dev',label:'Dev',icon:'code',desc:'Code, preview and observe with an AI copilot',tab:'editor',tabs:['editor','review','browser','desktop'],sidebar:true,workbench:true,dock:true,side:'left',width:35},
    {id:'orches',label:'Orches',icon:'bot',desc:'Coordinate parallel agents',tab:'agents',tabs:['agents','plan','review'],sidebar:true,workbench:true,dock:false,side:'left',width:35},
    {id:'research',label:'Research',icon:'search',desc:'Explore sources and synthesize',tab:'research',tabs:['research','browser','plan'],sidebar:true,workbench:true,dock:false,side:'left',width:35},
    {id:'canvas',label:'Canvas',icon:'layers',desc:'Visual thinking · extension',tab:'canvas',tabs:['canvas','browser'],sidebar:false,workbench:true,dock:false,side:'right',width:32,extension:true},
    {id:'office',label:'Office',icon:'file-text',desc:'Document workspace · extension',tab:'office',tabs:['office','plan'],sidebar:false,workbench:true,dock:false,side:'right',width:32,extension:true}
  ];
  const lookup = id => tools.find(t=>t[0]===id) || tools[0];
  const preset = id => layouts.find(l=>l.id===id) || layouts[0];
  const snapshotKeys = ['sidebar','sidebarHidden','workbench','terminal','termMaximized','layout','sessionSide','chatWidth','sideWidth','termHeight','tab','toolTabs','splitTab','statusVisible','toolInspector','explorerVisible','changesVisible','explorerWidth'];
  const available = (id,enabled) => id==='canvas' ? !!enabled.canvas : id==='office' ? officeTypes.some(([t])=>enabled[t]) : true;
  const sessionShown = s => !(s.workbench && s.layout==='workbench');
  const isWorkPage = s => s.view==='home'||s.view==='workspace';
  const locationOf = s => ({view:s.view,nav:s.nav,session:s.session,project:s.project});
  const sameLocation = (a,b) => a&&b&&['view','nav','session','project'].every(k=>a[k]===b[k]);
  const pageNames = {orchestrator:'Agent manager',tasks:'Task queue',automations:'Automations',plugins:'Extensions & tools',settings:'Settings'};

  const sources = [
    ['Design brief','Project brief · 3 min read','Aster is a shared workspace for AI-assisted work. The shell should keep context and tools close at hand without forcing every panel to stay visible.'],
    ['Interface notes','Local notes · 5 min read','Keep the navigation familiar. Separate the conversation from the tool surface. Allow task-specific arrangements without creating a new session.'],
    ['Review checklist','Reference · 4 min read','Check discoverability, panel resizing, keyboard access, reading comfort and consistent tab behavior across layouts.']
  ];

  function initialLayout(id, s) {
    const p = preset(id);
    return {
      sidebar: p.sidebar, sidebarHidden:false, workbench:p.workbench, terminal:p.dock,
      termMaximized:false, layout:'split', sessionSide:p.side, chatWidth:p.width,
      tab:p.tab, toolTabs:p.tabs.slice(), splitTab:null, shellMax:null, shellRestore:null,
      statusVisible:true, toolInspector:true, explorerVisible:true, changesVisible:true,
      sideWidth:s.sideWidth, termHeight:s.termHeight, explorerWidth:s.explorerWidth
    };
  }

  window.AsterShell = {
    createApp(Base, {Icon, Btn}) {
      const icon = (name, size=16) => h(Icon, {name, size});
      const button = (label, glyph, onClick, extra={}) => h('button', {
        type:'button', title:label, 'aria-label':label, onClick, ...extra
      }, icon(glyph), extra.children);
      const childList = el => Array.isArray(el.props.children) ? el.props.children : [el.props.children];

      return class WorkspaceShell extends Base {
        constructor(props) {
          super(props);
          this.state = {
            ...this.state,
            ...initialLayout('assistant', this.state),
            workspaceLayout:'assistant',
            enabledExtensions:Object.fromEntries(extensions.map(([id])=>[id,false])),
            desktopObserving:false,desktopTarget:'Checkout preview',
            shellMenuAnchor:null,shellMax:null,shellRestore:null,
            researchSource:0,
            researchNotes:'The workspace should adapt to the task, not force the task into a fixed layout.',
            canvasNotes:[
              {id:'n1',title:'Goal',text:'A unified AI workspace',color:'gold'},
              {id:'n2',title:'Idea',text:'Eight layouts, one session',color:'blue'},
              {id:'n3',title:'Principle',text:'Keep people in control',color:'green'}
            ],
            activeNote:'n1',
            officeType:'documents',
            officeText:'Aster — workspace design brief\n\nAster brings conversations, AI agents and work tools into a single workspace. Each layout prioritizes the task at hand while preserving the current session.\n\nDesign goals\n• A consistent application shell\n• Flexible, task-oriented panels\n• Clear human control',
            sheetRows:[['Item','Status','Owner'],['Application shell','Review','Design'],['Layout presets','Draft','Product'],['Navigation','Review','Design']],
            slideIndex:0
          };
          this.state.shellHistory=[locationOf(this.state)];
          this.state.shellHistoryIndex=0;
          this.layoutViews = {};
          const baseDrag = this.startDrag;
          this.startDrag = (type,e) => {
            if(type !== 'chat' || this.state.sessionSide !== 'right') return baseDrag(type,e);
            e.preventDefault();
            const start = e.clientX, width = this.state.chatWidth;
            document.body.classList.add('aster-resizing');
            document.body.style.cursor = 'col-resize';
            const move = ev => this.setState({chatWidth:Math.max(28,Math.min(68,width-(ev.clientX-start)/Math.max(1,this.main.clientWidth)*100))});
            const up = () => {
              document.body.classList.remove('aster-resizing');
              document.body.style.cursor = '';
              document.removeEventListener('mousemove',move);
              document.removeEventListener('mouseup',up);
            };
            document.addEventListener('mousemove',move);
            document.addEventListener('mouseup',up);
          };
          this.toggleSidebar = () => this.setState(s=>({sidebar:s.sidebarHidden?true:!s.sidebar,sidebarHidden:false,menu:null,sessionMenu:null}));
          this.openView = tab => {
            if(!this.availableTools().some(t=>t[0]===tab))return;
            this.setState(s=>({tab,workbench:true,termMaximized:false,menu:null,
              ...(!isWorkPage(s)?{view:s.session?'workspace':'home',nav:'sessions'}:{}),
              ...(s.shellMax==='session'?{shellMax:null,shellRestore:null,layout:'split'}:{}),
              splitTab:s.splitTab===tab?null:s.splitTab,toolTabs:s.toolTabs.includes(tab)?s.toolTabs:[...s.toolTabs,tab]}));
          };
          this.closePrimary=()=>this.setPanel('session',false);
          this.showPrimary=()=>this.setPanel('session',true);
          this.toggleWorkbench=()=>this.setPanel('workbench',!isWorkPage(this.state)||!this.state.workbench);
          this.toggleWorkbenchMax=()=>this.maximizePanel('workbench');
          this.toggleTerminal=()=>this.setDock(!(isWorkPage(this.state)&&this.state.workbench&&this.state.terminal));
          this.openTerminal=()=>this.setDock(true);
          this.closeTerminal=()=>this.setDock(false);
          const baseModal=this.openModal;
          this.openModal=(modal,extra={})=>baseModal(modal,{shellFileTarget:null,...extra});
          // Management pages cover the workspace without destroying its layout.
          this.togglePreferences=()=>this.setState(s=>{
            if(s.view==='settings')return {view:this.beforePreferences||(s.session?'workspace':'home'),nav:this.beforePreferencesNav||'sessions',menu:null};
            this.beforePreferences=s.view;this.beforePreferencesNav=s.nav;
            return {view:'settings',nav:'settings',menu:null};
          });
          // Explicit session navigation reveals a hidden conversation.
          for(const name of ['newSession','selectSession','selectProject','navigate']){
            const action=this[name];
            this[name]=(...args)=>{
              action(...args);
              if(name==='navigate'&&args[0]!=='sessions')return;
              this.setState(s=>!sessionShown(s)||s.shellMax==='workbench'?{layout:'split',shellMax:null,shellRestore:null}:null);
            };
          }
          for(const name of ['openFile','openReviewFile','showExplorer']){
            const action=this[name];
            this[name]=(...args)=>{
              if(name==='openFile'&&this.state.modal==='file'&&this.state.shellFileTarget==='secondary'&&this.state.splitTab==='editor'){
                const file=args[0];
                this.setState(s=>({file,fileTabs:s.fileTabs.includes(file)?s.fileTabs:[...s.fileTabs,file],
                  editMode:false,modal:null,menu:null,shellFileTarget:null,termMaximized:false}));
                return;
              }
              action(...args);
              this.setState(s=>({...(s.shellMax==='session'?{layout:'split',shellMax:null,shellRestore:null}:{}),
                ...(!isWorkPage(s)?{view:s.session?'workspace':'home',nav:'sessions'}:{}),
                toolTabs:s.toolTabs.includes(s.tab)?s.toolTabs:[...s.toolTabs,s.tab]}));
            };
          }
        }

        availableTools(s=this.state){return tools.filter(([id])=>available(id,s.enabledExtensions));}
        availableLayouts(s=this.state){return layouts.filter(l=>!l.extension||available(l.id,s.enabledExtensions));}

        setPanel(panel,visible){
          this.setState(s=>{
            if(panel==='session')return visible?{layout:'split',shellMax:null,shellRestore:null,menu:null}:
              {workbench:true,layout:'workbench',shellMax:null,shellRestore:null,menu:null};
            return {workbench:visible,layout:visible&&!sessionShown(s)?'workbench':'split',shellMax:null,shellRestore:null,menu:null,
              ...(visible&&!isWorkPage(s)?{view:s.session?'workspace':'home',nav:'sessions'}:{})};
          });
        }

        setDock(visible){
          this.setState(s=>({terminal:visible,termMaximized:false,menu:null,
            ...(visible?{workbench:true,...(!isWorkPage(s)?{view:s.session?'workspace':'home',nav:'sessions'}:{}),...(s.shellMax==='session'?{layout:'split',shellMax:null,shellRestore:null}:{})}:{})}));
        }

        maximizePanel(panel){
          this.setState(s=>{
            if(s.shellMax===panel)return {...s.shellRestore,shellMax:null,shellRestore:null,menu:null};
            if((panel==='session'&&!s.workbench)||(panel==='workbench'&&!sessionShown(s)))return null;
            return {shellMax:panel,shellRestore:{workbench:s.workbench,layout:s.layout,chatWidth:s.chatWidth},menu:null,
              ...(panel==='session'?{workbench:false,layout:'split'}:{workbench:true,layout:'workbench'})};
          });
        }

        setExtension(id,enabled){
          this.setState(s=>{
            const next={...s.enabledExtensions,[id]:enabled};
            const usable=t=>available(t,next);
            const clean=view=>{
              const toolTabs=view.toolTabs.filter(usable);
              const tab=toolTabs.includes(view.tab)?view.tab:(toolTabs[0]||null);
              return {...view,tab,toolTabs,splitTab:view.splitTab&&usable(view.splitTab)&&view.splitTab!==tab?view.splitTab:null};
            };
            for(const key of Object.keys(this.layoutViews)){
              if(!available(key,next))delete this.layoutViews[key];
              else this.layoutViews[key]=clean(this.layoutViews[key]);
            }
            const view=clean(s), officeType=next[s.officeType]?s.officeType:(officeTypes.find(([t])=>next[t])||officeTypes[0])[0];
            const layoutDisabled=!available(s.workspaceLayout,next);
            return {enabledExtensions:next,officeType,tab:view.tab,toolTabs:view.toolTabs,splitTab:view.splitTab,
              ...(layoutDisabled?{workspaceLayout:'assistant',workbench:false,layout:'split',shellMax:null,shellRestore:null,sessionSide:'left',sidebar:true,sidebarHidden:false,terminal:false,termMaximized:false}:{})};
          });
        }

        openExtensions(){this.navigate('plugins');}
        renderWorkbenchControls(){return null;}

        openShellMenu(name,event,detail=null){
          if(event.type==='contextmenu')event.preventDefault();
          const r=event.type==='contextmenu'?{left:event.clientX,right:event.clientX,top:event.clientY,bottom:event.clientY}:event.currentTarget.getBoundingClientRect();
          this.setState(s=>({menu:s.menu===name&&event.type!=='contextmenu'?null:name,
            shellMenuAnchor:{left:r.left,right:r.right,top:r.top,bottom:r.bottom,detail}}));
        }

        shellMenuButton(name,glyph,label){
          return h('button',{type:'button',className:'btn shell-control '+(this.state.menu===name?'selected':''),
            title:label,'aria-label':label,'aria-expanded':this.state.menu===name,
            onClick:e=>this.openShellMenu(name,e)},icon(glyph,16));
        }

        componentDidUpdate(prev,old){
          super.componentDidUpdate(prev,old);
          const s=this.state;
          if(s.tab&&s.tab!==old.tab&&!s.toolTabs.includes(s.tab)&&available(s.tab,s.enabledExtensions))this.setState({toolTabs:[...s.toolTabs,s.tab]});
          if(['splitTab','reviewFile','browserUrl','desktopTarget','researchSource','officeType','artifact','enabledExtensions','view'].some(k=>s[k]!==old[k]))this.revealSelectedTabs();
          if(!sameLocation(locationOf(s),locationOf(old)))this.recordNavigation();
        }

        recordNavigation(){
          this.setState(s=>{
            const location=locationOf(s);
            if(sameLocation(s.shellHistory[s.shellHistoryIndex],location))return null;
            const history=[...s.shellHistory.slice(0,s.shellHistoryIndex+1),location].slice(-80);
            return {shellHistory:history,shellHistoryIndex:history.length-1};
          });
        }

        goNavigation(delta){
          this.setState(s=>{
            const index=s.shellHistoryIndex+delta,target=s.shellHistory[index];
            if(!target)return null;
            const session=target.session&&s.sessions.find(x=>x.id===target.session);
            const location={...target,session:session?session.id:null};
            if(location.view==='workspace'&&!session)location.view='home';
            const changed=s.session!==location.session||s.project!==location.project;
            const saved=s.session&&changed?{...s.sessionViews,[s.session]:this.captureSessionView(s)}:s.sessionViews;
            const context=changed?(saved[location.session]||this.defaultSessionView(location.project)):{};
            return {...context,...location,sessionViews:saved,shellHistoryIndex:index,menu:null,sessionMenu:null,
              ...(session?{sessionTabs:s.sessionTabs.includes(session.id)?s.sessionTabs:[...s.sessionTabs,session.id]}:{})};
          });
        }

        chooseLayout(id,reset=false){
          const s=this.state;
          if(!this.availableLayouts().some(l=>l.id===id))return;
          if(!reset&&id===s.workspaceLayout)return this.setState({menu:null});
          if(!reset){
            const normal=s.shellRestore?{...s,...s.shellRestore}:s;
            this.layoutViews[s.workspaceLayout]=Object.fromEntries(snapshotKeys.map(k=>[k,normal[k]]));
          }
          const next=(!reset&&this.layoutViews[id])||initialLayout(id,s);
          if(reset)delete this.layoutViews[id];
          this.setState({...next,workspaceLayout:id,menu:null,shellMax:null,shellRestore:null,
            ...(s.view==='home'||s.view==='workspace'?{}:{view:s.session?'workspace':'home',nav:'sessions'})});
        }

        renderViewSwitcher(){
          const s=this.state,p=preset(s.workspaceLayout);
          return h('div',{className:'menu-wrap shell-layout-picker'},
            h('button',{className:'shell-layout-button',type:'button',title:'Switch workspace layout',
              'aria-label':'Switch workspace layout','aria-expanded':s.menu==='workspace-layout',
              onClick:e=>this.openShellMenu('workspace-layout',e)},icon(p.icon),h('span',null,p.label),icon('chevron-down',13)));
        }

        layoutItems(){
          const s=this.state;
          return [
            ...[['expanded','Expanded sidebar'],['compact','Compact sidebar'],['hidden','Hidden sidebar']].map(([id,label])=>({
              label,icon:'sidebar',checked:id===(s.sidebarHidden?'hidden':s.sidebar?'expanded':'compact'),
              action:()=>this.setState({sidebar:id==='expanded',sidebarHidden:id==='hidden'})})),
            {divider:true},
            {label:'Session on left',icon:'sidebar',checked:s.sessionSide==='left',action:()=>this.setState({sessionSide:'left'})},
            {label:'Session on right',icon:'panel-right',checked:s.sessionSide==='right',action:()=>this.setState({sessionSide:'right'})},
            {label:'Status bar',icon:'layout',checked:s.statusVisible,action:()=>this.setState({statusVisible:!s.statusVisible})},
            {divider:true},
            {label:'Default density',icon:'layout',checked:s.density==='default',action:()=>this.setState({density:'default'})},
            {label:'Compact density',icon:'layout',checked:s.density==='compact',action:()=>this.setState({density:'compact'})},
            {label:'Connected tabs',icon:'panel-right',checked:s.tabStyle==='connected',action:()=>this.setState({tabStyle:'connected'})},
            {label:'Pill tabs',icon:'square',checked:s.tabStyle==='pill',action:()=>this.setState({tabStyle:'pill'})},
            {label:'Glass surfaces',icon:'layers',checked:s.material==='glass',action:()=>this.setState({material:'glass'})},
            {label:'Solid surfaces',icon:'square',checked:s.material==='solid',action:()=>this.setState({material:'solid'})},
            {divider:true},{label:'Reset current layout',icon:'refresh',action:()=>this.chooseLayout(s.workspaceLayout,true)}
          ];
        }

        workbenchParts(){
          const s=this.state,maximized=s.terminal&&s.termMaximized;
          const current=s.toolTabs.includes(s.tab)&&available(s.tab,s.enabledExtensions);
          const primary=!maximized&&current?this.prepareTool(s.tab):null;
          const secondary=primary&&s.splitTab&&s.splitTab!==s.tab&&available(s.splitTab,s.enabledExtensions)
            ?this.prepareTool(s.splitTab):null;
          return {primary,secondary,maximized};
        }

        renderTitle(){
          const s=this.state,work=isWorkPage(s),showWorkbench=work&&s.workbench;
          const showSession=work&&sessionShown(s)&&(s.view==='workspace'||showWorkbench);
          const base=super.renderTitle();
          const brand=childList(base).find(n=>n?.props?.className?.includes('brand-toggle'));
          const mark=brand&&childList(childList(brand)[0])[0];
          const parts=showWorkbench?this.titleWorkbenchParts:null;
          const leading=h('div',{className:'shell-title-leading',role:'group','aria-label':'Application navigation'},
            h('div',{className:'menu-wrap'},h('button',{type:'button',className:'shell-app-menu',title:'Aster menu','aria-label':'Aster menu',
              'aria-haspopup':'menu','aria-expanded':s.menu==='app-menu',onClick:e=>this.openShellMenu('app-menu',e)},mark||icon('aster',20),icon('chevron-down',11))),
            h(Btn,{icon:'sidebar',title:'Toggle sidebar (Ctrl / Cmd B)',active:!s.sidebarHidden&&s.sidebar,onClick:this.toggleSidebar}),
            h(Btn,{icon:'arrow-left',title:'Back',className:'shell-history-control',disabled:s.shellHistoryIndex===0,onClick:()=>this.goNavigation(-1)}),
            h(Btn,{icon:'arrow-right',title:'Forward',className:'shell-history-control',disabled:s.shellHistoryIndex>=s.shellHistory.length-1,onClick:()=>this.goNavigation(1)}),
            h(Btn,{icon:'search',title:'Search commands (Ctrl / Cmd K)',onClick:()=>this.openModal('command')}));
          const session=showSession?h('div',{className:'shell-title-session'},
            h('button',{type:'button',className:'shell-title-project',title:this.project().name+' · '+this.project().branch+' · Switch project',
              'aria-label':'Switch project',onClick:()=>this.openModal('project')},icon('folder',14),h('span',null,this.project().name)),
            this.renderSessionTabs(s.view==='home')):null;
          const workbench=showWorkbench?h('div',{className:'shell-title-workbench'},this.renderUnifiedHeader(parts.primary,parts.secondary)):null;
          return h('header',{className:'titlebar shell-adaptive-titlebar'+(showWorkbench&&showSession?' title-split':'')},
            leading,
            h('div',{className:'shell-title-context'+(s.sessionSide==='right'?' title-session-right':''),style:{'--title-session-share':s.chatWidth}},
              session,workbench,
              !session&&!workbench&&h('div',{className:'shell-title-page-context'},work?null:pageNames[s.view]||'Aster')),
            h('div',{className:'title-actions shell-title-actions',role:'group','aria-label':'Workspace controls'},
              h(Btn,{icon:'panel-right',title:showWorkbench?'Hide workbench':'Show workbench',active:showWorkbench,onClick:this.toggleWorkbench}),
              h('div',{className:'menu-wrap'},this.shellMenuButton('layout-options','sliders','Customize layout'))));
        }

        renderSessionTabs(home=false){
          const s=this.state,p=this.project(),visible=this.projectSessionTabs();
          return h('div',{className:'session-tabbar shell-session-bar'},
            h('div',{className:'session-tabs',tabIndex:0,role:'tablist','aria-label':p.name+' sessions'},
              ...visible.map(x=>{
                const pinned=s.pinnedSessions.includes(x.id),active=x.id===s.session&&!home;
                return h('div',{key:x.id,className:'session-tab '+(active?'active ':'')+(pinned?'pinned':''),
                  onContextMenu:e=>this.openShellMenu('shell-session-context',e,x.id)},
                  h('button',{role:'tab','aria-selected':active,title:x.title+' · '+x.status,onClick:()=>this.selectSession(x.id)},
                    h('span',{className:'shell-session-dot '+x.status,'aria-hidden':true}),h('span',null,x.title)),
                  pinned?h('span',{className:'shell-close-spacer','aria-hidden':true}):
                    button('Close session tab: '+x.title,'x',()=>this.closeSessionTab(x.id),{className:'tab-close'}));
              }),
              (home||!s.session)&&h('div',{className:'session-tab draft-tab active'},
                h('button',{role:'tab','aria-selected':true,title:'New session draft',onClick:()=>{}},icon('chat',14),h('span',null,'New session')))),
            h('div',{className:'session-tab-actions shell-panel-controls'},
              h(Btn,{icon:'plus',title:'New session in this project',onClick:this.newSession}),
              h('div',{className:'menu-wrap'},this.shellMenuButton('shell-session','more','Session actions')),
              h(Btn,{icon:s.shellMax==='session'?'restore':'maximize',title:s.shellMax==='session'?'Restore session layout':'Maximize session',className:'shell-title-panel-max',
                disabled:!s.workbench&&s.shellMax!=='session',onClick:()=>this.maximizePanel('session')})));
        }

        renderChat(){
          const chat=super.renderChat();
          // Move all session chrome to the title bar, leaving the content island intact.
          return React.cloneElement(chat,{},...childList(chat).filter(c=>!c||!c.props||
            !['session-tabbar shell-session-bar','chat-header session-context-header'].includes(c.props.className)));
        }

        renderHome(){
          const home=super.renderHome();
          return React.cloneElement(home,{},...childList(home).filter(c=>!c||!c.props||
            !['session-tabbar shell-session-bar','home-top'].includes(c.props.className)));
        }

        closeTool(id){
          this.setState(s=>{
            const tabs=s.toolTabs.filter(t=>t!==id);
            const tab=s.tab===id?(tabs[Math.max(0,s.toolTabs.indexOf(id)-1)]||null):s.tab;
            return {toolTabs:tabs,tab,splitTab:!tab||s.splitTab===id||s.splitTab===tab?null:s.splitTab,menu:null};
          });
        }

        // Tool selection and content selection share a single horizontal row.
        // Reuse the Editor's actual file tab elements rather than creating a
        // second copy of the file state or introducing another tab bar.
        prepareTool(id) {
          const tree=this.renderTool(id);
          const children=childList(tree);
          const originalFileBar=id==='editor' && children.find(n=>n&&n.props&&n.props.className==='file-tabbar');
          const originalTabs=originalFileBar && childList(originalFileBar).find(n=>n&&n.props&&n.props.className==='file-tabs');
          let body=React.cloneElement(tree,{},...children.filter(n=>!n||!n.props||
            !(id==='editor'&&n.props.className==='file-tabbar')&&
            !(id==='office'&&n.props.className==='shell-office-types')&&
            !(id==='browser'&&n.props.className==='browser-notice')));
          if(id==='browser'){
            // Keep context attachment and the simulation disclosure without
            // dedicating a whole third row to the old notice.
            const toolbar=childList(body).find(n=>n&&n.props&&n.props.className==='browser-toolbar');
            if(toolbar){
              const attach=h(Btn,{icon:'at-sign',title:'Attach simulated browser preview context',
                onClick:()=>{this.setState(s=>({context:[...s.context,'Browser: '+s.browserUrl]}));this.toast('Browser context attached');}});
              body=React.cloneElement(body,{},...childList(body).map(n=>n===toolbar?
                React.cloneElement(toolbar,{},...childList(toolbar),attach,
                  h('span',{className:'shell-browser-mock',title:'Offline simulated browser preview'},icon('info',13))):n));
            }
          }
          return {id,body,tabs:originalTabs||this.contentTabs(id)};
        }

        contentTabs(id){
          const s=this.state;
          let items=[];
          const select=(key,value)=>()=>this.setState({[key]:value,termMaximized:false});
          if(id==='review'){
            const files=this.currentFiles().filter(f=>f.change);
            const current=files.find(f=>f.name===s.reviewFile)||files[0];
            items=files.map(f=>({id:f.name,label:f.name,glyph:'git-diff',active:current===f,action:select('reviewFile',f.name)}));
          }else if(id==='browser'){
            items=[{id:'preview',label:s.browserUrl||'Browser preview',glyph:'globe',active:true}];
          }else if(id==='desktop'){
            items=['Checkout preview','Design review','Document window'].map(t=>({id:t,label:t,glyph:'monitor',active:s.desktopTarget===t,action:select('desktopTarget',t)}));
          }else if(id==='research'){
            items=sources.map(([title],i)=>({id:i,label:title,glyph:'file-text',active:s.researchSource===i,action:select('researchSource',i)}));
          }else if(id==='office'){
            items=officeTypes.filter(([key])=>s.enabledExtensions[key]).map(([key,label])=>({id:key,label,glyph:'file-text',active:s.officeType===key,action:select('officeType',key)}));
          }else if(id==='plan'){
            items=[['plan','Implementation plan'],['walkthrough','Walkthrough'],['test','Test report']].map(([key,label])=>({id:key,label,glyph:'file-text',active:s.artifact===key,action:select('artifact',key)}));
          }else if(id==='agents'){
            items=[{id:'agents',label:'Session agents',glyph:'bot',active:true}];
          }else if(id==='canvas'){
            items=[{id:'board',label:'Workspace ideas',glyph:'layers',active:true}];
          }
          return h('div',{className:'file-tabs shell-content-tabs',tabIndex:0,role:'tablist','aria-label':lookup(id)[2]+' contents'},
            ...items.map(item=>h('div',{key:item.id,className:'file-tab shell-content-tab '+(item.active?'active':'')},
              item.action
                ?h('button',{type:'button',role:'tab','aria-selected':item.active,title:item.label,onClick:item.action},icon(item.glyph,14),h('span',null,item.label))
                :h('span',{className:'shell-single-content',title:item.label},icon(item.glyph,14),h('span',null,item.label)))));
        }

        toolSelector(id,secondary=false){
          const name=secondary?'shell-secondary-tools':'shell-tools';
          const [,glyph,label]=id?lookup(id):['','plus','Tools'];
          return h('div',{className:'menu-wrap shell-tool-selector-wrap'},
            h('button',{type:'button',className:'shell-tool-selector',title:(secondary?'Secondary tool: ':'Workbench tool: ')+label,
              'aria-label':secondary?'Switch secondary tool':'Switch workbench tool',
              'aria-haspopup':'menu','aria-expanded':this.state.menu===name,
              onClick:e=>this.openShellMenu(name,e)},icon(glyph,15),
              h('span',{className:'shell-tool-selector-label'},label),icon('chevron-down',12)));
        }

        toggleSplit(){
          const s=this.state;
          if(!s.tab)return;
          this.setState({termMaximized:false,splitTab:s.splitTab?null:
            (s.toolTabs.find(id=>id!==s.tab&&available(id,s.enabledExtensions))||(s.tab==='browser'?'editor':'browser'))});
        }

        renderUnifiedGroup(prepared,secondary=false){
          const id=prepared&&prepared.id;
          const isMaximized=this.state.terminal&&this.state.termMaximized;
          const tabs=prepared&&prepared.tabs;
          return h('div',{className:'file-tabbar shell-unified-group '+(secondary?'shell-unified-secondary':'shell-unified-primary')},
            this.toolSelector(id||(isMaximized&&!secondary?this.state.tab:null),secondary),
            tabs&&React.cloneElement(tabs,{key:id}),
            !tabs&&h('div',{className:'shell-unified-placeholder'},isMaximized?'Bottom dock maximized':'No tool open'),
            id==='editor'&&h(Btn,{icon:'plus',title:'Open file',onClick:()=>this.openModal('file',secondary?{shellFileTarget:'secondary'}:{shellFileTarget:null})}),
            secondary&&h(Btn,{icon:'x',title:'Close secondary tool',onClick:()=>this.setState({splitTab:null})}));
        }

        renderUnifiedHeader(primary,secondary){
          const s=this.state;
          const controls=h('div',{className:'shell-panel-controls shell-unified-controls',role:'group','aria-label':'Workbench panel controls'},
            h(Btn,{icon:'layout',title:s.splitTab?'Close split view':'Split workbench',className:'shell-split-control shell-title-panel-max',active:!!s.splitTab,disabled:!s.tab,onClick:()=>this.toggleSplit()}),
            h('div',{className:'menu-wrap'},this.shellMenuButton('shell-workbench','more','Workbench actions')),
            h(Btn,{icon:s.shellMax==='workbench'?'restore':'maximize',title:s.shellMax==='workbench'?'Restore workbench layout':'Maximize workbench',className:'shell-title-panel-max',
              disabled:!sessionShown(s)&&s.shellMax!=='workbench',onClick:this.toggleWorkbenchMax}));
          return h('div',{className:'shell-tool-tabs-bar shell-unified-header'+(secondary?' shell-unified-split':'')},
            this.renderUnifiedGroup(primary),
            secondary?h('div',{className:'shell-unified-right'},this.renderUnifiedGroup(secondary,true),controls):controls);
        }

        mapTree(node,visit){
          if(Array.isArray(node))return node.map(n=>this.mapTree(n,visit));
          if(!node||!React.isValidElement(node))return node;
          const children=node.props.children;
          return visit(children===undefined?node:React.cloneElement(node,{},this.mapTree(children,visit)));
        }

        renderTool(id){
          if(!available(id,this.state.enabledExtensions))return this.renderEditor();
          if(id==='editor'||id==='review'){
            const tree=id==='editor'?this.renderEditor():this.renderReview(),key=id==='editor'?'explorerVisible':'changesVisible';
            return this.mapTree(tree,n=>n.props.className==='explorer-toggle'?React.cloneElement(n,{onClick:()=>this.setState(s=>({[key]:!s[key]}))}):n);
          }
          if(id==='browser')return this.renderBrowser();
          if(id==='desktop')return this.renderDesktop();
          if(id==='agents')return this.renderAgentPanel();
          if(id==='plan')return this.renderArtifact();
          if(id==='research')return this.renderResearch();
          if(id==='canvas')return this.renderCanvas();
          if(id==='office')return this.renderOffice();
          return this.renderEditor();
        }

        renderWorkbench(){
          const s=this.state;
          if(!isWorkPage(s))return null;
          const {primary,secondary,maximized}=this.titleWorkbenchParts||this.workbenchParts();
          const surface=!maximized&&h('div',{className:'tool-surface'},
            h('div',{className:'shell-tool-content '+(secondary?'shell-split':'')},
              h('div',{className:'workbench-content shell-tool-main',key:primary?primary.id:'empty'},
                primary?primary.body:h('div',{className:'shell-empty-tool'},icon('layout',32),h('strong',null,'Open a tool'),
                  h('p',{className:'muted'},'Choose a tool from the switcher above.'))),
              secondary&&h('section',{className:'shell-secondary-tool'},
                h('div',{className:'workbench-content',key:secondary.id},secondary.body))));
          return h('section',{className:'workbench shell-unified-workbench '+(s.workbench?'workbench-open':'workbench-hidden')+
              (maximized?' terminal-fullscreen':''),
            ref:el=>this.workbenchNode=el,'aria-hidden':!s.workbench,inert:s.workbench?undefined:'',
            onTransitionEnd:e=>{if(e.target===e.currentTarget)this.revealSelectedTabs();}},
            surface,this.renderTerminal());
        }

        renderTerminal(){
          const tree=super.renderTerminal(),s=this.state;
          return React.cloneElement(tree,{},...childList(tree).map(n=>{
            if(!n||!n.props||n.props.className!=='terminal-header')return n;
            const tabs=childList(n).find(x=>x&&x.props&&x.props.className==='terminal-tabs');
            return React.cloneElement(n,{},tabs,h('span',{className:'shell-terminal-name',title:s.activeTerm},s.activeTerm),
              h('div',{className:'menu-wrap'},this.shellMenuButton('shell-dock','more','Bottom dock actions')),
              h(Btn,{icon:s.termMaximized?'restore':'maximize',title:s.termMaximized?'Restore bottom dock':'Maximize bottom dock',onClick:this.toggleTerminalMaximized}),
              h(Btn,{icon:'x',title:'Close bottom dock',onClick:this.closeTerminal}));
          }));
        }

        sessionItems(id){
          const s=this.state,session=s.sessions.find(x=>x.id===id);
          const items=session?[
            {label:'Find in conversation',icon:'search',action:()=>{if(id!==s.session)this.selectSession(id);this.setState({chatSearch:true,sessionSearch:''});}},
            {label:'Rename session',icon:'edit',action:()=>this.openModal('rename',{newTitle:session.title,renameSession:id})},
            {label:s.pinnedSessions.includes(id)?'Unpin session tab':'Pin session tab',icon:'pin',action:()=>this.toggleSessionPin(id)},
            {label:'Close session tab',icon:'x',disabled:s.pinnedSessions.includes(id),action:()=>this.closeSessionTab(id)},
            {label:session.status==='paused'?'Resume session':'Pause session',icon:session.status==='paused'?'play':'pause',
              action:()=>this.setState(q=>({sessions:q.sessions.map(x=>x.id===id?{...x,status:x.status==='paused'?'running':'paused'}:x)}))},
            {divider:true}]:[];
          return items.concat(
            [{label:'Session agents · '+s.agents.filter(a=>a.session===s.session).length,icon:'bot',action:()=>this.openView('agents')},
             {label:s.shellMax==='session'?'Restore session layout':'Maximize session',icon:s.shellMax==='session'?'restore':'maximize',
              disabled:!s.workbench&&s.shellMax!=='session',action:()=>this.maximizePanel('session')},
             {label:'Hide session panel',icon:'x',disabled:!sessionShown(s),action:this.closePrimary},{divider:true}],
            s.sessions.filter(x=>x.project===s.project).map(x=>({label:x.title,icon:'chat',checked:x.id===s.session,action:()=>this.selectSession(x.id)})),
            [{divider:true},{label:'New session',icon:'plus',action:this.newSession}]);
        }

        titleContentItems(prepared,secondary=false){
          if(!prepared?.tabs)return [];
          const items=[];
          for(const tab of childList(prepared.tabs).flat()){
            if(!tab?.props)continue;
            const select=childList(tab).find(n=>n?.props?.role==='tab');
            if(!select)continue;
            items.push({label:(secondary?'Secondary · ':'')+select.props.title,icon:lookup(prepared.id)[1],checked:!!select.props['aria-selected'],action:select.props.onClick});
          }
          if(prepared.id==='editor')items.push({label:(secondary?'Secondary · ':'')+'Open file…',icon:'plus',
            action:()=>this.openModal('file',{shellFileTarget:secondary?'secondary':null})},
            {label:(secondary?'Secondary · ':'')+'Close selected file',icon:'x',disabled:!this.state.file,action:()=>this.closeFile(this.state.file)});
          return items;
        }

        floatingMenuItems(name,detail){
          const s=this.state;
          if(name==='app-menu')return [
            {label:'New session',icon:'plus',action:this.newSession},
            {label:'Open project',icon:'folder',action:()=>this.openModal('project')},
            {label:'Open file',icon:'file',action:()=>this.openModal('file')},
            {label:'Command palette · Ctrl K',icon:'search',action:()=>this.openModal('command')},
            {divider:true},{label:'Back',icon:'arrow-left',disabled:s.shellHistoryIndex===0,action:()=>this.goNavigation(-1)},
            {label:'Forward',icon:'arrow-right',disabled:s.shellHistoryIndex>=s.shellHistory.length-1,action:()=>this.goNavigation(1)},
            {divider:true},{label:'Sessions',icon:'chat',action:()=>this.navigate('sessions')},
            {label:'Agent manager',icon:'bot',action:()=>this.navigate('orchestrator')},
            {label:'New agent',icon:'plus',action:()=>this.openModal('agent')},
            {label:'Task queue',icon:'list-check',action:()=>this.navigate('tasks')},
            {label:'Automations',icon:'clock',action:()=>this.navigate('automations')},
            {label:'Extensions & tools',icon:'puzzle',action:()=>this.navigate('plugins')},
            {divider:true},{label:'Toggle sidebar · Ctrl B',icon:'sidebar',action:this.toggleSidebar},
            {label:'Toggle Explorer',icon:'panel-right',action:this.toggleExplorer},
            {label:'Toggle bottom dock · Ctrl backtick',icon:'terminal',action:this.toggleTerminal},
            {label:'Settings',icon:'settings',action:this.togglePreferences},
            {label:'Keyboard shortcuts',icon:'command',action:()=>this.openModal('shortcuts')},
            {label:'About Aster',icon:'info',action:()=>this.openModal('about')}];
          if(name==='layout-options')return [
            ...this.availableLayouts().map(l=>({label:l.label+' layout',icon:l.icon,checked:l.id===s.workspaceLayout,action:()=>this.chooseLayout(l.id)})),
            {divider:true},
            {label:'Session panel',icon:'chat',checked:sessionShown(s),disabled:!isWorkPage(s),action:()=>this.setPanel('session',!sessionShown(s))},
            {label:'Workbench',icon:'panel-right',checked:s.workbench,action:this.toggleWorkbench},
            {label:'Bottom dock',icon:'panel-bottom',checked:s.workbench&&s.terminal,action:this.toggleTerminal},
            {divider:true},...this.layoutItems()];
          if(name==='shell-tools'||name==='shell-secondary-tools'){
            const secondary=name==='shell-secondary-tools';
            const active=secondary?s.splitTab:s.tab;
            const choices=this.availableTools().filter(([id])=>!secondary||id!==s.tab);
            const ordered=[...choices.filter(([id])=>s.toolTabs.includes(id)),...choices.filter(([id])=>!s.toolTabs.includes(id))];
            return [...ordered.map(([id,glyph,label])=>({label,icon:glyph,checked:active===id,
              action:secondary?()=>this.setState({splitTab:id,termMaximized:false}):()=>this.openView(id)})),
              {divider:true},{label:'Manage extensions',icon:'puzzle',action:()=>this.openExtensions()}];
          }
          if(name==='shell-session'||name==='shell-session-context')return this.sessionItems(detail||s.session);
          if(name==='shell-workbench'||name==='shell-tool-context'){
            const tab=detail||s.tab;
            const parts=this.titleWorkbenchParts||this.workbenchParts();
            return [{label:'Open tool',icon:'plus',action:()=>this.openModal('command')},
              {label:s.splitTab?'Close split view':'Split workbench',icon:'layout',disabled:!tab,action:()=>this.toggleSplit()},
              {label:s.shellMax==='workbench'?'Restore workbench layout':'Maximize workbench',icon:s.shellMax==='workbench'?'restore':'maximize',
                disabled:!sessionShown(s)&&s.shellMax!=='workbench',action:this.toggleWorkbenchMax},
              {label:'Hide workbench panel',icon:'x',action:()=>this.setPanel('workbench',false)},
              {label:'Close current tool',icon:'x',disabled:!tab,action:()=>this.closeTool(tab)},
              {label:'Close other tools',icon:'x',disabled:!tab,action:()=>this.setState({toolTabs:[tab],tab,splitTab:null})},
              {divider:true},...this.titleContentItems(parts.primary),...this.titleContentItems(parts.secondary,true),
              {divider:true},{label:'Manage extensions',icon:'puzzle',action:()=>this.openExtensions()}];
          }
          if(name==='shell-dock')return [
            ...s.termSessions.map(n=>({label:n,icon:'terminal',checked:s.activeTerm===n,action:()=>this.setState({activeTerm:n,termLogs:n==='shell'?[]:s.termLogs})})),
            {divider:true},{label:'New terminal',icon:'plus',action:()=>this.setState(q=>{const n='shell '+(q.termSessions.length+1);return {termSessions:[...q.termSessions,n],activeTerm:n,termLogs:[],termRunning:false,termTab:'terminal'};})},
            {label:'Clear terminal',icon:'trash',action:()=>this.setState({termLogs:[]})}];
          return null;
        }

        renderFloatingMenu(){
          const s=this.state,name=s.menu,anchor=s.shellMenuAnchor,isLayout=name==='workspace-layout';
          const items=isLayout?null:this.floatingMenuItems(name,anchor&&anchor.detail);
          if(!anchor||(!isLayout&&!items))return null;
          const vw=window.innerWidth||1200,vh=window.innerHeight||800,width=Math.min(isLayout?280:260,vw-20);
          const toolMenu=name==='app-menu'||name==='shell-tools'||name==='shell-secondary-tools';
          const left=Math.max(10,Math.min(vw-width-10,toolMenu?anchor.left:anchor.right-width)),below=vh-anchor.bottom-12,above=anchor.top-12,up=below<Math.min(240,above);
          const style={position:'fixed',width,left,right:'auto',maxHeight:Math.max(70,up?above:below),
            ...(up?{bottom:vh-anchor.top+5,top:'auto'}:{top:anchor.bottom+5,bottom:'auto'})};
          const choose=fn=>{this.setState({menu:null});if(fn)fn();};
          return h('div',{className:'menu-wrap shell-floating-menu '+(up?'opens-up':''),style,role:'menu','aria-label':isLayout?'Workspace layouts':'Panel actions'},
            isLayout?[
              h('div',{key:'heading',className:'shell-menu-heading'},'Workspace layouts'),
              ...this.availableLayouts().map(l=>h('button',{key:l.id,type:'button',role:'menuitem',className:'shell-preset-row '+(l.id===s.workspaceLayout?'active':''),
                onClick:()=>choose(()=>this.chooseLayout(l.id))},icon(l.icon,17),h('span',{className:'shell-preset-copy'},h('strong',null,l.label),h('small',null,l.desc)),
                l.id===s.workspaceLayout&&icon('check',14))),
              h('div',{key:'divider',className:'menu-divider'}),
              h('button',{key:'extensions',className:'menu-item',role:'menuitem',onClick:()=>choose(()=>this.openExtensions())},icon('puzzle',15),h('span',null,'Manage extensions'))
            ]:items.map((item,i)=>item.divider?h('div',{key:i,className:'menu-divider'}):
              h('button',{key:i,role:'menuitem',className:'menu-item',disabled:!!item.disabled,onClick:()=>choose(item.action)},icon(item.icon||'circle',15),h('span',null,item.label),item.checked&&icon('check',14))));
        }

        renderDesktop(){
          const s=this.state;
          return h('div',{className:'shell-sample'},
            this.toolHeader('Desktop','Computer Use · simulated application view',h(Btn,{icon:s.desktopObserving?'pause':'play',label:s.desktopObserving?'Stop observing':'Observe',onClick:()=>this.setState({desktopObserving:!s.desktopObserving})})),
            h('div',{className:'shell-sample-body'},
              h('div',{className:'shell-desktop-stage'},
                h('div',{className:'shell-desktop-window'},
                  h('div',{className:'shell-desktop-title'},icon('monitor',15),s.desktopTarget,h('div',{className:'spacer'}),icon('minus',12),icon('square',12)),
                  h('div',{className:'shell-desktop-content'},h('span',{className:'shell-eyebrow'},'OBSERVATION PREVIEW'),h('h2',null,s.desktopTarget),
                    h('p',null,'Use this tool alongside the editor or browser to give the agent visual context.'),
                    h('div',{className:'shell-desktop-example '+(s.desktopObserving?'observing':'')},h('strong',null,'Application content'),
                      h('p',{className:'muted'},'Illustrative target element'),h('div',{className:'shell-desktop-placeholder'}),h('div',{className:'shell-desktop-placeholder short'})))),
                h('div',{className:'shell-desktop-footer'},h('span',{className:s.desktopObserving?'success-text':'muted'},s.desktopObserving?'● Observing (mock)':'○ Observation paused'),
                  h(Btn,{icon:'paperclip',label:'Attach visual context',onClick:()=>this.setState(q=>({context:[...new Set([...q.context,'Desktop: '+q.desktopTarget+' (sample)'])]}))}))),
              s.toolInspector&&h('aside',{className:'shell-tool-inspector'},h('strong',null,'Application'),
                ...['Checkout preview','Design review','Document window'].map(t=>h('button',{key:t,className:s.desktopTarget===t?'active':'',onClick:()=>this.setState({desktopTarget:t})},icon('monitor',15),t)),
                h('small',{className:'muted'},'Mock observation only. No desktop capture or external control.'))));
        }

        toolHeader(title,description,actions){
          return h('header',{className:'shell-sample-header'},h('div',null,h('strong',null,title),h('small',null,description)),h('div',{className:'spacer'}),actions,
            h(Btn,{icon:'panel-right',title:'Toggle tool inspector',active:this.state.toolInspector,onClick:()=>this.setState(s=>({toolInspector:!s.toolInspector}))}));
        }

        renderResearch() {
          const s=this.state, source=sources[s.researchSource];
          return h('div',{className:'shell-sample'},
            this.toolHeader('Research','Sources and synthesis · sample workspace'),
            h('div',{className:'shell-sample-body'},
              h('div',{className:'shell-sample-main shell-research-document'},
                h('div',{className:'shell-eyebrow'},'SOURCE '+(s.researchSource+1)+' / '+sources.length),
                h('h2',null,source[0]),h('p',{className:'muted'},source[1]),h('p',null,source[2]),
                h('hr'),h('label',null,'Synthesis notes'),
                h('textarea',{value:s.researchNotes,'aria-label':'Synthesis notes',onChange:e=>this.setState({researchNotes:e.target.value})})),
              s.toolInspector&&h('aside',{className:'shell-tool-inspector'},
                h('strong',null,'Sources'),...sources.map(([title,meta],i)=>h('button',{key:title,className:s.researchSource===i?'active':'',
                  onClick:()=>this.setState({researchSource:i})},icon('file-text'),h('span',null,title,h('small',null,meta)))),
                h(Btn,{icon:'paperclip',label:'Attach selected source',onClick:()=>this.setState(q=>({context:[...q.context,source[0]]}))}))
            ));
        }

        renderCanvas() {
          const s=this.state;
          const update=(id,value)=>this.setState(q=>({canvasNotes:q.canvasNotes.map(n=>n.id===id?{...n,text:value}:n)}));
          return h('div',{className:'shell-sample'},
            this.toolHeader('Canvas','Workspace ideas · visual board',
              h(Btn,{icon:'plus',label:'Note',onClick:()=>this.setState(q=>{
                const id='n'+Date.now();
                return {activeNote:id,canvasNotes:[...q.canvasNotes,{id,title:'New idea',text:'',color:'gold'}]};
              })})),
            h('div',{className:'shell-sample-body'},
              h('div',{className:'shell-canvas-board'},...s.canvasNotes.map(n=>h('article',{
                key:n.id,className:'shell-note '+n.color+(s.activeNote===n.id?' selected':''),
                onClick:()=>this.setState({activeNote:n.id})},
                h('strong',null,n.title),h('textarea',{value:n.text,placeholder:'Write an idea…','aria-label':n.title,onChange:e=>update(n.id,e.target.value)})))),
              s.toolInspector&&h('aside',{className:'shell-tool-inspector'},
                h('strong',null,'Objects'),...s.canvasNotes.map(n=>h('button',{key:n.id,className:s.activeNote===n.id?'active':'',
                  onClick:()=>this.setState({activeNote:n.id})},icon('square'),n.title)),
                h(Btn,{icon:'trash',label:'Delete selected note',disabled:!s.canvasNotes.some(n=>n.id===s.activeNote),
                  onClick:()=>this.setState(q=>({canvasNotes:q.canvasNotes.filter(n=>n.id!==q.activeNote),activeNote:null}))}))
            ));
        }

        renderOffice() {
          const s=this.state, types=officeTypes.filter(([id])=>s.enabledExtensions[id]);
          const slideTitles=['Aster workspace','Eight layouts','Human control'];
          let content;
          if(s.officeType==='sheets') {
            content=h('div',{className:'shell-sheet'},h('table',null,h('tbody',null,...s.sheetRows.map((row,i)=>h('tr',{key:i},
              h('th',null,i+1),...row.map((cell,j)=>h('td',{key:j},h('input',{'aria-label':'Cell '+(i+1)+' '+(j+1),value:cell,
                onChange:e=>{const v=e.target.value;this.setState(q=>({sheetRows:q.sheetRows.map((r,k)=>k===i?r.map((c,m)=>m===j?v:c):r)}));}}))))))));
          } else if(s.officeType==='slides') {
            content=h('div',{className:'shell-slide-stage'},h('div',{className:'shell-slide'},
              h('div',{className:'shell-eyebrow'},'ASTER · '+(s.slideIndex+1)+' / 3'),h('h1',null,slideTitles[s.slideIndex]),
              h('p',null,['One workspace for people and AI','A layout for every kind of work','Review, intervene and stay in control'][s.slideIndex])));
          } else if(s.officeType==='pdf') {
            content=h('article',{className:'shell-paper'},h('div',{className:'shell-eyebrow'},'PDF PREVIEW · PAGE 1'),h('h2',null,'Workspace design brief'),h('p',null,s.officeText));
          } else {
            content=h('textarea',{className:'shell-paper shell-document','aria-label':'Document editor',value:s.officeText,onChange:e=>this.setState({officeText:e.target.value})});
          }
          return h('div',{className:'shell-sample'},
            this.toolHeader('Office','Document workspace · sample tools'),
            h('div',{className:'shell-office-types'},...types.map(([id,label])=>h('button',{key:id,type:'button',
              className:s.officeType===id?'active':'',onClick:()=>this.setState({officeType:id})},label))),
            h('div',{className:'shell-sample-body'},
              h('div',{className:'shell-sample-main shell-office-stage'},content),
              s.toolInspector&&h('aside',{className:'shell-tool-inspector'},
                h('strong',null,s.officeType==='slides'?'Slides':s.officeType==='sheets'?'Sheets':s.officeType==='pdf'?'Pages':'Outline'),
                ...(s.officeType==='slides'?slideTitles.map((t,i)=>h('button',{key:t,className:s.slideIndex===i?'active':'',onClick:()=>this.setState({slideIndex:i})},i+1+'. '+t)):
                  [h('div',{className:'shell-inspector-item',key:'document'},s.officeType==='sheets'?'Workspace checklist':s.officeType==='pdf'?'Page 1':'Workspace design brief')]),
                h('small',{className:'muted'},'Illustrative content for layout review.'))
            ));
        }

        renderPlugins(){
          const s=this.state;
          const section=h('section',{className:'shell-extensions-section'},
            h('div',{className:'shell-extensions-heading'},h('div',null,h('h2',null,'Official extensions'),
              h('p',{className:'muted'},'Enable only the tools you need. Disabled tools stay out of layouts, the tool picker and commands.')),
              h('small',{className:'muted'},Object.values(s.enabledExtensions).filter(Boolean).length+' enabled')),
            ...extensions.map(([id,glyph,label,description])=>h('div',{key:id,className:'shell-extension-row'},
              h('div',{className:'shell-extension-icon'},icon(glyph,21)),
              h('div',{className:'shell-extension-copy'},h('strong',null,label),h('small',null,description+' · Official')),
              h(Btn,{label:s.enabledExtensions[id]?'Disable':'Enable',title:(s.enabledExtensions[id]?'Disable ':'Enable ')+label,
                kind:s.enabledExtensions[id]?'subtle':'primary',onClick:()=>this.setExtension(id,!s.enabledExtensions[id])}))),
            h('p',{className:'muted shell-extension-note'},'Concept only: optional tool availability, not measured startup performance.'));
          return this.mapTree(super.renderPlugins(),node=>node.props.className==='plugin-grid'?
            h('div',{className:'shell-extension-groups'},section,h('h2',null,'Agent integrations'),node):node);
        }

        renderModal(){
          const tree=super.renderModal();
          if(this.state.modal!=='command'||!tree)return tree;
          const query=this.state.query.toLowerCase(),extras=[
            ...this.availableTools().filter(([id])=>['desktop','research','canvas','office'].includes(id)).map(([id,glyph,label])=>({label:'Open '+label,glyph,action:()=>this.openView(id)})),
            ...this.availableLayouts().map(l=>({label:'Switch to '+l.label+' layout',glyph:l.icon,action:()=>this.chooseLayout(l.id)})),
            {label:'Manage extensions',glyph:'puzzle',action:()=>this.openExtensions()}
          ].filter(x=>x.label.toLowerCase().includes(query));
          return this.mapTree(tree,node=>node.props.className==='modal-list'?React.cloneElement(node,{},
            ...childList(node),...extras.map(x=>h('button',{key:x.label,onClick:()=>{this.setState({modal:null});x.action();}},icon(x.glyph),h('span',null,x.label)))):node);
        }

        renderStatusbar(){
          if(!this.state.statusVisible)return null;
          const s=this.state,p=this.project();
          return h('footer',{className:'statusbar'},
            h('button',{onClick:()=>this.openModal('project')},icon('folder',13),p.name),
            (s.workspaceLayout==='dev'||(s.workbench&&['editor','review'].includes(s.tab)))&&h('button',{onClick:()=>this.openView('review')},icon('git-branch',13),p.branch),
            s.view==='workspace'&&this.session()&&h('span',{className:'shell-active-session-status',title:this.session().title+' · '+this.session().status},
              h('span',{className:'shell-session-dot '+this.session().status}),this.session().status==='waiting'?'Awaiting approval':this.session().status==='done'?'Completed':this.session().status),
            h('button',{onClick:()=>this.navigate('orchestrator')},icon('activity',13),s.agents.filter(a=>a.status==='running').length+' agents running'),
            h('div',{className:'spacer'}),
            isWorkPage(s)&&s.workbench&&s.toolTabs.includes(s.tab)&&h('span',{className:'shell-status-tool'},s.tab==='canvas'?s.canvasNotes.length+' objects · 100%':s.tab==='office'?(s.officeType==='documents'?s.officeText.trim().split(/\s+/).filter(Boolean).length+' words':s.officeType):lookup(s.tab)[2]),
            h('button',{onClick:()=>this.openModal('about')},icon('shield',12),'Concept'),
            h('button',{title:'Notifications','aria-label':'Notifications',onClick:()=>this.openModal('notifications')},icon('bell',14)));
        }

        render() {
          const s=this.state;
          this.titleWorkbenchParts=isWorkPage(s)&&s.workbench?this.workbenchParts():null;
          const root=super.render();
          // The underlying workspace state is untouched when visiting a management page.
          // Only its presentation becomes full-width; keep the original page island.
          const content=isWorkPage(s)?childList(root):childList(root).map(node=>{
            if(node?.props?.className!=='app-body')return node;
            return React.cloneElement(node,{},...childList(node).map(main=>{
              if(main?.props?.id!=='main-area')return main;
              const primary=childList(main)[0];
              return React.cloneElement(main,{},React.cloneElement(primary,{className:'primary-pane primary-full',
                'aria-hidden':false,inert:undefined},childList(primary)[0]));
            }));
          });
          const floating=this.renderFloatingMenu();
          this.titleWorkbenchParts=null;
          return React.cloneElement(root,{className:root.props.className+' shell-concept shell-adaptive shell-mode-'+s.workspaceLayout+
            (s.sessionSide==='right'?' shell-session-right':'')+(s.sidebarHidden?' shell-sidebar-hidden':'')},...content,floating);
        }
      };
    }
  };
})();
