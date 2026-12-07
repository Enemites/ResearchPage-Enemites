export interface ResearchArea {
  index: string;
  id: string;
  title: string;
  description: string;
  focus: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
}

export interface CollectiveStage {
  step: string;
  label: string;
  summary: string;
}

export interface ResearchPaper {
  id: string;
  docId: string;
  category: string;
  date: string;
  title: string;
  authors: string;
  verification: string;
  summary: string;
  topics: string[];
  href: string;
  theoremsHref: string;
  citeHref: string;
}

export interface EmpiricalRow {
  id: string;
  law: string;
  theorem: string;
  baseline: string;
  sprintLp: string;
  delta: string;
  counterfactualCode: string;
  counterfactualNote: string;
}

export interface MethodologyPrinciple {
  title: string;
  description: string;
}

export const researchAreas: ResearchArea[] = [
  {
    index: '01',
    id: 'area-cognitive',
    title: 'Cognitive & Neural Infrastructure',
    description:
      'Architecting local plasticity, hard-isolated parallel streams, and hardware-native neural primitives designed directly around modern silicon memory hierarchies.',
    focus: 'Local Plasticity · Parallel Streams · GPU Kernels',
    image: '/images/area-cognitive.webp',
    imageWidth: 738,
    imageHeight: 592,
    imageAlt: 'Woodblock architectural illustration of parallel silicon strata and arched neural signal conduits',
  },
  {
    index: '02',
    id: 'area-world-models',
    title: 'World Models & Simulation',
    description:
      'Engineering context-aware simulation engines where internal state evolves with logical depth, causal consistency, and continuous adaptation across interactive scenarios.',
    focus: 'World Models · Causal Dynamics · State Trajectories',
    image: '/images/area-world-models.webp',
    imageWidth: 840,
    imageHeight: 616,
    imageAlt: 'Woodblock architectural illustration of terraced topographic plateaus with sweeping orbital state trajectories',
  },
  {
    index: '03',
    id: 'area-verification',
    title: 'Formal Proof & Ground Truth',
    description:
      'Machine-checked theorems in Lean 4, hardware energy telemetry, and strict counterfactual falsification gates that test every claim before it reaches scale.',
    focus: 'Lean 4 Proofs · Hardware Telemetry · Falsification',
    image: '/images/area-verification.webp',
    imageWidth: 840,
    imageHeight: 782,
    imageAlt: 'Woodblock architectural illustration of balanced monolith pillars beneath a precision measurement arc',
  },
];

export const collectiveStages: CollectiveStage[] = [
  {
    step: '01',
    label: 'Formalize',
    summary: 'Prove memory, isolation, and dynamical invariants symbolically before writing training code.',
  },
  {
    step: '02',
    label: 'Falsify',
    summary: 'Probe every mechanism on live hardware with counterfactual ablations and strict kill gates.',
  },
  {
    step: '03',
    label: 'Simulate',
    summary: 'Compose verified primitives into coherent world models with grounded causal consequences.',
  },
  {
    step: '04',
    label: 'Deploy',
    summary: 'Deliver adaptive cognitive infrastructure into Realms for open-ended human learning.',
  },
];

export const researchPapers: ResearchPaper[] = [
  {
    id: 'paper-sprint-lp',
    docId: 'ER-2026-01',
    category: 'Technical Preprint',
    date: 'Nov 25, 2026',
    title: 'SPRINT-LP: GPU-Native Local Plasticity with Hard-Isolated Parallel Streams',
    authors: 'M.D. Nafis, Enemites Research Team',
    verification: 'Formally proved in Lean 4 · Empirically validated on Kaggle NVIDIA T4×2',
    summary:
      'One work result from our Cognitive & Neural Infrastructure program: refutes the assumption that local synaptic plasticity and hard-isolated parallel streams are incompatible with modern GPUs. Unites cuBLAS batched GEMM stream packing, whole-step CUDA Graphs, and an asynchronous 2-GPU local pipeline to cut activation VRAM by 79.0% while accelerating training 2.47× with clean stream orthogonality (CKA = 0.057).',
    topics: ['Local Plasticity', 'Lean 4', 'CUDA Graphs', 'Multi-GPU Pipelines', 'Parallel Streams'],
    href: '/papers/sprint-lp/',
    theoremsHref: '/papers/sprint-lp/#sec2',
    citeHref: '/papers/sprint-lp/#sprint-lp-bibtex',
  },
];

export const empiricalResults: EmpiricalRow[] = [
  {
    id: 'res-vram',
    law: 'Single-GPU Activation VRAM (L = 12, K = 6)',
    theorem: 'Theorem 2A · O(L/K) Law',
    baseline: '758.1 MB (K = 1 Global BP)',
    sprintLp: '159.2 MB (11.5% faster)',
    delta: '−79.0% VRAM',
    counterfactualCode: 'CF-2',
    counterfactualNote: 'Removing K = 4 boundary .detach() rebounds VRAM 3.45× to 758.1 MB',
  },
  {
    id: 'res-async',
    law: '2-GPU Pipeline Step Latency (Kaggle T4×2)',
    theorem: 'Theorem 3 · Zero-Bubble',
    baseline: '41.82 ms/step (Sync BP)',
    sprintLp: '16.96 ms/step (Async LP)',
    delta: '2.47× speedup',
    counterfactualCode: 'CF-3',
    counterfactualNote: 'Re-introducing backward pipeline lock reverts latency to 41.82 ms/step',
  },
  {
    id: 'res-roofline',
    law: 'Iso-Width Roofline Efficiency (D = 768, NVML)',
    theorem: 'Theorem 2B · Batched GEMM',
    baseline: '1.00× (M = 1 monolithic)',
    sprintLp: '0.73–0.79× latency',
    delta: '1.39× samples/J',
    counterfactualCode: 'CF-1',
    counterfactualNote: 'Removing CG-LatFiLM .detach() leaks 2.02 × 10⁻⁹ cross-stream gradient',
  },
  {
    id: 'res-affcifar',
    law: 'Natural Image Multi-Prediction (AffCIFAR-10 v2)',
    theorem: 'Deep-MAN++ · 1.26M params',
    baseline: '+0.318 R² · 16.2° MAE (BP)',
    sprintLp: '+0.325 R² · 15.3° MAE',
    delta: 'CKA = 0.057',
    counterfactualCode: 'CF-4',
    counterfactualNote: 'Disabling EMA shadow readout drops pose regression to +0.308 R²',
  },
];

export const methodologyPrinciples: MethodologyPrinciple[] = [
  {
    title: 'Formal proof before training',
    description:
      'Before scaling experimental runs, we formalize architectural invariants—memory bounds, stream isolation, and dynamical stability—in Lean 4 with zero sorry and verify them symbolically.',
  },
  {
    title: 'Hardware-native primitives',
    description:
      'We co-design biological and algorithmic mechanisms directly with modern GPU memory hierarchies—favoring dense Tensor Core schedules, clean execution graphs, and measurable energy efficiency.',
  },
  {
    title: 'Counterfactual kill criteria',
    description:
      'Every research claim is stress-tested by deliberately breaking its governing mechanism on live hardware. Components that fail strict latency, memory, or generalization gates are rejected.',
  },
  {
    title: 'Co-design with Realms',
    description:
      'Verified research flows directly into Realms, Enemites’ adaptive world-model simulation environment—grounding human-facing capability in reproducible science rather than heuristics.',
  },
];
