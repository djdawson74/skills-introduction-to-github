import type { Category, PlaybookSection } from '../types'

export const categories: Category[] = [
  { id: 'foundation', title: 'Foundation', icon: '🏗️' },
  { id: 'discovery', title: 'Discovery', icon: '🔍' },
  { id: 'elicitation', title: 'Elicitation', icon: '💬' },
  { id: 'documentation', title: 'Documentation', icon: '📝' },
  { id: 'analysis', title: 'Analysis', icon: '📊' },
  { id: 'delivery', title: 'Delivery', icon: '🚀' },
]

export const playbookSections: PlaybookSection[] = [
  {
    id: 'role-of-ba',
    title: 'Role of the Business Analyst',
    category: 'foundation',
    icon: '👤',
    description: 'Understand the BA role, core competencies, and how BAs create value across the project lifecycle.',
    blocks: [
      { type: 'paragraph', text: 'The Business Analyst (BA) serves as the bridge between business stakeholders and technical teams. BAs translate business needs into actionable requirements, ensure solutions deliver value, and facilitate communication across disciplines.' },
      { type: 'heading', text: 'Core Responsibilities' },
      { type: 'list', items: [
        'Understand business problems and opportunities',
        'Elicit, analyze, and document requirements',
        'Facilitate stakeholder communication and alignment',
        'Validate solutions against business objectives',
        'Support change management and adoption',
        'Maintain requirements traceability throughout the lifecycle',
      ]},
      { type: 'heading', text: 'Key Competencies' },
      { type: 'table', headers: ['Competency', 'Description', 'Why It Matters'], rows: [
        ['Analytical Thinking', 'Break down complex problems into manageable components', 'Enables clear requirement definition'],
        ['Communication', 'Articulate ideas to diverse audiences verbally and in writing', 'Prevents misalignment and rework'],
        ['Facilitation', 'Guide workshops, interviews, and decision sessions', 'Drives consensus among stakeholders'],
        ['Domain Knowledge', 'Understand the business context and industry', 'Produces relevant, practical requirements'],
        ['Technical Awareness', 'Grasp solution architecture and constraints', 'Writes feasible, testable requirements'],
        ['Adaptability', 'Navigate ambiguity and changing priorities', 'Keeps projects moving in agile environments'],
      ]},
      { type: 'tip', text: 'A great BA asks "why" before "what." Understanding the underlying business driver leads to better solutions than documenting surface-level requests.' },
    ],
    checklist: [
      { id: 'r1', text: 'Review project charter and business case' },
      { id: 'r2', text: 'Identify key stakeholders and their influence/interest' },
      { id: 'r3', text: 'Understand current-state processes and pain points' },
      { id: 'r4', text: 'Clarify project scope, constraints, and success criteria' },
      { id: 'r5', text: 'Establish communication plan and cadence' },
    ],
  },
  {
    id: 'stakeholder-analysis',
    title: 'Stakeholder Analysis',
    category: 'discovery',
    icon: '🤝',
    description: 'Identify, analyze, and engage stakeholders to build alignment and manage expectations.',
    blocks: [
      { type: 'paragraph', text: 'Stakeholder analysis is foundational to project success. It helps you understand who cares about the project, what they need, and how to engage them effectively.' },
      { type: 'heading', text: 'Stakeholder Identification' },
      { type: 'steps', items: [
        'Review organizational charts and project documentation',
        'Interview the project sponsor and key leaders',
        'Map upstream and downstream process owners',
        'Identify end users, customers, and impacted teams',
        'Consider regulatory, legal, and compliance stakeholders',
      ]},
      { type: 'heading', text: 'Power/Interest Grid' },
      { type: 'table', headers: ['Quadrant', 'Strategy', 'Engagement Level'], rows: [
        ['High Power, High Interest', 'Manage closely — key decision makers', 'Weekly updates, involve in decisions'],
        ['High Power, Low Interest', 'Keep satisfied — can block progress', 'Regular briefings, address concerns'],
        ['Low Power, High Interest', 'Keep informed — vocal advocates or critics', 'Newsletters, demos, feedback sessions'],
        ['Low Power, Low Interest', 'Monitor — minimal effort', 'Periodic updates as needed'],
      ]},
      { type: 'warning', text: 'Hidden stakeholders — those not initially identified — are a leading cause of late-stage requirement changes. Always ask "Who else is affected by this?"' },
    ],
    templates: [
      {
        id: 'stakeholder-register',
        title: 'Stakeholder Register Template',
        content: `| Name | Role | Department | Interest | Influence | Engagement Strategy | Contact |
|------|------|------------|----------|-----------|---------------------|---------|
| Jane Smith | VP Operations | Operations | High | High | Manage closely | jsmith@co.com |
| John Doe | End User Lead | Sales | High | Medium | Keep informed | jdoe@co.com |
| ... | ... | ... | ... | ... | ... | ... |`,
      },
      {
        id: 'raci-matrix',
        title: 'RACI Matrix Template',
        content: `| Activity | Sponsor | BA | Dev Lead | QA | End User |
|----------|---------|-----|----------|-----|----------|
| Define requirements | A | R | C | I | C |
| Approve scope | A | C | I | I | I |
| Build solution | I | C | R | C | I |
| User acceptance testing | I | C | C | C | R |

R = Responsible | A = Accountable | C = Consulted | I = Informed`,
      },
    ],
    checklist: [
      { id: 's1', text: 'Create stakeholder register with contact details' },
      { id: 's2', text: 'Plot stakeholders on power/interest grid' },
      { id: 's3', text: 'Define engagement strategy per stakeholder group' },
      { id: 's4', text: 'Identify potential conflicts between stakeholder needs' },
      { id: 's5', text: 'Schedule introductory meetings with key stakeholders' },
    ],
  },
  {
    id: 'current-state-analysis',
    title: 'Current State Analysis',
    category: 'discovery',
    icon: '🗺️',
    description: 'Document as-is processes, systems, and pain points to establish a baseline for improvement.',
    blocks: [
      { type: 'paragraph', text: 'Before defining the future state, you must thoroughly understand how things work today. Current state analysis reveals inefficiencies, bottlenecks, and integration points that inform solution design.' },
      { type: 'heading', text: 'What to Document' },
      { type: 'list', items: [
        'Business processes (step-by-step workflows)',
        'Systems and tools in use',
        'Data flows between systems and teams',
        'Roles and responsibilities',
        'Pain points, workarounds, and manual steps',
        'Volume metrics (transactions/day, users, error rates)',
        'Regulatory and compliance requirements',
      ]},
      { type: 'heading', text: 'Techniques' },
      { type: 'table', headers: ['Technique', 'Best For', 'Output'], rows: [
        ['Process walkthrough', 'Understanding end-to-end flows', 'Process map with swim lanes'],
        ['Job shadowing', 'Observing actual work patterns', 'Detailed task analysis'],
        ['System demo', 'Understanding tool capabilities', 'System inventory and data model'],
        ['Document review', 'Policies, SOPs, existing specs', 'Gap list and reference docs'],
        ['Data analysis', 'Quantifying problems', 'Metrics baseline report'],
      ]},
      { type: 'tip', text: 'Always validate your current state documentation with the people who do the work. Desk research alone misses the workarounds and tribal knowledge that matter most.' },
    ],
    checklist: [
      { id: 'c1', text: 'Map end-to-end process with swim lanes' },
      { id: 'c2', text: 'Document all systems and integration points' },
      { id: 'c3', text: 'Catalog pain points with severity ratings' },
      { id: 'c4', text: 'Gather baseline metrics where available' },
      { id: 'c5', text: 'Validate current state with process owners' },
    ],
  },
  {
    id: 'elicitation-techniques',
    title: 'Requirements Elicitation Techniques',
    category: 'elicitation',
    icon: '🎯',
    description: 'Proven techniques for uncovering business needs, constraints, and expectations from stakeholders.',
    blocks: [
      { type: 'paragraph', text: 'Elicitation is the art and science of drawing out requirements from stakeholders. No single technique works for every situation — skilled BAs select and combine approaches based on context.' },
      { type: 'heading', text: 'Technique Selection Guide' },
      { type: 'table', headers: ['Technique', 'When to Use', 'Group Size', 'Duration'], rows: [
        ['Interviews', 'Deep dive with individual experts', '1-on-1', '30–60 min'],
        ['Workshops', 'Collaborative brainstorming, prioritization', '5–15 people', '2–4 hours'],
        ['Surveys', 'Broad input from many stakeholders', 'Unlimited', 'Async'],
        ['Observation', 'Understanding actual vs. stated behavior', '1–3 people', '1–2 hours'],
        ['Prototyping', 'Validating UI/UX concepts early', '3–8 people', '1–2 hours'],
        ['Document Analysis', 'Existing specs, regulations, contracts', 'Solo', 'Varies'],
        ['Focus Groups', 'Gathering diverse user perspectives', '6–10 people', '1–2 hours'],
      ]},
      { type: 'heading', text: 'Interview Best Practices' },
      { type: 'ordered-list', items: [
        'Prepare open-ended questions in advance',
        'Start with broad context before drilling into specifics',
        'Use active listening — paraphrase to confirm understanding',
        'Ask about exceptions and edge cases, not just happy paths',
        'Probe with "Can you walk me through a recent example?"',
        'Document immediately after — memory fades fast',
        'Send summary back to interviewee for validation',
      ]},
      { type: 'heading', text: 'Workshop Facilitation Tips' },
      { type: 'list', items: [
        'Define clear objectives and agenda upfront',
        'Assign roles: facilitator, scribe, timekeeper',
        'Use visual tools (whiteboard, Miro, sticky notes)',
        'Timebox activities to maintain energy',
        'Capture decisions and action items in real time',
        'End with a recap of agreements and next steps',
      ]},
    ],
    templates: [
      {
        id: 'interview-guide',
        title: 'Stakeholder Interview Guide',
        content: `# Stakeholder Interview Guide

**Interviewee:** _______________
**Role:** _______________
**Date:** _______________
**Interviewer:** _______________

## Opening (5 min)
- Thank them for their time
- Explain purpose and how their input will be used
- Confirm time available and agenda

## Context Questions (10 min)
1. Can you describe your role and how it relates to [project area]?
2. What are your top priorities for this initiative?
3. What does success look like from your perspective?

## Current State (15 min)
4. Walk me through how you currently handle [process]?
5. What tools/systems do you use?
6. What works well today? What are the biggest frustrations?
7. How often does this happen? What volume are we talking about?

## Future State (15 min)
8. If you could change one thing, what would it be?
9. Are there any constraints we need to be aware of?
10. Who else should I talk to about this?

## Closing (5 min)
11. Is there anything else I should know?
12. Can I follow up if I have clarifying questions?
13. Summarize key points and confirm accuracy`,
      },
    ],
    checklist: [
      { id: 'e1', text: 'Define elicitation plan with techniques per stakeholder group' },
      { id: 'e2', text: 'Prepare interview guides and workshop agendas' },
      { id: 'e3', text: 'Schedule sessions with adequate lead time' },
      { id: 'e4', text: 'Send pre-read materials to participants' },
      { id: 'e5', text: 'Document and validate findings within 48 hours' },
    ],
  },
  {
    id: 'user-stories',
    title: 'User Stories & Acceptance Criteria',
    category: 'documentation',
    icon: '📋',
    description: 'Write clear user stories with testable acceptance criteria that drive development and validation.',
    blocks: [
      { type: 'paragraph', text: 'User stories are the primary vehicle for capturing functional requirements in agile environments. They focus on who needs what and why, leaving implementation details to the development team.' },
      { type: 'heading', text: 'User Story Format' },
      { type: 'paragraph', text: '**As a** [persona/role], **I want** [goal/desire], **so that** [business value/benefit].' },
      { type: 'heading', text: 'INVEST Criteria' },
      { type: 'table', headers: ['Letter', 'Principle', 'Guidance'], rows: [
        ['I', 'Independent', 'Stories should be self-contained where possible'],
        ['N', 'Negotiable', 'Details are discussed, not fixed in stone'],
        ['V', 'Valuable', 'Delivers clear benefit to users or business'],
        ['E', 'Estimable', 'Team can size the effort'],
        ['S', 'Small', 'Fits within a single sprint/iteration'],
        ['T', 'Testable', 'Has clear acceptance criteria'],
      ]},
      { type: 'heading', text: 'Writing Acceptance Criteria' },
      { type: 'paragraph', text: 'Use the **Given-When-Then** format for behavior-driven acceptance criteria:' },
      { type: 'list', items: [
        '**Given** [precondition/context]',
        '**When** [action/event]',
        '**Then** [expected outcome]',
      ]},
      { type: 'tip', text: 'Include negative scenarios and edge cases in acceptance criteria. "What happens when the field is empty?" prevents bugs that only surface in production.' },
      { type: 'warning', text: 'Avoid technical implementation in user stories. "As a user, I want a REST API endpoint" is a task, not a user story. Focus on user value.' },
    ],
    templates: [
      {
        id: 'user-story-template',
        title: 'User Story Template',
        content: `## User Story

**ID:** US-001
**Epic:** [Parent epic name]
**Priority:** Must Have / Should Have / Could Have / Won't Have
**Story Points:** [Estimate]

### Story
As a [role/persona],
I want [capability/action],
So that [business value/outcome].

### Acceptance Criteria
1. **Given** [context], **When** [action], **Then** [result]
2. **Given** [context], **When** [action], **Then** [result]
3. **Given** [context], **When** [action], **Then** [result]

### Notes / Dependencies
- [Any technical notes, dependencies, or open questions]

### Definition of Done
- [ ] Code complete and peer reviewed
- [ ] Unit tests passing
- [ ] Acceptance criteria verified
- [ ] Documentation updated`,
      },
    ],
    checklist: [
      { id: 'u1', text: 'Stories follow INVEST principles' },
      { id: 'u2', text: 'Each story has 2–5 acceptance criteria' },
      { id: 'u3', text: 'Edge cases and error scenarios covered' },
      { id: 'u4', text: 'Stories reviewed with product owner' },
      { id: 'u5', text: 'Dependencies identified and linked' },
    ],
  },
  {
    id: 'brd-frd',
    title: 'BRD & Functional Requirements',
    category: 'documentation',
    icon: '📄',
    description: 'Structure business and functional requirements documents for waterfall and hybrid projects.',
    blocks: [
      { type: 'paragraph', text: 'For projects requiring formal documentation, the Business Requirements Document (BRD) captures the "what" and "why," while the Functional Requirements Document (FRD) details the "how" from a system behavior perspective.' },
      { type: 'heading', text: 'BRD Structure' },
      { type: 'ordered-list', items: [
        'Executive Summary',
        'Business Objectives & Success Metrics',
        'Scope (In-Scope / Out-of-Scope)',
        'Stakeholder List',
        'Current State Overview',
        'Future State Vision',
        'Business Requirements (numbered)',
        'Assumptions & Constraints',
        'Risks & Dependencies',
        'Glossary',
        'Approval & Sign-off',
      ]},
      { type: 'heading', text: 'FRD Structure' },
      { type: 'ordered-list', items: [
        'Introduction & Purpose',
        'System Overview',
        'Functional Requirements (by module/feature)',
        'Non-Functional Requirements (performance, security, etc.)',
        'Data Requirements & Entity Relationships',
        'Interface Requirements (UI mockups, API specs)',
        'Business Rules',
        'Reporting Requirements',
        'Appendices (process flows, wireframes)',
      ]},
      { type: 'heading', text: 'Requirement Writing Standards' },
      { type: 'list', items: [
        'Use unique identifiers (BR-001, FR-001)',
        'Write in active voice: "The system shall..."',
        'Be atomic — one requirement per statement',
        'Make requirements testable and measurable',
        'Avoid ambiguous words: "fast," "user-friendly," "etc."',
        'State priority: Must / Should / Could / Won\'t',
      ]},
    ],
    templates: [
      {
        id: 'requirement-statement',
        title: 'Requirement Statement Template',
        content: `| ID | Priority | Requirement | Rationale | Source | Status |
|----|----------|-------------|-----------|--------|--------|
| FR-001 | Must | The system shall allow users to reset their password via email verification within 5 minutes of request. | Reduce helpdesk password reset tickets by 40% | Stakeholder Interview - Jane Smith | Approved |
| FR-002 | Should | The system shall display order history for the past 24 months. | Compliance requirement for financial records | Regulatory Review | Draft |
| NFR-001 | Must | The system shall support 500 concurrent users with page load times under 2 seconds. | Peak usage during month-end processing | Technical Architecture | Approved |`,
      },
    ],
    checklist: [
      { id: 'b1', text: 'All requirements have unique IDs' },
      { id: 'b2', text: 'Requirements are atomic and testable' },
      { id: 'b3', text: 'Priority assigned to each requirement' },
      { id: 'b4', text: 'Traceability to business objectives established' },
      { id: 'b5', text: 'Stakeholder review and sign-off obtained' },
    ],
  },
  {
    id: 'process-modeling',
    title: 'Process Modeling',
    category: 'analysis',
    icon: '🔄',
    description: 'Model business processes using BPMN, flowcharts, and swim lane diagrams to visualize workflows.',
    blocks: [
      { type: 'paragraph', text: 'Process models make complex workflows visible and discussable. They are essential for identifying bottlenecks, handoff points, and automation opportunities.' },
      { type: 'heading', text: 'BPMN Core Elements' },
      { type: 'table', headers: ['Symbol', 'Element', 'Usage'], rows: [
        ['○', 'Start/End Event', 'Where a process begins or completes'],
        ['▭', 'Activity/Task', 'A unit of work performed'],
        ['◇', 'Gateway', 'Decision point (exclusive, parallel, inclusive)'],
        ['→', 'Sequence Flow', 'Order of activities'],
        ['⬚', 'Pool/Lane', 'Organizational responsibility (swim lane)'],
        ['📄', 'Data Object', 'Information used or produced'],
      ]},
      { type: 'heading', text: 'Modeling Levels' },
      { type: 'list', items: [
        '**Level 0 (Context):** Single box showing the process in its environment',
        '**Level 1 (Overview):** Major phases and decision points (5–10 activities)',
        '**Level 2 (Detail):** Step-by-step tasks with roles and systems',
        '**Level 3 (Exception):** Error handling, escalations, alternate paths',
      ]},
      { type: 'tip', text: 'Model the happy path first, then layer in exceptions. Stakeholders validate the main flow quickly; exceptions often reveal the real complexity.' },
      { type: 'heading', text: 'When to Use Each Diagram Type' },
      { type: 'table', headers: ['Diagram', 'Best For'], rows: [
        ['Swim Lane (Cross-Functional Flowchart)', 'Showing handoffs between departments'],
        ['BPMN', 'Detailed process with gateways and events'],
        ['Value Stream Map', 'Identifying waste and cycle time'],
        ['User Journey Map', 'Customer experience across touchpoints'],
        ['Data Flow Diagram', 'How data moves between systems'],
      ]},
    ],
    checklist: [
      { id: 'p1', text: 'Define process boundaries (start and end triggers)' },
      { id: 'p2', text: 'Identify all actors/roles involved' },
      { id: 'p3', text: 'Map happy path before exceptions' },
      { id: 'p4', text: 'Validate model with process participants' },
      { id: 'p5', text: 'Annotate pain points and improvement opportunities' },
    ],
  },
  {
    id: 'prioritization',
    title: 'Prioritization & MoSCoW',
    category: 'analysis',
    icon: '⚖️',
    description: 'Prioritize requirements and features using MoSCoW, RICE, and value vs. effort frameworks.',
    blocks: [
      { type: 'paragraph', text: 'Not everything can be built at once. Effective prioritization ensures the team delivers maximum value within constraints of time, budget, and capacity.' },
      { type: 'heading', text: 'MoSCoW Method' },
      { type: 'table', headers: ['Category', 'Definition', 'Guideline'], rows: [
        ['Must Have', 'Critical for launch; project fails without it', '≤ 60% of effort'],
        ['Should Have', 'Important but not vital; painful to defer', '~20% of effort'],
        ['Could Have', 'Desirable if time permits', '~20% of effort'],
        ['Won\'t Have', 'Agreed out of scope for this release', 'Document for future'],
      ]},
      { type: 'heading', text: 'RICE Scoring' },
      { type: 'paragraph', text: 'Score = (Reach × Impact × Confidence) / Effort' },
      { type: 'table', headers: ['Factor', 'Scale', 'Question'], rows: [
        ['Reach', 'Users affected per quarter', 'How many people will this impact?'],
        ['Impact', '0.25 / 0.5 / 1 / 2 / 3', 'How much will it move the needle?'],
        ['Confidence', '50% / 80% / 100%', 'How sure are we about estimates?'],
        ['Effort', 'Person-months', 'How much work is required?'],
      ]},
      { type: 'heading', text: 'Value vs. Effort Matrix' },
      { type: 'list', items: [
        '**Quick Wins** (High Value, Low Effort): Do first',
        '**Major Projects** (High Value, High Effort): Plan carefully',
        '**Fill-Ins** (Low Value, Low Effort): Do if capacity allows',
        '**Time Sinks** (Low Value, High Effort): Avoid or defer',
      ]},
      { type: 'warning', text: 'Beware of "Must Have" inflation. If everything is Must Have, nothing is. Challenge stakeholders to rank, not just categorize.' },
    ],
    templates: [
      {
        id: 'moscow-template',
        title: 'MoSCoW Prioritization Worksheet',
        content: `| ID | Requirement | MoSCoW | Rationale | Dependencies |
|----|-------------|--------|-----------|--------------|
| FR-001 | User login with SSO | Must | Security compliance requirement | Identity provider setup |
| FR-002 | Dashboard with KPIs | Must | Primary user need per workshops | FR-001 |
| FR-003 | Export to PDF | Should | Requested by 3 of 8 stakeholders | FR-002 |
| FR-004 | Dark mode theme | Could | Nice-to-have per survey | None |
| FR-005 | Mobile app | Won't | Out of scope for Phase 1 | N/A |`,
      },
    ],
    checklist: [
      { id: 'pr1', text: 'All requirements categorized using agreed framework' },
      { id: 'pr2', text: 'Must Haves validated against project success criteria' },
      { id: 'pr3', text: 'Stakeholders aligned on Won\'t Haves' },
      { id: 'pr4', text: 'Dependencies mapped between prioritized items' },
      { id: 'pr5', text: 'Prioritization reviewed at each sprint/release planning' },
    ],
  },
  {
    id: 'gap-analysis',
    title: 'Gap Analysis',
    category: 'analysis',
    icon: '📐',
    description: 'Compare current and future states to identify gaps and define the roadmap to close them.',
    blocks: [
      { type: 'paragraph', text: 'Gap analysis bridges the space between where you are (current state) and where you need to be (future state). It quantifies the work required and informs roadmap planning.' },
      { type: 'heading', text: 'Gap Analysis Steps' },
      { type: 'ordered-list', items: [
        'Document the current state (processes, systems, capabilities)',
        'Define the target future state (vision, objectives, requirements)',
        'Identify gaps across people, process, technology, and data',
        'Assess gap severity and impact on business objectives',
        'Propose solutions or initiatives to close each gap',
        'Estimate effort, cost, and timeline for gap closure',
        'Prioritize gaps and create a phased roadmap',
      ]},
      { type: 'heading', text: 'Types of Gaps' },
      { type: 'table', headers: ['Gap Type', 'Example', 'Typical Solution'], rows: [
        ['Process', 'Manual approval takes 5 days', 'Workflow automation'],
        ['Technology', 'No integration between CRM and ERP', 'API development / middleware'],
        ['People/Skills', 'Team lacks data analytics capability', 'Training or hiring'],
        ['Data', 'Customer data spread across 4 systems', 'Master data management'],
        ['Policy', 'No standard escalation procedure', 'Policy documentation and training'],
      ]},
      { type: 'tip', text: 'Frame gaps in terms of business impact, not just technical deficiency. "We lack an API" is less compelling than "Order processing takes 3x longer due to manual data entry between systems."' },
    ],
    templates: [
      {
        id: 'gap-analysis-template',
        title: 'Gap Analysis Matrix',
        content: `| Area | Current State | Future State | Gap | Severity | Proposed Solution | Effort | Priority |
|------|---------------|--------------|-----|----------|-------------------|--------|----------|
| Order Processing | Manual entry into 3 systems | Single automated workflow | No integration; 4hr/order | High | Build order orchestration API | 3 sprints | Must |
| Reporting | Excel-based monthly reports | Real-time dashboard | No live data access | Medium | BI dashboard on data warehouse | 2 sprints | Should |
| User Training | Ad-hoc onboarding | Structured LMS program | High error rate in first 30 days | Medium | Create training modules | 1 sprint | Should |`,
      },
    ],
    checklist: [
      { id: 'g1', text: 'Current and future states documented and validated' },
      { id: 'g2', text: 'Gaps categorized by type (people/process/tech/data)' },
      { id: 'g3', text: 'Severity and business impact assessed for each gap' },
      { id: 'g4', text: 'Solutions proposed with effort estimates' },
      { id: 'g5', text: 'Roadmap created with phased gap closure plan' },
    ],
  },
  {
    id: 'traceability',
    title: 'Requirements Traceability',
    category: 'delivery',
    icon: '🔗',
    description: 'Maintain bidirectional traceability from business objectives through to test cases and deployed features.',
    blocks: [
      { type: 'paragraph', text: 'Traceability ensures every requirement is linked to a business need and verified through testing. It enables impact analysis when changes occur and demonstrates audit compliance.' },
      { type: 'heading', text: 'Traceability Chain' },
      { type: 'paragraph', text: 'Business Objective → Business Requirement → Functional Requirement → User Story → Test Case → Deployed Feature' },
      { type: 'heading', text: 'Benefits' },
      { type: 'list', items: [
        'Impact analysis: understand what changes when a requirement changes',
        'Coverage analysis: ensure all requirements are tested',
        'Scope validation: confirm every feature traces to business value',
        'Audit compliance: demonstrate regulatory adherence',
        'Regression planning: identify tests to re-run after changes',
      ]},
      { type: 'heading', text: 'Maintaining Traceability in Agile' },
      { type: 'list', items: [
        'Link user stories to parent epics and business objectives in your ALM tool',
        'Include requirement IDs in acceptance criteria',
        'Map test cases to user story IDs',
        'Review traceability during sprint reviews',
        'Use tags/labels for cross-cutting concerns (security, compliance)',
      ]},
      { type: 'warning', text: 'Traceability is a means, not an end. Keep it lightweight enough that the team actually maintains it. A simple spreadsheet beats an abandoned enterprise tool.' },
    ],
    templates: [
      {
        id: 'traceability-matrix',
        title: 'Requirements Traceability Matrix',
        content: `| Business Obj | BR ID | FR ID | User Story | Test Case | Status | Notes |
|--------------|-------|-------|------------|-----------|--------|-------|
| Reduce processing time 50% | BR-001 | FR-003 | US-012 | TC-045 | Passed | Automated workflow |
| Reduce processing time 50% | BR-001 | FR-004 | US-013 | TC-046 | In Progress | Exception handling |
| Improve data accuracy | BR-002 | FR-007 | US-020 | TC-060 | Not Started | Validation rules |
| Regulatory compliance | BR-003 | FR-010 | US-025 | TC-070 | Passed | Audit trail feature |`,
      },
    ],
    checklist: [
      { id: 't1', text: 'Traceability matrix created and maintained' },
      { id: 't2', text: 'Every FR links to at least one business requirement' },
      { id: 't3', text: 'Test cases mapped to requirements' },
      { id: 't4', text: 'Orphan requirements (no business link) identified and resolved' },
      { id: 't5', text: 'Matrix updated when requirements change' },
    ],
  },
  {
    id: 'uat',
    title: 'UAT & Solution Validation',
    category: 'delivery',
    icon: '✅',
    description: 'Plan and execute User Acceptance Testing to validate the solution meets business needs before go-live.',
    blocks: [
      { type: 'paragraph', text: 'User Acceptance Testing (UAT) is the final validation that the solution works for real users in real scenarios. The BA plays a central role in planning, facilitating, and documenting UAT.' },
      { type: 'heading', text: 'UAT Planning Checklist' },
      { type: 'ordered-list', items: [
        'Define UAT scope aligned with prioritized requirements',
        'Identify UAT participants (representative end users)',
        'Create UAT test scenarios from acceptance criteria',
        'Prepare test data and environment',
        'Schedule UAT sessions with adequate time',
        'Define pass/fail criteria and defect severity levels',
        'Establish sign-off process and approvers',
      ]},
      { type: 'heading', text: 'Defect Severity Levels' },
      { type: 'table', headers: ['Severity', 'Definition', 'Action'], rows: [
        ['Critical', 'System unusable; no workaround', 'Block release; fix immediately'],
        ['High', 'Major feature broken; workaround difficult', 'Fix before release'],
        ['Medium', 'Feature impaired; workaround exists', 'Fix or defer with approval'],
        ['Low', 'Cosmetic or minor inconvenience', 'Log for future release'],
      ]},
      { type: 'heading', text: 'BA Role During UAT' },
      { type: 'list', items: [
        'Facilitate test sessions and answer business questions',
        'Triage defects: is it a bug, a change request, or user error?',
        'Distinguish between defects and new requirements',
        'Track test execution progress and results',
        'Prepare UAT summary report for stakeholders',
        'Coordinate sign-off from business approvers',
      ]},
      { type: 'tip', text: 'Involve actual end users, not just managers. The people who do the work daily will find issues that demo audiences miss.' },
    ],
    templates: [
      {
        id: 'uat-scenario',
        title: 'UAT Test Scenario Template',
        content: `| Test ID | Requirement | Scenario | Steps | Expected Result | Actual Result | Status | Tester | Date |
|---------|-------------|----------|-------|-----------------|---------------|--------|--------|------|
| UAT-001 | FR-003 | User resets password | 1. Click "Forgot Password" 2. Enter email 3. Click reset link 4. Enter new password | Password updated; user can log in | | Not Run | | |
| UAT-002 | FR-007 | Manager approves request | 1. Log in as manager 2. Navigate to pending approvals 3. Review and approve | Request status changes to Approved; requester notified | | Not Run | | |`,
      },
      {
        id: 'uat-signoff',
        title: 'UAT Sign-Off Template',
        content: `# UAT Sign-Off Document

**Project:** _______________
**Release:** _______________
**UAT Period:** _______________

## Summary
- Total test scenarios: ___
- Passed: ___
- Failed: ___
- Deferred: ___

## Open Defects
| ID | Severity | Description | Disposition |
|----|----------|-------------|-------------|
| | | | |

## Sign-Off
I confirm that User Acceptance Testing has been completed and the solution meets the agreed business requirements for release.

| Name | Role | Signature | Date |
|------|------|-----------|------|
| | Business Owner | | |
| | BA Lead | | |
| | QA Lead | | |`,
      },
    ],
    checklist: [
      { id: 'uat1', text: 'UAT plan approved by business owner' },
      { id: 'uat2', text: 'Test scenarios cover all Must Have requirements' },
      { id: 'uat3', text: 'Test environment mirrors production configuration' },
      { id: 'uat4', text: 'All critical and high defects resolved' },
      { id: 'uat5', text: 'Formal sign-off obtained from approvers' },
    ],
  },
  {
    id: 'change-management',
    title: 'Change Management & Handoff',
    category: 'delivery',
    icon: '🔄',
    description: 'Manage requirement changes, control scope, and ensure smooth handoff to operations and support teams.',
    blocks: [
      { type: 'paragraph', text: 'Requirements change — that is inevitable. A disciplined change management process ensures changes are evaluated, approved, and communicated without derailing the project.' },
      { type: 'heading', text: 'Change Control Process' },
      { type: 'ordered-list', items: [
        'Change request submitted with business justification',
        'BA assesses impact on scope, timeline, cost, and dependencies',
        'Change review board evaluates and prioritizes',
        'Approved changes incorporated into backlog/plan',
        'Traceability matrix and documentation updated',
        'Stakeholders notified of approved changes',
      ]},
      { type: 'heading', text: 'Change Request Assessment' },
      { type: 'table', headers: ['Dimension', 'Questions to Answer'], rows: [
        ['Scope', 'What requirements are added, modified, or removed?'],
        ['Schedule', 'How does this affect the timeline and milestones?'],
        ['Cost', 'What additional budget or resources are needed?'],
        ['Quality', 'Does this introduce new risks or testing needs?'],
        ['Dependencies', 'What other work is affected?'],
        ['Stakeholders', 'Who needs to approve this change?'],
      ]},
      { type: 'heading', text: 'Project Handoff Deliverables' },
      { type: 'list', items: [
        'Final requirements documentation (BRD/FRD or backlog)',
        'Process documentation and SOPs',
        'Training materials and user guides',
        'Traceability matrix (final state)',
        'Known issues and deferred items list',
        'Support runbook and escalation paths',
        'Lessons learned document',
      ]},
      { type: 'tip', text: 'Schedule a formal handoff meeting with operations/support. Walking through the solution live prevents the "throw it over the wall" anti-pattern.' },
    ],
    templates: [
      {
        id: 'change-request',
        title: 'Change Request Form',
        content: `# Change Request

**CR ID:** CR-___
**Date Submitted:** ___
**Requested By:** ___
**Priority:** Critical / High / Medium / Low

## Description
[What is being requested and why?]

## Business Justification
[What business value does this change deliver?]

## Impact Assessment
| Dimension | Impact | Details |
|-----------|--------|---------|
| Scope | High/Med/Low | |
| Schedule | +X days/sprints | |
| Cost | +$X or X hours | |
| Dependencies | | |

## Recommendation
[ ] Approve  [ ] Defer  [ ] Reject

**BA Assessment:** ___
**Approver Decision:** ___
**Date:** ___`,
      },
    ],
    checklist: [
      { id: 'cm1', text: 'Change control process defined and communicated' },
      { id: 'cm2', text: 'All changes logged with impact assessment' },
      { id: 'cm3', text: 'Approved changes reflected in documentation' },
      { id: 'cm4', text: 'Handoff deliverables complete and reviewed' },
      { id: 'cm5', text: 'Lessons learned session conducted' },
    ],
  },
]

export function getSectionById(id: string): PlaybookSection | undefined {
  return playbookSections.find((s) => s.id === id)
}

export function getSectionsByCategory(categoryId: string): PlaybookSection[] {
  return playbookSections.filter((s) => s.category === categoryId)
}

export function searchPlaybook(query: string): PlaybookSection[] {
  const q = query.toLowerCase().trim()
  if (!q) return []
  return playbookSections.filter((section) => {
    const inTitle = section.title.toLowerCase().includes(q)
    const inDesc = section.description.toLowerCase().includes(q)
    const inBlocks = section.blocks.some((b) => {
      if (b.text?.toLowerCase().includes(q)) return true
      if (b.items?.some((i) => i.toLowerCase().includes(q))) return true
      if (b.rows?.some((row) => row.some((cell) => cell.toLowerCase().includes(q)))) return true
      return false
    })
    const inTemplates = section.templates?.some(
      (t) => t.title.toLowerCase().includes(q) || t.content.toLowerCase().includes(q),
    )
    return inTitle || inDesc || inBlocks || inTemplates
  })
}
