/*
  DP6MD002 "Locked Out?" answer-planning trainer: practice questions
  ------------------------------------------------------------------
  To add or edit a question, copy one { ... } block.
    id        : short unique id (used to save drafts)
    part      : label shown on the tile
    marks     : marks available (sets the exam-pace timer)
    command   : the command word
    lens      : which lens it mainly tests
    colour    : accent colour
    question  : the full question
    checklist : the points a strong answer includes (students tick what their plan covered)
    trap      : the common mistake
    plan      : a model structure
*/

const PLAN_QUESTIONS = [
  {
    id: "q1a", part: "Q1(a)", marks: 10, command: "Explain", lens: "The technology", colour: "#ff6b8b",
    question: "Explain how client-side scanning differs from server-side scanning, and why critics say it undermines end-to-end encryption.",
    checklist: [
      "Defined end-to-end encryption, including who holds the keys",
      "Explained that server-side scanning needs the provider to be able to read the content",
      "Explained that client-side scanning checks content on the device before it is encrypted",
      "Explained why critics say client-side scanning breaks the E2EE promise",
      "Used at least one real example from the case study (e.g. the Online Safety Act or Chat Control)"
    ],
    trap: "Writing a history of encryption. 'Explain' means how and why, not a timeline.",
    plan: ["Define E2EE and who holds the keys", "Contrast server-side and client-side scanning", "Consequence: why critics say it breaks the promise, with an example"]
  },
  {
    id: "q1b", part: "Q1(b)", marks: 25, command: "Evaluate", lens: "The ethics", colour: "#3ddc97",
    question: "Ofcom issues a s.121 notice to a UK messaging app. Using two ethical frameworks, evaluate whether the company should comply.",
    checklist: [
      "Named two ethical frameworks (e.g. utilitarianism, deontology, virtue ethics)",
      "Applied the first framework to the decision, not just defined it",
      "Applied the second framework to the decision, not just defined it",
      "Showed where the two frameworks agree",
      "Showed where the two frameworks conflict",
      "Weighed child safety against everyone's privacy and security",
      "Reached a reasoned judgement on whether the company should comply"
    ],
    trap: "Defining each framework for a paragraph, then never applying it to the case.",
    plan: ["Framework A applied to the s.121 notice", "Framework B applied to the s.121 notice", "Where they agree and where they clash", "Judgement: comply or not, and why"]
  },
  {
    id: "q1c", part: "Q1(c)", marks: 15, command: "Discuss", lens: "The profession", colour: "#9d8cff",
    question: "An engineer finds their company has quietly disabled encryption for one country's users. Discuss what they should do, with reference to a professional code.",
    checklist: [
      "Named at least one professional code (BCS, ACM or IEEE)",
      "Picked out the specific duties that apply (e.g. public interest, honesty, competence, integrity)",
      "Considered the engineer's options: raise it internally, refuse, or report externally",
      "Linked each option back to a code duty",
      "Considered the personal risks to the engineer",
      "Recognised the limits of what a code can demand",
      "Finished with a clear recommendation"
    ],
    trap: "Listing every clause of the code. Pick the two or three duties that really fit.",
    plan: ["Duty → option → consequence", "Repeat for a second (and third) option", "Recommendation"]
  },
  {
    id: "q2a", part: "Q2(a)", marks: 15, command: "Outline and assess", lens: "The law", colour: "#ff6b8b",
    question: "Choose three laws, regulations or court cases that shape UK lawful access. For each, outline what it requires and assess one strength or weakness.",
    checklist: [
      "Chose three distinct sources that do different jobs (e.g. IPA 2016, OSA 2023, HRA 1998 and Article 8)",
      "Outlined what the first one requires and how it touches encryption",
      "Outlined what the second one requires and how it touches encryption",
      "Outlined what the third one requires and how it touches encryption",
      "Gave a strength or weakness for each one",
      "Linked each one back to the case study"
    ],
    trap: "Picking three laws that say the same thing, or describing them with no link to encryption.",
    plan: ["Law 1: what it says → how it applies → strength or weakness", "Law 2: the same three steps", "Law 3: the same three steps (about five marks each)"]
  },
  {
    id: "q2b", part: "Q2(b)", marks: 20, command: "Discuss", lens: "The law", colour: "#3ddc97",
    question: "'National law cannot govern global technology.' Discuss, using the Apple case and at least one other example.",
    checklist: [
      "Explained where national law reaches its limits (global products, clashing legal systems)",
      "Used the Apple case as evidence (a UK order, a US company, users beyond the UK)",
      "Noted that companies can withdraw a feature or leave a market",
      "Used a second example (e.g. Signal and WhatsApp, or the EU's Chat Control proposal)",
      "Considered whether international or European law can fill the gap",
      "Gave a clear verdict on the statement"
    ],
    trap: "Retelling the Apple story. Use it as evidence for an argument, not as the answer.",
    plan: ["Where national law hits its limits", "Apple as evidence", "A second example", "Can international law help?", "Verdict on the statement"]
  },
  {
    id: "q2c", part: "Q2(c)", marks: 15, command: "Recommend", lens: "The profession", colour: "#9d8cff",
    question: "Recommend how a technology company should prepare for future demands to weaken security, with reference to quality assurance and professional standards.",
    checklist: [
      "Made specific recommendations, not a general wish list",
      "Included quality assurance measures (e.g. security reviews, threat modelling, independent audit, change control)",
      "Referred to professional standards (e.g. BCS, ACM or IEEE duties, ISO/IEC 27001)",
      "Linked each recommendation to a risk from the case study",
      "Justified why each recommendation would work",
      "Prioritised: said which recommendation matters most"
    ],
    trap: "Vague advice like 'follow the law' or 'be ethical', with no how or why.",
    plan: ["Risk → action → standard it meets", "Repeat for three recommendations", "Finish with your priority"]
  }
];
