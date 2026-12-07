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
      'Refutes the assumption that local synaptic plasticity and hard-isolated parallel streams are incompatible with modern GPUs. Unites cuBLAS batched GEMM stream packing, whole-step CUDA Graphs, and an asynchronous 2-GPU local pipeline to cut activation VRAM by 79.0% while accelerating training 2.47× with clean stream orthogonality (CKA = 0.057).',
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
      'Before writing training loops, we formalize stream isolation, activation memory bounds, roofline scaling, and pipeline utilization in Lean 4 with zero sorry and verify every invariant symbolically.',
  },
  {
    title: 'Hardware-native primitives',
    description:
      'We align biological and algorithmic mechanisms directly to GPU memory hierarchies—replacing fragmented kernels with batched Tensor Core GEMMs, static FP16 scaling, and whole-step CUDA Graphs.',
  },
  {
    title: 'Counterfactual kill criteria',
    description:
      'Every claim is stress-tested by deliberately breaking its governing mechanism on live NVIDIA hardware (CF-1 through CF-4). Components that fail strict memory, latency, or accuracy gates are rejected.',
  },
  {
    title: 'Co-design with Realms',
    description:
      'Verified architectures flow directly into Realms, our adaptive world-model simulation environment, grounding product capability in reproducible empirical evidence rather than heuristics.',
  },
];
