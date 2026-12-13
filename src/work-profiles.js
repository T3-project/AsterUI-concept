/* Work-first concept: interactive sample work, not real agent execution. */
(function(){
  'use strict';
  const h=React.createElement, factory=window.AsterShell.createApp;
  const profiles=[
    {id:'delivery',label:'Project Delivery',short:'Delivery',project:'estudy',session:'wf-delivery',layout:'orches',tool:'delivery',title:'Student management system',authority:'Student owns scope and acceptance',unit:'Milestone / module',autonomy:'Delegate within approved requirements',rhythm:'Deadline · 4 days',done:'Demo, report and defense'},
    {id:'operations',label:'Operations',short:'Operations',project:'wf-ops',layout:'orches',tool:'operations',title:'Production website fleet',authority:'Operator owns production decisions',unit:'Site / incident / automation',autonomy:'Observe automatically; writes need approval',rhythm:'Continuous / exceptions',done:'Verified recovery'},
    {id:'experiments',label:'Experimental Research',short:'Experiments',project:'wf-lab',session:'wf-lab-session',layout:'research',tool:'experiments',title:'Parameter sensitivity study',authority:'Researcher owns conclusions',unit:'Hypothesis / experiment / run',autonomy:'Approved runs; no autonomous conclusion',rhythm:'Iterative',done:'Evidence and human interpretation'},
    {id:'engineering',label:'Team Engineering',short:'Engineering',project:'nex',session:'s1',layout:'dev',tool:'editor',title:'CHECK-142 · Checkout validation',authority:'Organization sets scope; reviewer merges',unit:'Ticket / branch / PR',autonomy:'Within assigned module',rhythm:'Ticket and review gates',done:'Acceptance, CI and independent review'}
  ];
  const byId=id=>profiles.find(p=>p.id===id);
  const views={delivery:['Roadmap','Requirements','Modules','Deliverables'],operations:['Overview','Incidents','Automations','Reports'],experiments:['Hypotheses','Experiments','Results','Journal'],ticket:['Ticket','Changes','Review'],mission:['Workflow','Tasks','Agents','Activity'],research:['Sources','Evidence','Investigations','Synthesis']};
  const stages=[['Requirements & scope','BA team','Day 1'],['Module design','Architect','Day 1'],['Implementation','Frontend + Backend','Day 2'],['Test & integration','QA','Day 3'],['Report & documentation','Documentation + student','Day 4'],['Demo & defense','Student','Day 4']];
  const qs=[['Can a student enroll in multiple classes?','Yes, many-to-many','No, one class'],['Which roles are mandatory?','Admin and student','Admin, teacher and student']];
  const sites=Array.from({length:24},(_,i)=>({id:i+1,name:'Site '+String(i+1).padStart(2,'0'),issue:i===8?'HTTP errors':i===5?'High latency':i===17?'Disk usage':null,status:i===8?'Incident':[5,17].includes(i)?'Degraded':'Healthy',latency:i===8?840:i===5?620:105+(i*17)%145}));
  const alerts=sites.filter(x=>x.issue),scores=[71.8,73.3,75.1,74.6,77.2,78.5,77.6,79.7,78.9,78.3,76.4,75.2];
  const findings=[
    ['Reduce vertical chrome','Supported in mock','Aster before/after; VS Code comparison','One fewer header row. Productivity is not measured.'],
    ['Fixed-width tabs','Supported in mock','Aster screenshots','Selection keeps tab geometry stable; test narrow windows.'],
    ['Tool switcher dropdown','Mixed','Unified header concept','Saves height but may add a click. Measure switching time.'],
    ['Automatic layout switching','Insufficient','Design discussion','No controlled evidence; preserve explicit user choice.']
  ];
  const sources=[['Aster layout comparison','Project observation','Four header layers compared with three.'],['Antigravity / VS Code screenshots','Visual reference','Compare editor content hierarchy.'],['Interaction review notes','Design discussion','Stable tabs, scoped controls and user-selected layouts.']];
  const kids=el=>Array.isArray(el.props.children)?el.props.children:[el.props.children];
  const tone=s=>['Done','Healthy','Approved','Supported in mock'].includes(s)?'good':['Needs decision','Degraded','Waiting','Mixed','Awaiting review'].includes(s)?'warn':s==='Incident'?'bad':s==='Running'?'run':'';
  window.AsterShell.createApp=function(Base,components){
    const Shell=factory(Base,components),{Icon}=components;
    const icon=(name,size=15)=>h(Icon,{name,size});
    const button=(label,onClick,disabled=false,primary=false)=>h('button',{type:'button',className:'wf-button'+(primary?' primary':''),onClick,disabled},label);
    const tag=s=>h('span',{className:'wf-tag '+tone(s)},h('i',null),s);
    const block=(title,...content)=>h('section',{className:'wf-block'},h('h3',null,title),...content);
    const stack=(...c)=>h('div',{className:'wf-stack'},...c);
    const cols=(...c)=>h('div',{className:'wf-columns'},...c);
    const kv=(k,v)=>h('div',{className:'wf-kv'},h('small',null,k),h('strong',null,v));
    const row=(title,detail,right)=>h('div',{className:'wf-row'},h('div',null,h('strong',null,title),h('small',null,detail)),right);
    const metrics=(...items)=>h('div',{className:'wf-metrics'},...items.map(([label,value])=>h('div',{key:label},h('small',null,label),h('strong',null,value))));
    return class WorkProfiles extends Shell{
      constructor(props){
        super(props);
        this.state={...this.state,projects:[...this.state.projects,
          {id:'wf-ops',name:'Website Fleet (demo)',letter:'W',color:'#468578',branch:'production',path:'Sample fleet',type:'Operations'},
          {id:'wf-lab',name:'Research Lab (demo)',letter:'R',color:'#8270af',branch:'experiment-07',path:'Sample experiment',type:'Research'}],
          sessions:[...this.state.sessions,{id:'wf-delivery',project:'estudy',title:'Graduation project · requirements',status:'waiting',time:'Demo',kind:'Planning'},
          {id:'wf-lab-session',project:'wf-lab',title:'Experiment 07 · sensitivity',status:'waiting',time:'Demo',kind:'Research'}],
          messages:{...this.state.messages,'wf-delivery':[{id:'wf-m1',text:'Help me deliver the project in four days. Clarify requirements first.',context:[],reply:'Sample BA: two decisions are needed before the requirements gate can be approved.'}],
            'wf-lab-session':[{id:'wf-m2',text:'Investigate parameter X relative to baseline.',context:[],reply:'Sample assistant: review the protocol and observations. The conclusion belongs to you.'}]},
          wfProfiles:{},wfViews:{delivery:'Roadmap',operations:'Overview',experiments:'Experiments',ticket:'Ticket',mission:'Workflow',research:'Evidence'},
          wfAnswers:[null,null],wfApproved:false,wfMilestone:0,wfFilter:'All',wfSite:9,wfNotes:{},
          wfRuns:8,wfProtocol:false,wfHypothesis:'Increasing parameter X improves score under fixed condition Y.',
          wfConclusion:'',wfSaved:null,wfJournal:[],wfChecks:[false,false,false],wfTeamPane:'ticket',wfFinding:0,wfSource:0,wfTask:null};
      }
      activeProfile(){return byId(this.state.wfProfiles[this.state.project]);}
      chooseProfile(id){
        const p=byId(id);if(!p)return;
        if(p.session)this.selectSession(p.session);else{this.selectProject(p.project);this.newSession();}
        this.setState(s=>({wfProfiles:{...s.wfProfiles,[p.project]:id},project:p.project,workspaceLayout:p.layout,workbench:true,tab:p.tool,
          toolTabs:p.id==='engineering'?['editor','ticket','review','browser','desktop']:p.id==='delivery'?['delivery','mission','plan','editor']:p.id==='operations'?['operations','mission','browser','desktop']:['experiments','research','browser','plan'],
          layout:id==='engineering'?'split':'workbench',sidebar:false,sidebarHidden:false,sessionSide:'left',chatWidth:28,
          terminal:false,termMaximized:false,splitTab:null,shellMax:null,shellRestore:null,wfTeamPane:'ticket',menu:null,
          ...(id==='operations'?{session:null,view:'home',nav:'sessions'}:{view:'workspace',nav:'sessions'})}));
      }
      clearProfile(){this.setState(s=>{const p={...s.wfProfiles};delete p[s.project];return {wfProfiles:p,workspaceLayout:'assistant',workbench:false,layout:'split',sidebar:true,sidebarHidden:false,terminal:false,termMaximized:false,tab:'editor',toolTabs:['editor','browser'],splitTab:null,shellMax:null,shellRestore:null,menu:null};});}
      renderViewSwitcher(){
        const p=this.activeProfile();
        return h('div',{className:'wf-pickers'},h('div',{className:'menu-wrap'},h('button',{type:'button',className:'shell-layout-button wf-picker',title:'Choose work profile (demo)', 'aria-label':'Choose work profile','aria-expanded':this.state.menu==='work-profiles',onClick:e=>this.openShellMenu('work-profiles',e)},icon('list-check'),h('span',null,p?p.short:'Work profiles'),icon('chevron-down',12))),super.renderViewSwitcher());
      }
      floatingMenuItems(name,detail){
        if(name==='work-profiles')return [...profiles.map(p=>({label:p.label,icon:'list-check',checked:this.activeProfile()?.id===p.id,action:()=>this.chooseProfile(p.id)})),{divider:true},{label:'No profile · Assistant',icon:'chat',action:()=>this.clearProfile()}];
        return super.floatingMenuItems(name,detail);
      }
      setView(id,view){this.setState(s=>({wfViews:{...s.wfViews,[id]:view}}));}
      contentTabs(id){
        if(!views[id])return super.contentTabs(id);
        return h('div',{className:'file-tabs shell-content-tabs wf-tabs',tabIndex:0,role:'tablist','aria-label':id+' views'},...views[id].map(v=>h('div',{key:v,className:'file-tab shell-content-tab '+(this.state.wfViews[id]===v?'active':'')},h('button',{role:'tab',type:'button','aria-selected':this.state.wfViews[id]===v,title:v,onClick:()=>this.setView(id,v)},h('span',null,v)))));
      }
      renderTool(id){
        if(!views[id])return super.renderTool(id);
        if(id==='mission')return this.mission();
        if(id==='research')return this.lab();
        const p=byId(id==='ticket'?'engineering':id);
        if(this.activeProfile()?.id!==p.id)return this.surface(null,p.label,'This view uses a separate sample work context.',block('Review scenario',h('p',null,'Open the profile to see the intended work surface.'),button('Open sample profile',()=>this.chooseProfile(p.id),false,true)));
        return id==='delivery'?this.delivery():id==='operations'?this.operations():id==='experiments'?this.experiments():this.ticket();
      }
      surface(p,title,description,body,extra){
        return h('div',{className:'wf-surface'},h('div',{className:'wf-scroll'},h('header',{className:'wf-header'},h('div',null,h('small',null,(p?.label||'Work surface')+' · Sample'),h('h2',null,title),h('p',null,description)),extra),
          p&&h('div',{className:'wf-policy'},kv('Authority',p.authority),kv('Work unit',p.unit),kv('Delegation',p.autonomy),kv('Rhythm',p.rhythm),kv('Completion',p.done)),body));
      }
      chooseAnswer(i,value){if(!this.state.wfApproved)this.setState(s=>({wfAnswers:s.wfAnswers.map((a,j)=>i===j?value:a)}));}
      approveWorkRequirements(){if(this.state.wfAnswers.every(Boolean))this.setState({wfApproved:true});}
      delivery(){
        const s=this.state,p=byId('delivery'),v=s.wfViews.delivery,n=s.wfAnswers.filter(Boolean).length;
        const decisions=stack(...qs.map(([q,...opts],i)=>h('div',{key:q,className:'wf-question'},h('strong',null,q),...opts.map(o=>h('label',{key:o},h('input',{type:'radio',name:'wf-q'+i,checked:s.wfAnswers[i]===o,disabled:s.wfApproved,onChange:()=>this.chooseAnswer(i,o)}),o)))),
          s.wfApproved?button('Reopen requirements',()=>this.setState({wfApproved:false})):button('Approve requirements',()=>this.approveWorkRequirements(),n!==2,true),h('small',null,'Approval unlocks design in this demo; no agents start.'));
        const status=i=>i===0?s.wfApproved?'Done':'Needs decision':i===1&&s.wfApproved?'Running':'Waiting';
        let body;
        if(v==='Requirements')body=cols(block('BA decisions',decisions),block('Agreed handoff',...qs.map(([q],i)=>kv(q,s.wfAnswers[i]||'Not decided')),tag(s.wfApproved?'Approved':'Waiting')));
        else if(v==='Modules')body=cols(block('Module ownership',...['Student records','Enrollment','Dashboard','Integration tests'].map((x,i)=>row(x,['Backend','Backend','Frontend','QA'][i],tag('Waiting')))),block('Agent team',...['BA · requirements','BA · acceptance criteria','Architect','Frontend','Backend','QA'].map(x=>row(x,'Sample role'))));
        else if(v==='Deliverables')body=block('Submission checklist',...['Approved requirements','Module design','Integrated implementation','Test report','Project report','Demo and defense'].map((x,i)=>row(x,stages[i][2],tag(status(i)))));
        else body=stack(metrics(['Deadline','4 days'],['Milestones',s.wfApproved?'1 / 6':'0 / 6'],['Decisions',n+' / 2'],['Gate',s.wfApproved?'Design':'Requirements']),
          cols(block('Delivery roadmap',...stages.map(([name,owner,day],i)=>h('button',{key:name,type:'button',className:'wf-row wf-select '+(s.wfMilestone===i?'selected':''),onClick:()=>this.setState({wfMilestone:i})},h('span',{className:'wf-number'},i+1),h('div',null,h('strong',null,name),h('small',null,owner+' · '+day)),tag(status(i))))),
            block(s.wfApproved?'Milestone details':'Decisions you own',s.wfApproved?stack(kv('Selected',stages[s.wfMilestone][0]),kv('Owner',stages[s.wfMilestone][1]),button('Approved requirements',()=>this.setView('delivery','Requirements'))):decisions)));
        return this.surface(p,p.title,'The road to submission takes priority over code.',body,button('Open BA conversation',()=>this.showPrimary()));
      }
      openIncident(site){
        if(!site?.issue)return;
        const id='wf-incident-'+site.id;
        this.setState(s=>{const exists=s.sessions.some(x=>x.id===id);return {sessions:exists?s.sessions:[{id,project:'wf-ops',title:site.name+' · '+site.issue,status:'waiting',time:'Demo',kind:'Incident'},...s.sessions],
          messages:exists?s.messages:{...s.messages,[id]:[{id:id+'-m',text:'Investigate '+site.name+' in read-only mode.',context:[],reply:'Sample incident assistant: inspect logs and metrics. Production writes need approval.'}]},
          wfSite:site.id,wfViews:{...s.wfViews,operations:'Incidents'}};},()=>{this.selectSession(id);this.showPrimary();});
      }
      operations(){
        const s=this.state,p=byId('operations'),v=s.wfViews.operations,site=sites.find(x=>x.id===s.wfSite)||alerts[0],active=site.issue?site:alerts[0];
        const exceptions=stack(...alerts.map(x=>h('button',{key:x.id,type:'button',className:'wf-row wf-select '+(x.id===active.id?'selected':''),onClick:()=>{this.setState({wfSite:x.id});this.setView('operations','Incidents');}},h('div',null,h('strong',null,x.name+' · '+x.issue),h('small',null,'Sample alert')),tag(x.status))));
        let body;
        if(v==='Incidents')body=cols(block('Active exceptions',exceptions),block('Incident details',stack(kv(active.name,active.issue),kv('Observation',active.latency+' ms · sample'),kv('Scope','Read-only diagnostics'),h('textarea',{'aria-label':'Operator notes',placeholder:'Investigation notes',value:s.wfNotes[active.id]||'',onChange:e=>{const value=e.target.value;this.setState(q=>({wfNotes:{...q.wfNotes,[active.id]:value}}));}}),button(s.sessions.some(x=>x.id==='wf-incident-'+active.id)?'Resume incident session':'Open incident session',()=>this.openIncident(active),false,true))));
        else if(v==='Automations')body=block('Automation schedule · sample',...['Morning scan · 08:00','Peak-hour watch · every 5 minutes','Incident diagnostics · on exception','Maintenance · manual approval'].map((x,i)=>row(x,i===3?'Review before write':'Read-only')));
        else if(v==='Reports')body=block('Operational digest',kv('Fleet','24 sites · 21 healthy · 2 degraded · 1 incident'),kv('Attention','Site 09 HTTP errors, Site 06 latency, Site 18 disk'),h('p',null,'Reports and automation history do not require a chat. No active monitoring occurs.'));
        else body=stack(metrics(['Monitored','24'],['Healthy','21'],['Degraded','2'],['Incident','1']),cols(block('Fleet health',h('div',{className:'wf-filters'},...['All','Healthy','Degraded','Incident'].map(x=>button(x,()=>this.setState({wfFilter:x}),false,s.wfFilter===x))),h('div',{className:'wf-sites'},...sites.filter(x=>s.wfFilter==='All'||s.wfFilter===x.status).map(x=>h('button',{type:'button',key:x.id,className:'wf-site '+tone(x.status),onClick:()=>this.setState({wfSite:x.id})},h('strong',null,x.name),tag(x.status),h('small',null,x.latency+' ms')))),kv('Selected site',site.name+' · '+(site.issue||'Healthy'))),block('Needs attention',exceptions)));
        return this.surface(p,p.title,'Read-only fleet overview. Open a session only for an exception. Static demo data.',body);
      }
      recordRun(){if(this.state.wfProtocol)this.setState(s=>s.wfRuns>=scores.length?null:{wfRuns:s.wfRuns+1,wfSaved:null,wfJournal:[...s.wfJournal,'Recorded sample run '+(s.wfRuns+1)]});}
      saveConclusion(){if(this.state.wfRuns===scores.length&&this.state.wfConclusion.trim())this.setState(s=>({wfSaved:s.wfConclusion,wfJournal:[...s.wfJournal,'Researcher recorded a conclusion.']}));}
      plot(){
        const data=scores.slice(0,this.state.wfRuns),x=i=>40+i*30,y=v=>150-(v-68)*9;
        return h('svg',{className:'wf-plot',viewBox:'0 0 390 180',role:'img','aria-label':'Fictional sample results versus baseline'},...[68,72,76,80].map(v=>h('g',{key:v},h('line',{x1:40,x2:370,y1:y(v),y2:y(v),stroke:'currentColor',opacity:.15}),h('text',{x:31,y:y(v)+4,textAnchor:'end',fill:'currentColor',fontSize:10},v))),h('path',{d:'M40 20 V150 H370',fill:'none',stroke:'currentColor',opacity:.5}),h('line',{x1:40,x2:370,y1:y(71),y2:y(71),stroke:'currentColor',strokeDasharray:'4 4'}),h('polyline',{points:data.map((v,i)=>x(i)+','+y(v)).join(' '),fill:'none',stroke:'var(--accent)',strokeWidth:2}),...data.map((v,i)=>h('circle',{key:i,cx:x(i),cy:y(v),r:3,fill:'var(--accent)'})),h('text',{x:205,y:170,fill:'currentColor',fontSize:11,textAnchor:'middle'},'Parameter X · 0.1 to 1.2'));
      }
      experiments(){
        const s=this.state,p=byId('experiments'),v=s.wfViews.experiments;
        const hypothesis=stack(h('textarea',{'aria-label':'Hypothesis',value:s.wfHypothesis,disabled:s.wfProtocol,onChange:e=>this.setState({wfHypothesis:e.target.value,wfSaved:null})}),s.wfProtocol?button('Reopen protocol',()=>this.setState({wfProtocol:false,wfSaved:null})):button('Approve sample protocol',()=>this.setState({wfProtocol:true}),!s.wfHypothesis.trim(),true));
        const setup=stack(kv('Parameter','X · 0.1–1.2'),kv('Baseline','71 · fixed condition Y'),kv('Runs',s.wfRuns+' / 12'),tag(s.wfProtocol?'Approved':'Awaiting review'),button('Record next sample run',()=>this.recordRun(),!s.wfProtocol||s.wfRuns===12,true),h('small',null,'Reveals predefined fictional data, not a real experiment.'));
        const conclusion=stack(tag(s.wfSaved?'Approved':'Awaiting review'),h('textarea',{'aria-label':'Human interpretation',value:s.wfConclusion,placeholder:'Interpret the results and limitations',onChange:e=>this.setState({wfConclusion:e.target.value,wfSaved:null})}),button('Record human conclusion',()=>this.saveConclusion(),s.wfRuns!==12||!s.wfConclusion.trim(),true),s.wfSaved&&h('p',null,s.wfSaved));
        const body=v==='Hypotheses'?cols(block('Current hypothesis',hypothesis),block('Protocol',setup)):v==='Results'?stack(block('Comparison',this.plot(),h('table',{className:'wf-table'},h('thead',null,h('tr',null,...['Run','Parameter','Baseline','Score'].map(x=>h('th',{key:x},x)))),h('tbody',null,...scores.slice(0,s.wfRuns).map((n,i)=>h('tr',{key:i},h('td',null,i+1),h('td',null,((i+1)/10).toFixed(1)),h('td',null,71),h('td',null,n)))))),block('Human conclusion',conclusion)):v==='Journal'?block('Research journal',h('p',null,'Eight fictional observations loaded.'),...s.wfJournal.map((x,i)=>h('p',{key:i},x))):stack(block('Hypothesis',hypothesis),cols(block('Experiment setup',setup),block('Results comparison',this.plot())),block('Interpretation & conclusion',conclusion));
        return this.surface(p,p.title,'Researcher controls interpretation. All scores and runs are fictional.',body,button('Open research conversation',()=>this.showPrimary()));
      }
      ticketBrief(){
        const s=this.state,p=byId('engineering');
        return stack(h('small',null,'Assigned ticket · Sample'),h('h2',null,p.title),h('p',null,'NexGear · feature/checkout'),
          block('Acceptance criteria',...['Reject empty cart and invalid quantities','Return validation errors without creating orders','Test valid and invalid checkout'].map((x,i)=>h('label',{key:x,className:'wf-check'},h('input',{type:'checkbox',checked:s.wfChecks[i],onChange:e=>{const value=e.target.checked;this.setState(q=>({wfChecks:q.wfChecks.map((v,j)=>i===j?value:v)}));}}),x))),
          block('Scope & authority',kv('Write scope','Checkout module + assigned tests'),kv('Outside scope','Propose another ticket'),kv('Merge','Independent reviewer'),h('small',null,'Visual policy only; no access controls enforced.')),
          block('Delivery path',h('div',{className:'wf-flow'},...['Ticket','Branch','Code','Test','PR','Review','CI','Merge'].map((x,i)=>h('span',{key:x,className:i===2?'current':i<2?'done':''},x)))),
          button('Open conversation',()=>{this.setState({wfTeamPane:'chat'});this.showPrimary();}));
      }
      renderChat(){
        if(this.activeProfile()?.id!=='engineering'||this.state.session!=='s1')return super.renderChat();
        if(this.state.wfTeamPane==='ticket')return h('section',{className:'chat-pane wf-ticket'},this.renderSessionTabs(),h('div',{className:'wf-scroll'},this.ticketBrief()));
        const chat=super.renderChat();
        return React.cloneElement(chat,{},...kids(chat).map(n=>n?.props?.className==='chat-header session-context-header'?React.cloneElement(n,{},...kids(n),button('Ticket',()=>this.setState({wfTeamPane:'ticket'}))):n));
      }
      ticket(){
        const s=this.state,p=byId('engineering'),v=s.wfViews.ticket;
        const body=v==='Changes'?block('Assigned module',...this.currentFiles().filter(f=>f.change).map(f=>row(f.name,f.path,button('Review',()=>this.openReviewFile(f.name))))):v==='Review'?block('Review gates',kv('Acceptance',s.wfChecks.filter(Boolean).length+' / 3 manually checked'),kv('PR','Not submitted'),kv('CI','Not run'),kv('Merge authority','Independent reviewer')):this.ticketBrief();
        return this.surface(p,p.title,'Ticket scope and review boundaries are visible alongside code.',body,button('Open editor',()=>this.openView('editor')));
      }
      mission(){
        const s=this.state,v=s.wfViews.mission,p=this.activeProfile(),tasks=s.tasks.filter(t=>t.session===s.session),agents=s.agents.filter(a=>a.session===s.session),sel=tasks.find(t=>t.id===s.wfTask);
        const status=t=>t.status==='done'?'Done':t.status==='running'?'Running':'Waiting';
        const task=t=>h('button',{key:t.id,type:'button',className:'wf-row wf-select '+(sel?.id===t.id?'selected':''),onClick:()=>this.setState({wfTask:t.id})},h('div',null,h('strong',null,t.title),h('small',null,t.agent)),tag(status(t)));
        const body=v==='Agents'?block('Session agents',...agents.map(a=>row(a.name,a.task,tag(status(a)))),!agents.length&&h('p',null,'No assigned agents.')):v==='Tasks'?cols(...['waiting','running','done'].map(x=>block(x,...tasks.filter(t=>t.status===x).map(task)))):v==='Activity'?block('Activity snapshot',...tasks.map(t=>row(t.title,t.detail,tag(status(t)))),!tasks.length&&h('p',null,'No recorded tasks.')):block('Workflow',s.session==='s1'&&tasks.length>=3?stack(task(tasks[0]),h('div',{className:'wf-handoff'},'Illustrative handoff ↓'),cols(...tasks.slice(1).map(task))):stack(...tasks.map(task),!tasks.length&&h('p',null,'No tasks in the selected session.')),h('small',null,'Dependencies are illustrative.'));
        return this.surface(p,this.session()?.title||'No active mission','Session-level control, not a replacement for project or fleet overview.',stack(body,sel&&block('Task inspector',kv('Agent',sel.agent),kv('Activity',sel.detail||'No activity')),p&&p.tool!=='editor'&&button('Back to '+p.short,()=>this.openView(p.tool))),button('Open conversation',()=>this.showPrimary()));
      }
      lab(){
        const s=this.state,v=s.wfViews.research,f=findings[s.wfFinding],src=sources[s.wfSource];
        const body=v==='Sources'?cols(block('Source library',...sources.map(([title,kind],i)=>h('button',{key:title,type:'button',className:'wf-row wf-select '+(i===s.wfSource?'selected':''),onClick:()=>this.setState({wfSource:i})},h('div',null,h('strong',null,title),h('small',null,kind))))),block(src[0],h('p',null,src[2]),h('small',null,'Sample notes; no external files imported.'))):v==='Investigations'?block('Investigations',kv('Question','Does less vertical chrome improve usability?'),kv('Next experiment','Compare switching time and narrow-window layouts'),button('Open experimental profile',()=>this.chooseProfile('experiments'),false,true)):v==='Synthesis'?block('Synthesis draft',h('textarea',{'aria-label':'Synthesis draft',value:s.researchNotes,onChange:e=>this.setState({researchNotes:e.target.value})}),h('small',null,'Draft, not an approved conclusion.')):cols(block('Evidence matrix',h('table',{className:'wf-table'},h('thead',null,h('tr',null,h('th',null,'Finding'),h('th',null,'Assessment'))),h('tbody',null,...findings.map(([title,status],i)=>h('tr',{key:title,className:i===s.wfFinding?'selected':''},h('td',null,h('button',{type:'button',onClick:()=>this.setState({wfFinding:i})},title)),h('td',null,tag(status))))))),block('Evidence inspector',kv('Finding',f[0]),tag(f[1]),kv('References',f[2]),h('p',null,f[3])));
        return this.surface(null,'IDE workspace design study','Research Lab · illustrative evidence, separate from experiment dataset.',body);
      }
    };
  };
})();
