// CMS cards retain their own summaries. These keys are internal detail IDs.
type CaseCopy = { title: string; description: string; heading: string; intro: string; body: string }

const examples = new Map<string, CaseCopy>([
  ['solution-proposal', {
    title: "Technical Proposal Example: Word + 2 Excel Trackers | Noumi",
    description: "Review a technical proposal in Word and two Excel trackers for the AsterVale RFP. See how the draft discloses the AV-026 gap and what the buyer must confirm.",
    heading: "Technical Proposal Example for an RFP",
    intro: "See how Noumi, an AI workspace for presales teams, turned nine AsterVale bid files into a technical proposal in Word and two Excel trackers. Follow one gap to §2.26.",
    body: `## How do the three files fit together?

Noumi used the RFP, buyer Q&A, quote and initial matrix to draft the technical proposal. The two Excel trackers link the buyer’s requirements to the Word sections reviewers need to check.

| File | What to review |
| --- | --- |
| Word proposal draft | Does the draft explain the architecture, disclose gaps and match the quote? |
| Buyer checklist (Excel) | Do all 56 buyer IDs point to the right Word sections? |
| RFP response matrix (Excel) | Does each of the 77 requirements have a response or an open action? |

### Why is AV-026 only partially met?

The [RFP compliance matrix example](/use-cases-library/rfp-compliance-matrix) marks AV-026 as partially met because administrators cannot centrally review private conversations. The Word draft discloses this limit in §2.26. The buyer still needs to confirm whether reviewing authorized evidence from shared project files would meet the requirement.

## What should reviewers check before submission?

Before submitting the technical proposal, check the architecture and access controls against the proposed deployment and product version. Keep AV-026 open in both trackers until the buyer responds. For revision and approval workflows, compare [proposal management software](https://noumi.ai/blog/proposal-management-software-for-presales-teams).`,
  }],
  ['rfp-compliance-matrix', {
    title: "RFP Compliance Matrix Example: 77 Requirements | Noumi",
    description: "See how Noumi maps 77 RFP requirements in Excel and records 12 open items in Word so bid teams can review product gaps, buyer questions, and contract terms.",
    heading: "RFP Compliance Matrix Example in Excel",
    intro: "See how Noumi, an AI workspace for presales teams, mapped 77 AsterVale RFP requirements in Excel and flagged 12 open items for review in Word.",
    body: `## How did the team find gaps?

Noumi compared the AsterVale RFP and buyer checklist with five reference files. Each Excel row links a requirement to its source. The Word list separates six questions for the buyer from six contract terms for internal review.

### Why did AV-026 lead to Q-01?

The buyer requested central review of employee conversations. The product guide rules out central administrator access to private conversations, so AV-026 is partially met. Q-01 asks whether reviewing shared project files would satisfy the buyer.

## How should the bid team track open items?

Record buyer questions separately from contract terms that need internal approval. In the AsterVale bid, keep Q-01 open until the buyer confirms whether evidence from shared project files satisfies AV-026. Use the [RFI clarification log](/resources/rfi-response-workbook-and-clarification-log) to record the original requirement, the question, its owner, and the buyer’s answer.

## How does the gap affect the bid?

Check the product version and deployment before reusing an answer. Keep the exception open until the buyer responds. See the disclosure in the [Technical Proposal example](/use-cases-library/solution-proposal) or learn [how to use AI for RFP responses](https://noumi.ai/blog/how-to-use-ai-for-rfps).`,
  }],
  ['architecture-deployment-diagrams', {
    title: "AI Architecture Diagram Generator: 3 Views | Noumi",
    description: "See how one design document becomes three architecture diagrams for review. Check product layers, on-premises network zones and backup paths before reuse.",
    heading: "AI Architecture Diagram Generator for Presales Reviews",
    intro: "Explore three diagrams from a Word design document in Noumi, an AI workspace for solutions engineers. Review product layers, on-premises network zones and recovery paths.",
    body: `## Three views of one design

Noumi used Architecture Design Doc.docx to draw three views.

| View | What to review |
| --- | --- |
| Product layers | How do the layers interact, and which services support them? |
| Network zones | Which zones does each traffic flow cross? |
| Backup and recovery | When do backups run, and who can access them? |

### Which diagram fits the meeting?

Use the product view in a [customer presentation](/use-cases-library/sales-presentation). For the [Technical Proposal](/use-cases-library/solution-proposal), show where traffic crosses the DMZ, application zone and data zone. Ask the operations owner to check access to backups.

## What changes after a revision?

Moving a service behind a firewall can affect both traffic and backups. Trace the revised route in the topology, then check whether the recovery path still works. Have the architect confirm both diagrams against the latest design.`,
  }],
  ['requirement-change-impact', {
    title: "Change Impact Analysis Example Across 6 Files | Noumi",
    description: "Trace a contract approval change across six project files. See how a Markdown report flags affected requirements and inconsistent process steps for review.",
    heading: "Change Impact Analysis Example for a Contract Approval Change",
    intro: "Trace a change to a contract approval workflow across six project files. See how Noumi, an AI workspace for presales teams, flagged conflicting instructions in a Markdown report for the process owner.",
    body: `## What does the change affect?

Noumi compared a new clarification with the business and functional requirements, user stories, process diagram and earlier clarification notes. The report identifies which sections to add, revise or remove.

### Who approves the contract?

Trace the approval step from the [process diagram](/use-cases-library/ai-flowchart-generator) to the functional requirement and user story. Check that the [acceptance criteria](/resources/deliverable-expectations-and-acceptance-criteria) name the same approver. If two files name different approvers, ask the process owner to confirm the decision before editing either file.

## How do you close the review?

The contract approval impact report flags dependencies across six files. Reviewers must update the affected documents and approve the new baseline. Run a [requirements traceability check](/use-cases-library/requirements-traceability-matrix) to catch references that still point to the old workflow.`,
  }],
  ['customer-evaluation-deck', {
    title: "Sales Presentation Example: 10 Slides and PDF | Noumi",
    description: "Review an editable 10-slide PowerPoint and matching PDF for AsterVale. See how the team presents two workflows, value assumptions and open pilot decisions.",
    heading: "Sales Presentation Example for a Customer Evaluation",
    intro: "See how Noumi, an AI workspace for presales teams, turned AsterVale’s proposal, talk track and ROI model into a 10-slide PowerPoint with speaker notes and a matching PDF.",
    body: `## What does the buyer see?

The sales presentation uses the [AsterVale Technical Proposal](/use-cases-library/solution-proposal) and meeting talk track to connect the buyer’s goals to two workflow demonstrations. The closing slides give the team a decision to discuss and criteria for a pilot.

### How should you read slide 8?

Slide 8 of the AsterVale sales presentation shows two first-year projections based on the [ROI model](/use-cases-library/roi-calculator). Keep the assumptions beside each estimate. On slides 9 and 10, confirm the pilot criteria and flag questions the buyer still needs to answer.

## Which version should you send?

If the scope or quote changes, update the PowerPoint and compare the speaker notes with the revised figures. Export a fresh PDF from the approved deck so the buyer sees the same numbers you presented.`,
  }],
  ["meeting-follow-up-action-plan", {
    title: "Client Meeting Follow-Up Email with Action Items | Noumi",
    description: "See how an AsterVale meeting recap becomes an unsent follow-up email, Word minutes, and an Excel action plan with pilot steps and approvals still open.",
    heading: "Meeting Follow-Up Email Example with Action Items",
    intro: "See how the AsterVale evaluation call becomes a follow-up email draft, Word meeting minutes, and an updated Excel action plan. The draft keeps pilot steps conditional and separates open approvals from agreed actions.",
    body: `## Client Meeting Follow-Up Email Example

After a customer evaluation call, recap the discussion, list the agreed actions, and identify the decisions still open. Use the [mutual action plan](/use-cases-library/mutual-action-plan) to confirm each owner and due date. When an action depends on approval, state the condition before anyone treats the date as a commitment.

### A Draft That Keeps the Pilot Tentative

Subject: AsterVale evaluation recap and next steps

Thank you for the evaluation discussion. I’ve included the meeting recap and updated action plan for review. The pilot steps remain tentative while security, contract, and finance approvals are open. Please confirm the action owners and proposed dates before we treat them as commitments.

This illustrative email excerpt is based on the unsent draft. The action plan records the following items for confirmation.

**A03 · Draft the pilot scorecard.** The plan lists Priya Nair as the supplier owner. The draft should separate preparation, review and rework. The transcript reports a commitment to draft it. Confirm the date and completion before treating it as agreed.

**A10 · Confirm test-account readiness.** The plan lists Priya Nair and Omar Shah as the supplier and customer owners. The target depends on the access-test steps and approval of written pilot conditions. Confirm readiness and the target date before giving anyone access.

Verify the source dates and owners before sending. The original draft leaves the pilot conditional and the next checkpoint unconfirmed.

## From Meeting Notes to an Email and Action Plan

Noumi checks the call transcript against the Word template, proposal, [customer evaluation deck](/use-cases-library/sales-presentation), and existing Excel action plan. The example produces Word minutes, an updated Excel action plan, and an unsent email draft.

## What to Confirm Before You Send

Before sending a meeting follow-up, confirm who owns each action, which dates they agreed to, and which approvals are still open. In the AsterVale example, A03 records a commitment to draft the scorecard, but its timing and completion still need checking. A10 stays tentative until the access checks are complete and the written pilot conditions are approved. Use the [meeting summary and follow-up skill](/resources/discovery-call-summary-and-follow-up-skill) to turn your own notes into a draft for review.`,
  }],
  ["documents-from-company-template", {
    title: "AI Document Generator for Word Templates | Noumi",
    description: "See how Noumi maps a Markdown project blueprint into a company Word template. Review the generated DOCX for heading styles, tables, images, and page breaks.",
    heading: "AI Document Generator for Company Word Templates",
    intro: "See a Markdown CRM project blueprint, related images, and a company Word template become a downloadable DOCX. Review how the content fits the template’s sections and styles before sharing.",
    body: `## Fill a Company Word Template from Markdown

Start with a structured Markdown draft, any images it references, and the Word template your team uses for client delivery. In this example, the source is the LangHub CRM project blueprint. The template supplies the target sections and Word styles, while the blueprint supplies the project content.

## Review the Generated DOCX

Noumi maps the blueprint into the supplied Word template and produces a downloadable DOCX for review. To see how the same approach works on a bid, open the [technical proposal example](/use-cases-library/solution-proposal). For a project that needs separate requirements deliverables, see the [BRD, FRD, user stories, and BPMN example](/use-cases-library/brd).

## What to Check Before You Share the Word File

Before sharing a generated DOCX, compare it with the company template and the source draft. Check heading styles, table and image readability, page breaks, and whether the source figures and labels carried over correctly. Replace any remaining placeholders or mark them for review. For a bid, use the [technical proposal format guide](/blog/technical-proposal-format) to check whether the draft covers the buyer’s requirements, scope, delivery, and pricing.`,
  }],
  ['requirements-consistency-check', {
    title: 'Requirements Traceability Review Example | Noumi',
    description: 'See how a CRM requirements review traces a contract approval gap from the FRD to the database schema and identifies what to verify before sign-off.',
    heading: 'Requirements Traceability Review Before Sign-Off',
    intro: 'See how Noumi checks a CRM requirements package against API documentation and a PostgreSQL schema. The Markdown review report records conflicting evidence and open questions before sign-off.',
    body: `## How to trace a requirement before sign-off

Start with the requirement ID and its source, then check how the API and database model support it. The LangHub CRM review records conflicting evidence, traceability gaps, and questions for the project team in a Markdown report.

### Finding CI-001 in the contract approval workflow

**Requirement.** FR-042–FR-050 describe a contract approval workflow that includes backup approvers.

**Evidence.** The supplied contracts table has no fields for approval stage, approver, or escalation timestamps. The report records a conditional traceability gap.

**What to confirm.** Ask whether the schema is a current snapshot or the target design. That answer determines whether the finding reflects a difference in implementation status or a gap in the proposed design.

## What to record for the next review

Keep the requirement IDs, source evidence, and open question together. The [requirements traceability matrix guide](/blog/requirement-traceability-matrix) explains how to track those links across a project. See the [change impact analysis example](/use-cases-library/change-impact-analysis) for a related review after approval requirements change.

## When a Requirement Is Ready for Sign-Off

Sign off on a requirement when the evidence supports the intended design and any conflicts are resolved. For CI-001, first confirm which version of the schema the team reviewed. If it reflects the current implementation, ask where the target design records approval stages and backup approvers. If it is the target schema and no other component records that information, keep the finding open and assign someone to resolve it. See the [RFP compliance matrix example](/use-cases-library/rfp-compliance-matrix) for a way to record evidence, product gaps, and questions that still need an answer.`,
  }],
  ['historical-win-loss-analysis', {
    title: 'Win/Loss Analysis Report Example from CRM Data | Noumi',
    description: 'Review a CRM win/loss report built from 40 historical records. See how 9 direct comparables and 18 adjacent records inform a bid review.',
    heading: 'Win/Loss Analysis Report Example',
    intro: 'Explore an HTML report that uses 40 historical CRM records to inform the AsterVale bid. See how the team separates 9 directly comparable deals from 18 records with related risks.',
    body: `## What the win/loss report covers

The AsterVale team needed to know which risks from earlier deals deserved a closer look. Noumi compared the opportunity brief and competitive comparison with 40 CRM records, then presented deal outcomes, charts, and evidence in an HTML report.

### How to read the comparison groups

The report separates 9 direct comparables from 18 records with related risks. The groups were selected for their relevance to AsterVale. Use their findings to plan buyer questions and review approval risks. The report does not estimate the probability of winning the bid.

## How to use the report in a bid review

Use the [buyer-priority competitor comparison](/use-cases-library/competitor-comparison) to check which trade-offs still apply to the current bid. For tracking outcomes across your own deals, use the [win/loss dashboard workbook](/resources/multi-deal-win-loss-and-competitor-dashboard).

## When the Sample Is Too Small to Act On

Use a small group of comparable deals to decide what to investigate before changing your bid strategy. The AsterVale report uses 40 CRM records, with only nine direct comparables. If a concern appears mainly in adjacent deals, ask whether it applies to this buyer and check what the CRM notes actually support. Use the [buyer interview and debrief guide](/resources/buyer-win-loss-interview-and-debrief-guide) to test whether buyers describe the same issue in their own words.`,
  }],
])

export function caseExample(slug: string) {
  return examples.get(slug)
}
