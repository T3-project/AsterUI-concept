window.AsterData = {
  projects: [
    {
      id:'nex',
      name:'NexGear',
      letter:'N',
      color:'#486bca',
      branch:'feature/checkout',
      path:'~/dev/NexGear',
      type:'.NET · C#'
    },
    {
      id:'estudy',
      name:'EStudy',
      letter:'E',
      color:'#32947d',
      branch:'main',
      path:'~/dev/EStudy',
      type:'React · .NET'
    },
    {
      id:'pleiades',
      name:'Pleiades SDK',
      letter:'P',
      color:'#9673b8',
      branch:'main',
      path:'~/dev/pleiades',
      type:'Rust · TypeScript'
    }
  ],
  sessions: [
    {
      id:'s1',
      project:'nex',
      title:'Implement checkout validation',
      status:'running',
      time:'Now',
      kind:'Implementation'
    },
    {
      id:'s2',
      project:'nex',
      title:'Review payment integration',
      status:'waiting',
      time:'18m',
      kind:'Code review'
    },
    {id:'s3',project:'nex',title:'Audit database migrations',status:'done',time:'2h',kind:'Analysis'},
    {
      id:'s4',
      project:'estudy',
      title:'Student learning dashboard',
      status:'running',
      time:'Now',
      kind:'Implementation'
    },
    {id:'s5',project:'estudy',title:'Flashcard scheduling tests',status:'done',time:'1d',kind:'Testing'},
    {id:'s6',project:'pleiades',title:'Design desktop SDK API',status:'idle',time:'2d',kind:'Planning'}
  ],
  agents: [
    {
      id:'a1',
      name:'Architect',
      role:'Plan & architecture',
      model:'GPT · High',
      status:'done',
      task:'Define validation boundaries',
      progress:100,
      icon:'layers',
      color:'violet',
      session:'s1'
    },
    {
      id:'a2',
      name:'Builder',
      role:'Implementation',
      model:'Claude · Sonnet',
      status:'running',
      task:'Implement checkout rules',
      progress:72,
      icon:'code',
      color:'blue',
      session:'s1'
    },
    {
      id:'a3',
      name:'Verifier',
      role:'Tests & quality',
      model:'Gemini · Pro',
      status:'running',
      task:'Run integration test suite',
      progress:60,
      icon:'shield',
      color:'green',
      session:'s1'
    },
    {
      id:'a4',
      name:'Reviewer',
      role:'Code review',
      model:'GPT · High',
      status:'waiting',
      task:'Review payment adapter',
      progress:85,
      icon:'git-pull-request',
      color:'amber',
      session:'s2'
    },
    {
      id:'a5',
      name:'UI engineer',
      role:'Frontend',
      model:'Claude · Sonnet',
      status:'running',
      task:'Build dashboard layout',
      progress:43,
      icon:'layout',
      color:'blue',
      session:'s4'
    }
  ],
  tasks: [
    {
      id:'t1',
      title:'Map checkout validation flow',
      agent:'Architect',
      status:'done',
      session:'s1',
      detail:'Inspected 14 files · Plan generated'
    },
    {
      id:'t2',
      title:'Add validation rules & service',
      agent:'Builder',
      status:'running',
      session:'s1',
      detail:'Editing CheckoutService.cs · 3 files'
    },
    {
      id:'t3',
      title:'Build & run unit tests',
      agent:'Verifier',
      status:'running',
      session:'s1',
      detail:'24 / 32 tests completed'
    },
    {
      id:'t4',
      title:'Review and approve changes',
      agent:'Reviewer',
      status:'waiting',
      session:'s2',
      detail:'Needs user approval'
    },
    {
      id:'t5',
      title:'Implement student dashboard',
      agent:'UI engineer',
      status:'running',
      session:'s4',
      detail:'Updating components'
    },
    {
      id:'t6',
      title:'Audit database migrations',
      agent:'Architect',
      status:'done',
      session:'s3',
      detail:'No pending model changes'
    }
  ],
  files: [
    {
      name:'CheckoutService.cs',
      path:'src/NexGear.Application/Checkout/CheckoutService.cs',
      type:'cs',
      change:'M',
      adds:18,
      dels:4,
      code:`using NexGear.Domain.Orders;\nusing NexGear.Domain.Customers;\nusing NexGear.Application.Common;\n\nnamespace NexGear.Application.Checkout;\n\npublic sealed class CheckoutService\n{\n    private readonly IOrderRepository _orders;\n    private readonly ICheckoutValidator _validator;\n\n    public CheckoutService(\n        IOrderRepository orders,\n        ICheckoutValidator validator)\n    {\n        _orders = orders;\n        _validator = validator;\n    }\n\n    public async Task<Result<Order>> CheckoutAsync(\n        CheckoutRequest request,\n        CancellationToken ct = default)\n    {\n        var validation = await _validator\n            .ValidateAsync(request, ct);\n\n        if (!validation.IsValid)\n            return Result.Failure<Order>(\n                validation.Errors);\n\n        var order = Order.Create(request);\n        await _orders.AddAsync(order, ct);\n\n        return Result.Success(order);\n    }\n}`
    },
    {
      name:'CheckoutValidator.cs',
      path:'src/NexGear.Application/Checkout/CheckoutValidator.cs',
      type:'cs',
      change:'A',
      adds:42,
      dels:0,
      code:`using FluentValidation;\n\nnamespace NexGear.Application.Checkout;\n\npublic sealed class CheckoutValidator\n    : AbstractValidator<CheckoutRequest>\n{\n    public CheckoutValidator()\n    {\n        RuleFor(x => x.CustomerId)\n            .NotEmpty();\n        RuleFor(x => x.Items)\n            .NotEmpty();\n        RuleForEach(x => x.Items)\n            .ChildRules(item => {\n                item.RuleFor(x => x.Quantity)\n                    .GreaterThan(0);\n            });\n    }\n}`
    },
    {
      name:'CheckoutServiceTests.cs',
      path:'tests/NexGear.Tests/CheckoutServiceTests.cs',
      type:'cs',
      change:'M',
      adds:36,
      dels:2,
      code:`using Xunit;\nusing NexGear.Application.Checkout;\n\nnamespace NexGear.Tests;\n\npublic sealed class CheckoutServiceTests\n{\n    [Fact]\n    public async Task RejectsEmptyCart()\n    {\n        var request = new CheckoutRequest();\n        var result = await Service.CheckoutAsync(request);\n        Assert.False(result.IsSuccess);\n    }\n\n    [Fact]\n    public async Task CreatesValidOrder()\n    {\n        var request = TestData.ValidCheckout();\n        var result = await Service.CheckoutAsync(request);\n        Assert.True(result.IsSuccess);\n    }\n}`
    },
    {
      name:'appsettings.json',
      path:'src/NexGear.Api/appsettings.json',
      type:'json',
      code:`{\n  "Logging": {\n    "LogLevel": {\n      "Default": "Information"\n    }\n  },\n  "AllowedHosts": "*",\n  "Checkout": {\n    "ValidationEnabled": true\n  }\n}`
    },
    {
      name:'README.md',
      path:'README.md',
      type:'md',
      code:'# NexGear\n\nA modular commerce application.\n\n## Development\n\nRun dotnet build and dotnet test.\n\n## Architecture\n\nDomain / Application / Infrastructure / API.'
    },
    {
      name:'StudentDashboard.tsx',
      path:'src/EStudy.Web/StudentDashboard.tsx',
      type:'tsx',
      code:'export function StudentDashboard() {\n  return (\n    <main>\n      <h1>Welcome back</h1>\n      <p>Continue learning today.</p>\n    </main>\n  );\n}'
    },
    {
      name:'lib.rs',
      path:'src/pleiades/lib.rs',
      type:'rs',
      code:'pub struct Workspace {\n    pub name: String,\n}\n\nimpl Workspace {\n    pub fn new(name: String) -> Self {\n        Self { name }\n    }\n}'
    }
  ],
  automations: [
    {
      id:'auto1',
      title:'Daily repository health check',
      schedule:'Weekdays · 09:00',
      project:'NexGear',
      icon:'activity',
      enabled:true,
      description:'Inspect open pull requests, failing builds and pending migrations.'
    },
    {
      id:'auto2',
      title:'Dependency audit',
      schedule:'Monday · 08:30',
      project:'All projects',
      icon:'shield',
      enabled:true,
      description:'Identify outdated packages and security advisories.'
    },
    {
      id:'auto3',
      title:'Weekly project digest',
      schedule:'Friday · 16:00',
      project:'All projects',
      icon:'file-text',
      enabled:false,
      description:'Summarize agent activity, completed work and outstanding decisions.'
    }
  ],
  plugins: [
    {
      name:'GitHub',
      description:'Issues, pull requests, repository context',
      icon:'github',
      enabled:true,
      category:'Developer tools'
    },
    {
      name:'Filesystem',
      description:'Scoped access to local project files',
      icon:'folder',
      enabled:true,
      category:'Core tools'
    },
    {
      name:'Browser',
      description:'Navigate, inspect and automate web pages',
      icon:'globe',
      enabled:true,
      category:'Core tools'
    },
    {
      name:'Terminal',
      description:'Run commands in isolated workspaces',
      icon:'terminal',
      enabled:true,
      category:'Core tools'
    },
    {
      name:'Linear',
      description:'Track issues and project milestones',
      icon:'list-check',
      enabled:false,
      category:'Productivity'
    },
    {
      name:'Computer use',
      description:'Interact with native desktop applications',
      icon:'monitor',
      enabled:false,
      category:'Core tools'
    }
  ]
};
