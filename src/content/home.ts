export interface StatItem {
  id: string;
  index: string;
  category: string;
  value: number;
  displayValue: string;
  countPrefix?: string;
  countTarget?: number;
  countDecimals?: number;
  countSuffix?: string;
  label: string;
  sublabel: string;
}

export interface PaperHighlight {
  label: string;
  value: string;
}

export interface ResearchPaper {
  id: string;
  docId?: string;
  category: string;
  date?: string;
  title: string;
  author?: string;
  abstract: string;
  tags: string[];
  metaIcon: string;
  metaText: string;
  highlights?: PaperHighlight[];
  href?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  citeHref?: string;
  ctaLabel: string;
  disabled?: boolean;
}

export interface BenchmarkItem {
  id: string;
  number: string;
  label: string;
  title: string;
  description: string;
  metricValue: string;
  metricUnit: string;
  chartType: 'vram-curve' | 'pipeline-bars' | 'energy-bars' | 'cka-bars';
  span?: 'wide' | 'compact';
  status: string;
}

export interface CounterfactualItem {
  code: string;
  theorem: string;
  ablation: string;
  observed: string;
}

export interface MethodologyStep {
  index: string;
  step: string;
  title: string;
  description: string;
  artifact: string;
}

export const stats: StatItem[] = [
  {
    id: 'stat-vram',
    index: '01',
    category: 'Memory',
    value: 79,
    displayValue: '−79.0%',
    countPrefix: '−',
    countTarget: 79.0,
    countDecimals: 1,
    countSuffix: '%',
    label: 'Peak Activation VRAM',
    sublabel: 'K = 6 local blocks vs. Global BP on 1 GPU',
  },
  {
    id: 'stat-speedup',
    index: '02',
    category: 'Scaling',
    value: 247,
    displayValue: '2.47×',
    countTarget: 2.47,
    countDecimals: 2,
    countSuffix: '×',
    label: '2-GPU Async Speedup',
    sublabel: 'Zero-bubble pipeline on Kaggle NVIDIA T4×2',
  },
  {
    id: 'stat-iterations',
    index: '03',
    category: 'Rigor',
    value: 5,
    displayValue: 'v1–v5',
    label: 'Falsification Cycles',
    sublabel: 'Every component tested against strict kill criteria',
  },
  {
    id: 'stat-papers',
    index: '04',
    category: 'Archive',
    value: 1,
    displayValue: '01',
    label: 'Published Preprint',
    sublabel: 'Formally proved in Lean 4 and silicon verified',
  },
];

export const researchPapers: ResearchPaper[] = [
  {
    id: 'paper-sprint-lp',
    docId: 'ER-2026-01',
    category: 'Technical Preprint',
    date: 'November 25, 2026',
    title: 'SPRINT-LP: GPU-Native Local Plasticity with Hard-Isolated Parallel Streams',
    author: 'Enemites Research Team · M.D. Nafis',
    abstract:
      'Formal Lean 4 proofs and Kaggle NVIDIA T4×2 empirical validation refuting GPU incompatibility of local plasticity and hard-isolated parallel streams.',
    tags: ['Local Plasticity', 'Lean 4', 'CUDA Graphs', 'Multi-GPU', 'Parallel Streams'],
    metaIcon: 'LEAN 4',
    metaText: '15 references · T4×2 silicon',
    highlights: [
      { label: 'Single-GPU VRAM', value: '−79.0% (159.2 MB)' },
      { label: '2-GPU Speedup', value: '2.47× Zero-Bubble' },
      { label: 'Orthogonality', value: 'CKA = 0.057' },
    ],
    href: '/papers/sprint-lp/',
    secondaryHref: '/papers/sprint-lp/#sec2',
    secondaryLabel: 'Lean 4 Theorems',
    citeHref: '/papers/sprint-lp/#sprint-lp-bibtex',
    ctaLabel: 'Read Technical Preprint',
  },
];

