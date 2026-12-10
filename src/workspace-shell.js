/* Application Shell concept — layout presets only, no agent-mode or execution changes. */
(function () {
  'use strict';

  const h = React.createElement;
  const tools = [
    ['editor', 'code', 'Editor'],
    ['review', 'git-diff', 'Review'],
    ['browser', 'globe', 'Browser'],
    ['agents', 'bot', 'Agents'],
    ['plan', 'file-text', 'Artifacts'],
    ['research', 'search', 'Research'],
    ['canvas', 'layers', 'Canvas'],
    ['office', 'book', 'Office']
  ];
  const layouts = [
    {id:'assistant', label:'Assistant', icon:'message', desc:'Ask, discuss and brainstorm', tab:'editor', tabs:['editor','browser'], sidebar:true, workbench:false, dock:false, side:'left', width:46},
    {id:'dev', label:'Dev', icon:'code', desc:'Code with an AI copilot', tab:'editor', tabs:['editor','review','browser'], sidebar:true, workbench:true, dock:true, side:'left', width:35},
    {id:'orches', label:'Orches', icon:'bot', desc:'Coordinate parallel agents', tab:'agents', tabs:['agents','plan','review'], sidebar:true, workbench:true, dock:false, side:'left', width:35},
    {id:'computer', label:'Computer Use', icon:'monitor', desc:'Observe an app or web page', tab:'browser', tabs:['browser','editor'], sidebar:true, workbench:true, dock:false, side:'left', width:34},
    {id:'research', label:'Research', icon:'search', desc:'Explore sources and synthesize', tab:'research', tabs:['research','browser','plan'], sidebar:true, workbench:true, dock:false, side:'left', width:35},
    {id:'focus', label:'Focus', icon:'maximize', desc:'Give the current tool the entire workspace'},
    {id:'canvas', label:'Canvas', icon:'layers', desc:'Think visually and sketch ideas', tab:'canvas', tabs:['canvas','browser'], sidebar:false, workbench:true, dock:false, side:'right', width:32},
    {id:'office', label:'Office', icon:'book', desc:'Work on documents, sheets and slides', tab:'office', tabs:['office','plan'], sidebar:false, workbench:true, dock:false, side:'right', width:32}
  ];
  const lookup = id => tools.find(t => t[0] === id) || tools[0];
  const preset = id => layouts.find(l => l.id === id) || layouts[0];
  const snapshotKeys = ['sidebar','sidebarHidden','workbench','terminal','termMaximized','layout','sessionSide','chatWidth','sideWidth','termHeight','tab','toolTabs','pinnedTools','splitTab','statusVisible','toolInspector','explorerVisible','changesVisible','explorerWidth'];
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
      tab:p.tab, toolTabs:p.tabs.slice(), pinnedTools:[], splitTab:null,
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
          this.layoutViews = {};
          this.beforeFocus = 'assistant';
          this.draggedTool = null;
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
          this.toggleSidebar = () => this.setState(s => ({
            sidebar:s.sidebarHidden ? true : !s.sidebar, sidebarHidden:false, menu:null, sessionMenu:null
          }));
          this.openView = tab => {
            if(!tools.some(t=>t[0]===tab)) return;
            this.setState(s=>({
              tab, workbench:true, termMaximized:false, menu:null,
              splitTab:s.splitTab===tab ? null : s.splitTab,
              toolTabs:s.toolTabs.includes(tab)?s.toolTabs:[...s.toolTabs,tab]
            }));
          };
          this.toggleWorkbench = () => this.setState(s=>({
            workbench:!s.workbench,layout:'split',termMaximized:false,menu:null
          }));
        }

        componentDidUpdate(prev, old) {
          super.componentDidUpdate(prev, old);
          const s = this.state;
          if(s.tab!==old.tab && !s.toolTabs.includes(s.tab)) {
            this.setState({toolTabs:[...s.toolTabs,s.tab]});
          }
        }

        chooseLayout(id, reset=false) {
          const s = this.state;
          if(!reset && id===s.workspaceLayout) return this.setState({menu:null});
          if(s.workspaceLayout!=='focus' && !reset) {
            this.layoutViews[s.workspaceLayout] = Object.fromEntries(snapshotKeys.map(k=>[k,s[k]]));
          }
          if(id==='focus') {
            if(s.workspaceLayout!=='focus') this.beforeFocus=s.workspaceLayout;
            return this.setState({
              workspaceLayout:'focus', sidebar:false, sidebarHidden:true,
              workbench:true, layout:'workbench', statusVisible:true,
              termMaximized:false, terminal:s.workbench&&s.terminal,
              splitTab:null, menu:null
            });
          }
          const next = !reset && this.layoutViews[id] || initialLayout(id,s);
          if(reset) delete this.layoutViews[id];
          this.setState({...next,workspaceLayout:id,menu:null});
        }

        renderViewSwitcher() {
          const s=this.state, p=preset(s.workspaceLayout);
          return h('div',{className:'menu-wrap shell-layout-picker'},
            h('button',{className:'shell-layout-button',type:'button',title:'Switch workspace layout',
              'aria-label':'Switch workspace layout','aria-expanded':s.menu==='workspace-layout',
              onClick:()=>this.toggleMenu('workspace-layout')},
              icon(p.icon),h('span',null,p.label),icon('chevron-down',13)),
            s.menu==='workspace-layout' && h('div',{className:'dropdown shell-layout-menu'},
              h('div',{className:'shell-menu-heading'},'Workspace layouts'),
              ...layouts.map(l=>h('button',{key:l.id,type:'button',className:'shell-preset-row '+(l.id===p.id?'active':''),
                onClick:()=>this.chooseLayout(l.id)}, icon(l.icon,18),
                h('span',{className:'shell-preset-copy'},h('strong',null,l.label),h('small',null,l.desc)),
                l.id===p.id&&icon('check',15))),
              h('div',{className:'shell-menu-footnote'},'Same session. A different arrangement of tools.')
            )
          );
        }

        renderTitle() {
          const s=this.state, title=super.renderTitle();
          const items=[
            ...[['expanded','Expanded sidebar'],['compact','Compact sidebar'],['hidden','Hidden sidebar']].map(([id,label])=>({
              label,icon:'sidebar',checked:id===(s.sidebarHidden?'hidden':s.sidebar?'expanded':'compact'),
              action:()=>this.setState({sidebar:id==='expanded',sidebarHidden:id==='hidden'})
            })),
            {divider:true},
            {label:'Session panel',icon:'message',checked:!(s.workbench&&s.layout==='workbench'),action:()=>s.workbench&&s.layout==='workbench'?this.showPrimary():this.closePrimary()},
            {label:'Workbench',icon:'panel-right',checked:s.workbench,action:this.toggleWorkbench},
            {label:'Bottom dock',icon:'terminal',checked:s.workbench&&s.terminal,action:this.toggleTerminal},
            {label:'Status bar',icon:'layout',checked:s.statusVisible,action:()=>this.setState({statusVisible:!s.statusVisible})},
            {divider:true},
            {label:'Session on left',icon:'sidebar',checked:s.sessionSide==='left',action:()=>this.setState({sessionSide:'left'})},
            {label:'Session on right',icon:'panel-right',checked:s.sessionSide==='right',action:()=>this.setState({sessionSide:'right'})},
            {divider:true},
            {label:'Default density',icon:'layout',checked:s.density==='default',action:()=>this.setState({density:'default'})},
            {label:'Compact density',icon:'layout',checked:s.density==='compact',action:()=>this.setState({density:'compact'})},
            {label:'Connected tabs',icon:'panel-right',checked:s.tabStyle==='connected',action:()=>this.setState({tabStyle:'connected'})},
            {label:'Pill tabs',icon:'square',checked:s.tabStyle==='pill',action:()=>this.setState({tabStyle:'pill'})},
            {label:'Glass surfaces',icon:'layers',checked:s.material==='glass',action:()=>this.setState({material:'glass'})},
            {label:'Solid surfaces',icon:'square',checked:s.material==='solid',action:()=>this.setState({material:'solid'})},
            {divider:true},
            {label:'Reset current layout',icon:'refresh',action:()=>this.chooseLayout(s.workspaceLayout==='focus'?this.beforeFocus:s.workspaceLayout,true)}
          ];
          const actions=h('div',{className:'title-actions',key:'shell-actions'},
            s.workspaceLayout==='focus'&&h(Btn,{icon:'restore',label:'Exit Focus',onClick:()=>this.chooseLayout(this.beforeFocus)}),
            h('div',{className:'menu-wrap'},
              h(Btn,{icon:'sliders',title:'Customize layout',active:s.menu==='layout-options',onClick:()=>this.toggleMenu('layout-options')}),
              this.menu('layout-options',items)),
            h(Btn,{icon:'panel-right',title:'Toggle workbench',active:s.workbench,onClick:this.toggleWorkbench}));
          return React.cloneElement(title,{},...childList(title).map(c=>c&&c.props&&c.props.className==='title-actions'?actions:c));
        }

        renderChat() {
          const chat=super.renderChat();
          return React.cloneElement(chat,{},...childList(chat).map(c=>{
            if(!c||!c.props||c.props.className!=='chat-header session-context-header') return c;
            return React.cloneElement(c,{},...childList(c).map(a=>{
              if(!a||!a.props||a.props.className!=='chat-header-actions') return a;
              return React.cloneElement(a,{},h(Btn,{icon:this.state.workbench?'maximize':'restore',
                title:this.state.workbench?'Maximize session':'Show workbench',onClick:this.toggleWorkbench}),...childList(a));
            }));
          }));
        }

        closeTool(id) {
          this.setState(s=>{
            if(s.pinnedTools.includes(id)) return null;
            const tabs=s.toolTabs.filter(t=>t!==id);
            return {
              toolTabs:tabs,tab:s.tab===id?(tabs[Math.max(0,s.toolTabs.indexOf(id)-1)]||'editor'):s.tab,
              workbench:tabs.length?s.workbench:false,
              splitTab:s.splitTab===id?null:s.splitTab
            };
          });
        }

        reorderTool(target) {
          const id=this.draggedTool;
          this.draggedTool=null;
          if(!id || id===target) return;
          this.setState(s=>{
            const tabs=s.toolTabs.filter(t=>t!==id);
            tabs.splice(Math.max(0,tabs.indexOf(target)),0,id);
            return {toolTabs:tabs};
          });
        }

        renderToolTabs() {
          const s=this.state;
          const tabs=s.toolTabs.includes(s.tab)?s.toolTabs:[...s.toolTabs,s.tab];
          return h('div',{className:'shell-tool-tabs-bar'},
            h('div',{className:'shell-tool-tabs',role:'tablist','aria-label':'Open workbench tools'},
              ...tabs.map(id=>{
                const [,glyph,label]=lookup(id), pinned=s.pinnedTools.includes(id);
                return h('div',{key:id,className:'shell-tool-tab '+(id===s.tab?'active':''),
                  draggable:!pinned,onDragStart:e=>{this.draggedTool=id;e.dataTransfer.setData('text/plain',id);},
                  onDragOver:e=>e.preventDefault(),onDrop:e=>{e.preventDefault();this.reorderTool(id);}},
                  h('button',{role:'tab','aria-selected':id===s.tab,title:label,onClick:()=>this.openView(id)},icon(glyph,15),h('span',null,label)),
                  button(pinned?'Unpin '+label:'Pin '+label,'pin',()=>this.setState(q=>({
                    pinnedTools:pinned?q.pinnedTools.filter(t=>t!==id):[...q.pinnedTools,id]
                  })),{className:'shell-tab-pin '+(pinned?'pinned':'')}),
                  !pinned&&button('Close '+label,'x',()=>this.closeTool(id),{className:'shell-tab-close'})
                );
              })),
            h('div',{className:'menu-wrap shell-tool-add'},
              h(Btn,{icon:'plus',title:'Open tool',onClick:()=>this.toggleMenu('shell-tools')}),
              this.menu('shell-tools',tools.map(([id,glyph,label])=>({label,icon:glyph,checked:s.tab===id,action:()=>this.openView(id)})))),
            h('div',{className:'shell-tool-tab-controls'},
              h(Btn,{icon:'layout',title:s.splitTab?'Close split view':'Split workbench',active:!!s.splitTab,
                onClick:()=>this.setState({splitTab:s.splitTab?null:(tabs.find(id=>id!==s.tab)|| (s.tab==='browser'?'editor':'browser'))})}),
              h(Btn,{icon:'terminal',title:'Toggle bottom dock',active:s.terminal,onClick:this.toggleTerminal}),
              h(Btn,{icon:s.layout==='workbench'?'restore':'maximize',title:s.layout==='workbench'?'Restore session split':'Maximize workbench',onClick:this.toggleWorkbenchMax})
            )
          );
        }

        renderTool(id) {
          if(id==='editor') return this.renderEditor();
          if(id==='review') return this.renderReview();
          if(id==='browser') return this.renderBrowser();
          if(id==='agents') return this.renderAgentPanel();
          if(id==='plan') return this.renderArtifact();
          if(id==='research') return this.renderResearch();
          if(id==='canvas') return this.renderCanvas();
          return this.renderOffice();
        }

        renderWorkbench() {
          const s=this.state, maximized=s.terminal&&s.termMaximized;
          return h('section',{
            className:'workbench '+(s.workbench?'workbench-open':'workbench-hidden')+(maximized?' terminal-fullscreen':''),
            ref:el=>this.workbenchNode=el,'aria-hidden':!s.workbench,inert:s.workbench?undefined:'',
            onTransitionEnd:e=>{if(e.target===e.currentTarget)this.revealSelectedTabs();}
          },
            !maximized&&this.renderToolTabs(),
            h('div',{className:'tool-surface','aria-hidden':maximized,inert:maximized?'':undefined},
              h('div',{className:'shell-tool-content '+(s.splitTab?'shell-split':'')},
                h('div',{className:'workbench-content shell-tool-main',key:s.tab},this.renderTool(s.tab)),
                s.splitTab&&s.splitTab!==s.tab&&h('section',{className:'shell-secondary-tool'},
                  h('div',{className:'shell-secondary-header'},
                    h('select',{'aria-label':'Secondary tool',value:s.splitTab,onChange:e=>this.setState({splitTab:e.target.value})},
                      ...tools.filter(t=>t[0]!==s.tab).map(([id,,label])=>h('option',{key:id,value:id},label))),
                    h(Btn,{icon:'x',title:'Close split view',onClick:()=>this.setState({splitTab:null})})),
                  h('div',{className:'workbench-content',key:s.splitTab},this.renderTool(s.splitTab))))
              )),
            this.renderTerminal());
        }

        toolHeader(title, description, actions) {
          return h('header',{className:'shell-sample-header'},
            h('div',null,h('strong',null,title),h('small',null,description)),
            h('div',{className:'spacer'}),actions,
            h(Btn,{icon:'panel-right',title:'Toggle tool inspector',active:this.state.toolInspector,onClick:()=>this.setState(s=>({toolInspector:!s.toolInspector}))})
          );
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
          const s=this.state, types=[['documents','Documents'],['sheets','Spreadsheets'],['slides','Slides'],['pdf','PDF']];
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

        renderStatusbar() {
          if(!this.state.statusVisible) return null;
          const s=this.state, p=this.project();
          return h('footer',{className:'statusbar'},
            h('button',{onClick:()=>this.openModal('project')},icon('folder',13),p.name),
            (s.workspaceLayout==='dev'||s.tab==='editor'||s.tab==='review')&&h('button',{onClick:()=>this.openView('review')},icon('git-branch',13),p.branch),
            h('button',{onClick:()=>this.navigate('orchestrator')},icon('activity',13),s.agents.filter(a=>a.status==='running').length+' agents running'),
            h('div',{className:'spacer'}),
            s.workbench&&h('span',{className:'shell-status-tool'},s.tab==='canvas'?s.canvasNotes.length+' objects · 100%':s.tab==='office'?(s.officeType==='documents'?s.officeText.trim().split(/\s+/).filter(Boolean).length+' words':s.officeType):lookup(s.tab)[2]),
            h('button',{onClick:()=>this.openModal('about')},icon('shield',12),'Concept'),
            h('button',{title:'Notifications','aria-label':'Notifications',onClick:()=>this.openModal('notifications')},icon('bell',14)));
        }

        render() {
          const root=super.render(), s=this.state;
          return React.cloneElement(root,{className:root.props.className+' shell-concept shell-mode-'+s.workspaceLayout+
            (s.sessionSide==='right'?' shell-session-right':'')+(s.sidebarHidden?' shell-sidebar-hidden':'')});
        }
      };
    }
  };
})();
