// Interview prep pack, unlocked after the certificate: what you built, resume points, likely questions.
// Built from each project's own milestones, concepts and pitfalls, plus a question bank per track.
import type { Project, TrackId } from './projects';
import { TRACKS } from './projects';

export type QA = { q: string; tip?: string };
export type InterviewPack = {
  pitch: string;
  built: { week: string; what: string }[];
  bullets: string[];
  metricHint: string;
  project: QA[];
  concepts: QA[];
  track: QA[];
  behaviour: QA[];
  flow: { step: string; what: string }[];
  mockPrompt: string;
};

// Lower-case the first letter, but leave acronyms (ALU, I2C, PWM, SOC, RV32I) alone.
const lc = (s: string) => (/^[A-Z0-9]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const noParens = (s: string) => s.replace(/\s*\(.*?\)/g, '').trim();
const trimDot = (s: string) => s.replace(/[.\s]+$/, '');

const METRIC: Record<TrackId, string> = {
  ml: 'a test-set number: accuracy, F1, RMSE or mAP, and the baseline you beat',
  vlsi: 'tests passed, functional coverage %, worst slack at your clock, maximum clock frequency, or cell/LUT count',
  robotics: 'success rate over N runs, lap time, settling time or overshoot',
  embedded: 'sampling rate, uptime without crashes, latency, or power saved with sleep',
  ev: 'error vs a reference (e.g. SOC RMSE %), range vs the official figure, or efficiency %',
};

const TRACK_QS: Record<TrackId, QA[]> = {
  ml: [
    { q: 'How did you split train, validation and test data, and how did you avoid data leakage?', tip: 'Say exactly when you split and which steps (scaling, encoding) were fitted on training data only.' },
    { q: 'How would you know your model is overfitting? What did you do about it?', tip: 'Compare training vs validation scores; mention regularisation, more data, early stopping or a simpler model.' },
    { q: 'Why did you choose this metric for your problem?', tip: 'Link it to the cost of mistakes (e.g. F1 when classes are imbalanced).' },
    { q: 'Explain the bias–variance trade-off with an example from your project.' },
    { q: 'What would you try next to improve the model, and why?' },
    { q: 'How would you deploy this and know it still works a month later?', tip: 'Monitoring, data drift, retraining.' },
  ],
  vlsi: [
    { q: 'Blocking vs non-blocking assignments: where did you use each, and why?', tip: 'Non-blocking (<=) in clocked always blocks, blocking (=) in combinational logic.' },
    { q: 'How did you prove your design works? What does your testbench check?', tip: 'Self-checking tests, edge cases, waveforms you inspected.' },
    { q: 'What are setup and hold time? What limits your design’s clock frequency?' },
    { q: 'What’s the difference between simulation and synthesis? Did anything simulate but not synthesise?' },
    { q: 'Moore vs Mealy: which kind of FSM did you use and why?' },
    { q: 'What would change to run this on a real FPGA?' },
    { q: 'How do you know your verification is complete? What is the difference between code and functional coverage?', tip: 'Mention a verification plan, covergroups, assertions and closing coverage holes.' },
    { q: 'A path fails setup timing. Name three ways to fix it.', tip: 'Pipeline, restructure or reduce logic depth, upsize cells, or relax the clock if the spec allows.' },
  ],
  embedded: [
    { q: 'Polling vs interrupts: where did you use each?', tip: 'Keep ISRs short; do the work in the main loop or a task.' },
    { q: 'Why must variables shared with an interrupt be volatile?' },
    { q: 'Compare I2C, SPI and UART, and say why your parts use the bus they use.' },
    { q: 'Your sensor reads nothing. How do you debug it step by step?', tip: 'Power and ground, wiring vs pin map, address scan, Serial prints, datasheet timing.' },
    { q: 'Why avoid delay() in real firmware? How did you keep things non-blocking?' },
    { q: 'How would you cut power consumption for a battery-powered version?' },
  ],
  robotics: [
    { q: 'Explain P, I and D. What happened when you changed each gain?', tip: 'Describe the behaviour you saw: oscillation, slow response, steady-state error.' },
    { q: 'How do you handle noisy sensor readings?', tip: 'Averaging, filters, thresholds with hysteresis.' },
    { q: 'Open-loop vs closed-loop control: which parts of your robot are which?' },
    { q: 'What would break when moving from simulation to a real robot?' },
    { q: 'How did you test that the behaviour is reliable, not just working once?' },
    { q: 'If you used ROS 2: topics vs services vs actions, and where you used each.' },
  ],
  ev: [
    { q: 'What decides an EV’s range, and which force dominates at highway speed?' },
    { q: 'Explain SOC, SOH and C-rate with numbers from your project.' },
    { q: 'Why does a battery pack need cell balancing?' },
    { q: 'What protections does a battery or charger need, and why each one?' },
    { q: 'How did you check your model against real data or physics?' },
    { q: 'What simplifications did you make, and how might they change the result?' },
  ],
};

const BEHAVIOUR: QA[] = [
  { q: 'Walk me through your project in 2 minutes.', tip: 'Problem → what you built → one hard part → result with a number.' },
  { q: 'What was the hardest bug, and how did you find it?', tip: 'Tell it as a story: symptom, what you checked, the cause, the fix.' },
  { q: 'How did you use AI tools in this project, and how did you check their output?', tip: 'Be honest: say what you used them for and how you verified it.' },
  { q: 'What would you improve with two more weeks?' },
  { q: 'If you started again from scratch, what would you do differently?' },
];

export function interviewPack(p: Project, opts: { repo?: string | null; distinction?: boolean; verify?: string } = {}): InterviewPack {
  const tools = Array.from(new Set(p.tools.slice(0, 4).map(noParens))).join(', ');
  const concepts = Array.from(new Set(p.milestones.flatMap((m) => m.concepts)));
  const pitfalls = Array.from(new Set(p.milestones.flatMap((m) => m.pitfalls))).slice(0, 4);
  const track = TRACKS[p.track].name;

  const project: QA[] = [
    { q: `Walk me through ${p.title}. What does it do, and how is it structured?`, tip: 'Open your GitHub README while you answer; point to the folders week1–week4.' },
    ...p.milestones.map((m, i) => ({ q: `Week ${i + 1}, “${m.title}”: ${trimDot(m.goal)}. How did you do it, and how did you check it worked?`, tip: `Mention: ${m.tasks.slice(0, 2).map((t) => lc(trimDot(t))).join('; ')}.` })),
    { q: `Why did you use ${p.tools.slice(0, 2).join(' and ')}? What alternatives exist?` },
    ...pitfalls.map((x) => ({ q: `A common mistake here is “${lc(trimDot(x))}”. Did you run into it, and how did you avoid or fix it?` })),
  ];

  return {
    pitch: `I built ${p.title}. The aim was to ${lc(trimDot(p.summary))}. I worked in four weekly milestones (${p.milestones.map((m) => m.title).join(', ')}), each reviewed on GitHub. The result: ${lc(trimDot(p.outcome))}.`,
    built: p.milestones.map((m, i) => ({ week: `Week ${i + 1}: ${m.title}`, what: trimDot(m.goal) })),
    bullets: [
      `Built ${p.title} using ${tools}: ${lc(trimDot(p.outcome))}.`,
      `Delivered in 4 reviewed weekly milestones (${p.milestones.map((m) => m.title).join(' → ')}), with code, results and a demo on GitHub${opts.repo ? ` (${opts.repo.replace('https://', '')})` : ''}.`,
      `Applied ${concepts.slice(0, 4).map(lc).join(', ')}; [add your measured result here].`,
      `Completed Altrion Winter Cohort 01${opts.distinction ? ' with Distinction' : ''} (${track} track), verified certificate${opts.verify ? `: ${opts.verify.replace('https://', '')}` : ''}.`,
    ],
    metricHint: METRIC[p.track],
    project,
    concepts: concepts.slice(0, 8).map((c) => ({ q: `Explain ${lc(c)} in simple words, with an example from your project.` })),
    track: TRACK_QS[p.track],
    behaviour: BEHAVIOUR,
    flow: [
      { step: 'Introduce yourself (1 min)', what: 'Year, branch, track, and one line about this project.' },
      { step: 'Project deep-dive (10–15 min)', what: 'They pick your project from your resume: structure, one tricky part, your decisions and results.' },
      { step: 'Concept checks (5–10 min)', what: `Basics from the ${track} track, often tied to what you built.` },
      { step: 'Problem solving', what: 'A debugging story, or “what would you do if…” about your project.' },
      { step: 'What next + your questions', what: 'What you’d improve, then ask them 1–2 questions about the team or role.' },
    ],
    mockPrompt: [
      `Act as a technical interviewer for a ${track} internship. Interview me about my project.`,
      `My project: ${p.title} (${p.level}). ${p.summary}`,
      `Tools: ${p.tools.join(', ')}.`,
      `What I built, week by week: ${p.milestones.map((m, i) => `Week ${i + 1} ${m.title}: ${m.goal}`).join(' ')}`,
      `Key concepts: ${concepts.slice(0, 8).join(', ')}.`,
      'Ask me one question at a time (mix project deep-dive, concepts and one debugging story). Wait for my answer. Then score it out of 10, say what was missing, and show a better answer outline in 3–4 bullets. After 6 questions, give me an overall summary and the 3 topics to revise.',
    ].join('\n\n'),
  };
}