export const benchmarks: BenchmarkItem[] = [
  {
    id: 'benchmark-vram',
    number: '01',
    label: 'Memory Law · Theorem 2A',
    title: 'Single-GPU Activation VRAM Cut',
    description:
      'Partitioning an identical 12-layer network from K = 1 (Global BP) to K = 6 eager local blocks reduces peak activation memory from 758.1 MB to 159.2 MB while running 11.5% faster via L2 cache locality.',
    metricValue: '−79.0%',
    metricUnit: '758.1 → 159.2 MB',
    chartType: 'vram-curve',
    span: 'wide',
    status: 'Verified on NVIDIA T4 (CF-2 rebound 3.45× confirmed)',
  },
  {
    id: 'benchmark-pipeline',
    number: '02',
    label: 'Multi-GPU Scaling · Theorem 3',
    title: 'Zero-Bubble Async T4×2 Speedup',
    description:
      'Eliminating cross-stage backward locks via local plasticity and FP16 ping-pong buffers cuts 2-GPU step latency from 41.82 ms (synchronous Global BP) down to 16.96 ms.',
    metricValue: '2.47×',
    metricUnit: '16.96 vs. 41.82 ms/step',
    chartType: 'pipeline-bars',
    span: 'compact',
    status: 'Verified on Kaggle T4×2 (CF-3 bubble counterfactual)',
  },
  {
    id: 'benchmark-energy',
    number: '03',
    label: 'Roofline Efficiency · Theorem 2B',
    title: 'Iso-Width Energy & Latency Gain',
    description:
      'Packing parallel streams into contiguous cuBLAS batched GEMMs with whole-step CUDA Graphs delivers 0.73–0.79× latency and up to 1.39× samples/Joule measured via NVML hardware counters.',
    metricValue: '1.39×',
    metricUnit: 'samples/Joule at d = 256',
    chartType: 'energy-bars',
    span: 'compact',
    status: 'Verified via NVML hardware energy counters',
  },
  {
    id: 'benchmark-orthogonality',
    number: '04',
    label: 'Representation Quality · AffCIFAR-10 v2',
    title: 'Stream Orthogonality & Pose R²',
    description:
      'On parameter-matched AffCIFAR-10 v2 (1.26M vs. 1.31M params), live 2-GPU async training incurs zero accuracy loss (77.58% vs. 77.19% 1-GPU) and surpasses Global BP on pose regression (+0.325 vs. +0.318 R²).',
    metricValue: '0.057',
    metricUnit: 'CKA (94.3% orthogonal)',
    chartType: 'cka-bars',
    span: 'wide',
    status: 'Verified on AffCIFAR-10 v2 (30 epochs, 2-GPU async)',
  },
];

export const counterfactuals: CounterfactualItem[] = [
  {
    code: 'CF-1',
    theorem: 'Theorem 1 · Isolation',
    ablation: 'Remove .detach() on CG-LatFiLM',
    observed: '0 → 2.02 × 10⁻⁹ leakage',
  },
  {
    code: 'CF-2',
    theorem: 'Theorem 2A · O(L/K) Law',
    ablation: 'Remove boundary .detach() (K = 4)',
    observed: '219.6 → 758.1 MB (3.45× rebound)',
  },
  {
    code: 'CF-3',
    theorem: 'Theorem 3 · Zero-Bubble',
    ablation: 'Re-introduce backward pipeline lock',
    observed: '16.96 → 41.82 ms/step (2.47× loss)',
  },
  {
    code: 'CF-4',
    theorem: 'Anti-Myopia · Deep-MAN++',
    ablation: 'Disable EMA shadow readout',
    observed: '+0.325 → +0.308 Pose R² drop',
  },
];

export const methodologySteps: MethodologyStep[] = [
  {
    index: '01',
    step: 'Formal Proof',
    title: 'First-Principles Proof in Lean 4',
    description:
      'Before writing training loops, we formalize isolation, memory bounds, roofline laws, and pipeline utilization in pure Lean 4 with zero sorry and cross-check every bound symbolically.',
    artifact: 'Zero-sorry Lean 4 theorems',
  },
  {
    index: '02',
    step: 'Silicon Kernel',
    title: 'Hardware-Native Kernel Design',
    description:
      'We align biological and algorithmic primitives directly to GPU memory hierarchies, replacing fragmented kernels with batched Tensor Core GEMMs, static FP16, and whole-step CUDA Graphs.',
    artifact: 'Fused CUDA Graph kernels',
  },
  {
    index: '03',
    step: 'Falsification',
    title: 'Counterfactual Kill Criteria',
    description:
      'Every claim is stress-tested by deliberately breaking its governing mechanism on live hardware (CF-1 through CF-4). Components that fail strict memory, speed, or learning gates are rejected.',
    artifact: 'CF-1–CF-4 ablation ledger',
  },
  {
    index: '04',
    step: 'Deployment',
    title: 'Translation into Realms',
    description:
      "Verified architectures feed directly into Realms, Enemites' AI world model and adaptive simulation platform, so product capability is grounded in reproducible scientific evidence.",
    artifact: 'Realms world-model core',
  },
];
