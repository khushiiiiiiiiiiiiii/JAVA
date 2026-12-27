import {useEffect, useMemo, useState} from 'react';
import {
  ArrowRight,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import {ASSETS} from '../lib/assets';
import type {TutorMode, VisualizerTabId} from '../types/academy';
import {BstLab, RecursionTreeLab, StackQueueLab, TwoPointersLab} from './ExtraVisualizers';

export type VisualizerTab = VisualizerTabId;

interface VisualizersViewProps {
  initialTab?: VisualizerTab;
  onOpenTutor: (opts: {mode: TutorMode; topic: string; prompt?: string}) => void;
}

const TABS: {id: VisualizerTab; label: string}[] = [
  {id: 'jvm', label: 'Stack & Heap'},
  {id: 'stackqueue', label: 'Stack & Queue'},
  {id: 'linkedlist', label: 'Linked List'},
  {id: 'twopointers', label: 'Two Pointers'},
  {id: 'binarysearch', label: 'Binary Search'},
  {id: 'sorting', label: 'Sorting Lab'},
  {id: 'bst', label: 'Binary Search Tree'},
  {id: 'recursion', label: 'Recursion Tree'},
  {id: 'graph', label: 'BFS / DFS Graph'},
  {id: 'dp', label: 'DP Table'},
];

// 1. JVM Stack & Heap Trace
const JVM_STEPS = [
  {
    line: 1,
    code: 'public static void main(String[] args) {',
    bytecode: 'invokestatic Awakening.main',
    note: 'JVM pushes a fresh Stack Frame for main() onto the Main Thread call stack.',
    frames: [{name: 'main()', vars: [{k: 'args', v: '0x0010'}]}],
    heap: [{addr: '0x0010', val: 'String[0] {}'}],
  },
  {
    line: 2,
    code: '  int x = 10;',
    bytecode: 'bipush 10; istore_1',
    note: 'Primitive int stores raw value 10 directly inside main()’s Stack slot.',
    frames: [{name: 'main()', vars: [{k: 'args', v: '0x0010'}, {k: 'x', v: '10'}]}],
    heap: [{addr: '0x0010', val: 'String[0] {}'}],
  },
  {
    line: 3,
    code: '  Hero s = new Hero("Gojo");',
    bytecode: 'new Hero; invokespecial <init>; astore_2',
    note: 'new allocates a Hero object on the Heap (0xB400). Variable s holds ONLY the reference address.',
    frames: [{name: 'main()', vars: [{k: 'args', v: '0x0010'}, {k: 'x', v: '10'}, {k: 's', v: '0xB400'}]}],
    heap: [
      {addr: '0x0010', val: 'String[0] {}'},
      {addr: '0xB400', val: 'Hero { name: 0xS1 }'},
      {addr: '0xS1', val: '"Gojo" (String Pool)'},
    ],
  },
  {
    line: 4,
    code: '  int result = doubleIt(x);',
    bytecode: 'iload_1; invokestatic doubleIt(I)I',
    note: 'Calling doubleIt(x) pushes a NEW Stack Frame with a COPY of 10 (pass-by-value).',
    frames: [
      {name: 'doubleIt(int n)', vars: [{k: 'n', v: '10'}]},
      {name: 'main()', vars: [{k: 'args', v: '0x0010'}, {k: 'x', v: '10'}, {k: 's', v: '0xB400'}]},
    ],
    heap: [
      {addr: '0x0010', val: 'String[0] {}'},
      {addr: '0xB400', val: 'Hero { name: 0xS1 }'},
      {addr: '0xS1', val: '"Gojo" (String Pool)'},
    ],
  },
  {
    line: 5,
    code: '  return n * 2; // pops frame',
    bytecode: 'iload_0; iconst_2; imul; ireturn',
    note: 'doubleIt() returns 20 and its Stack Frame is immediately popped and reclaimed.',
    frames: [
      {
        name: 'main()',
        vars: [
          {k: 'args', v: '0x0010'},
          {k: 'x', v: '10'},
          {k: 's', v: '0xB400'},
          {k: 'result', v: '20'},
        ],
      },
    ],
    heap: [
      {addr: '0x0010', val: 'String[0] {}'},
      {addr: '0xB400', val: 'Hero { name: 0xS1 }'},
      {addr: '0xS1', val: '"Gojo" (String Pool)'},
    ],
  },
  {
    line: 6,
    code: '  s = null; // Heap unreachable',
    bytecode: 'aconst_null; astore_2',
    note: 'No Stack variable points to 0xB400 anymore. Garbage Collector can now safely reclaim it!',
    frames: [
      {
        name: 'main()',
        vars: [
          {k: 'args', v: '0x0010'},
          {k: 'x', v: '10'},
          {k: 's', v: 'null'},
          {k: 'result', v: '20'},
        ],
      },
    ],
    heap: [
      {addr: '0x0010', val: 'String[0] {}'},
      {addr: '0xB400', val: 'Hero — UNREACHABLE (GC candidate)'},
      {addr: '0xS1', val: '"Gojo" (String Pool)'},
    ],
  },
];

// 2. Binary Search Trace Builder
function buildBinarySearchSteps(arr: number[], target: number) {
  const steps: {low: number; mid: number; high: number; note: string; found: boolean; done: boolean}[] = [];
  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] === target) {
      steps.push({
        low,
        mid,
        high,
        note: `arr[${mid}] = ${arr[mid]} matches target ${target}! Found in O(log n).`,
        found: true,
        done: true,
      });
      return steps;
    }
    if (arr[mid] < target) {
      steps.push({
        low,
        mid,
        high,
        note: `arr[${mid}] = ${arr[mid]} < ${target}. Discard left half → set low = ${mid + 1}.`,
        found: false,
        done: false,
      });
      low = mid + 1;
    } else {
      steps.push({
        low,
        mid,
        high,
        note: `arr[${mid}] = ${arr[mid]} > ${target}. Discard right half → set high = ${mid - 1}.`,
        found: false,
        done: false,
      });
      high = mid - 1;
    }
  }
  steps.push({
    low,
    mid: -1,
    high,
    note: `low (${low}) > high (${high}). Target ${target} is not in the array.`,
    found: false,
    done: true,
  });
  return steps;
}

// 3. Sorting Step Builders
type SortStep = {
  arr: number[];
  compare: number[];
  swapped: boolean;
  sortedFrom: number;
  comparisons: number;
  swaps: number;
  note: string;
};

function buildBubbleSortSteps(initial: number[]): SortStep[] {
  const a = [...initial];
  const steps: SortStep[] = [
    {arr: [...a], compare: [], swapped: false, sortedFrom: a.length, comparisons: 0, swaps: 0, note: 'Initial unsorted array.'},
  ];
  let comparisons = 0;
  let swaps = 0;
  for (let i = 0; i < a.length - 1; i++) {
    for (let j = 0; j < a.length - i - 1; j++) {
      comparisons++;
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swaps++;
        steps.push({
          arr: [...a],
          compare: [j, j + 1],
          swapped: true,
          sortedFrom: a.length - i,
          comparisons,
          swaps,
          note: `Swapped indices ${j} and ${j + 1} so larger value bubbles right.`,
        });
      } else {
        steps.push({
          arr: [...a],
          compare: [j, j + 1],
          swapped: false,
          sortedFrom: a.length - i,
          comparisons,
          swaps,
          note: `${a[j]} ≤ ${a[j + 1]} — already in order.`,
        });
      }
    }
  }
  steps.push({
    arr: [...a],
    compare: [],
    swapped: false,
    sortedFrom: 0,
    comparisons,
    swaps,
    note: 'Array fully sorted!',
  });
  return steps;
}

function buildInsertionSortSteps(initial: number[]): SortStep[] {
  const a = [...initial];
  const steps: SortStep[] = [
    {arr: [...a], compare: [], swapped: false, sortedFrom: a.length, comparisons: 0, swaps: 0, note: 'Index 0 starts as sorted prefix.'},
  ];
  let comparisons = 0;
  let swaps = 0;
  for (let i = 1; i < a.length; i++) {
    let j = i;
    while (j > 0) {
      comparisons++;
      if (a[j - 1] > a[j]) {
        [a[j - 1], a[j]] = [a[j], a[j - 1]];
        swaps++;
        steps.push({
          arr: [...a],
          compare: [j - 1, j],
          swapped: true,
          sortedFrom: a.length,
          comparisons,
          swaps,
          note: `Inserted ${a[j - 1]} leftward past ${a[j]}.`,
        });
        j--;
      } else {
        steps.push({
          arr: [...a],
          compare: [j - 1, j],
          swapped: false,
          sortedFrom: a.length,
          comparisons,
          swaps,
          note: `Prefix holds: ${a[j - 1]} ≤ ${a[j]}.`,
        });
        break;
      }
    }
  }
  steps.push({
    arr: [...a],
    compare: [],
    swapped: false,
    sortedFrom: 0,
    comparisons,
    swaps,
    note: 'Insertion sort complete!',
  });
  return steps;
}

// 4. Graph BFS / DFS
const GRAPH_NODES = [
  {id: 'A', x: 90, y: 120},
  {id: 'B', x: 220, y: 55},
  {id: 'C', x: 220, y: 185},
  {id: 'D', x: 370, y: 45},
  {id: 'E', x: 370, y: 125},
  {id: 'F', x: 370, y: 205},
  {id: 'G', x: 510, y: 125},
];
const GRAPH_EDGES: [string, string][] = [
  ['A', 'B'],
  ['A', 'C'],
  ['B', 'D'],
  ['B', 'E'],
  ['C', 'E'],
  ['C', 'F'],
  ['D', 'G'],
  ['E', 'G'],
];
const ADJ: Record<string, string[]> = {
  A: ['B', 'C'],
  B: ['A', 'D', 'E'],
  C: ['A', 'E', 'F'],
  D: ['B', 'G'],
  E: ['B', 'C', 'G'],
  F: ['C'],
  G: ['D', 'E'],
};

function buildGraphSteps(mode: 'bfs' | 'dfs') {
  const steps: {current: string; visited: string[]; frontier: string[]; note: string}[] = [];
  const visited = new Set<string>();
  const order: string[] = [];
  const frontier: string[] = ['A'];

  while (frontier.length > 0) {
    const node = mode === 'bfs' ? frontier.shift()! : frontier.pop()!;
    if (visited.has(node)) continue;
    visited.add(node);
    order.push(node);
    const neighbors = mode === 'bfs' ? ADJ[node] : [...ADJ[node]].reverse();
    for (const next of neighbors) {
      if (!visited.has(next) && !frontier.includes(next)) {
        frontier.push(next);
      }
    }
    steps.push({
      current: node,
      visited: [...order],
      frontier: [...frontier],
      note:
        mode === 'bfs'
          ? `Dequeued ${node} from Queue. Exploring neighbors level by level.`
          : `Popped ${node} from Stack. Diving deep before backtracking.`,
    });
  }
  return steps;
}

// 5. Dynamic Programming (Fibonacci Tabulation)
const DP_N = 8;

export function VisualizersView({initialTab = 'jvm', onOpenTutor}: VisualizersViewProps) {
  const [tab, setTab] = useState<VisualizerTab>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // JVM state
  const [jvmIdx, setJvmIdx] = useState(0);

  // Linked List state
  const [llNodes, setLlNodes] = useState<{id: number; val: number; addr: string}[]>([
    {id: 1, val: 12, addr: '0x104'},
    {id: 2, val: 24, addr: '0x2A8'},
    {id: 3, val: 38, addr: '0x3F0'},
  ]);
  const [llInput, setLlInput] = useState('55');
  const [llActiveIdx, setLlActiveIdx] = useState<number | null>(null);
  const [llLog, setLlLog] = useState('HEAD points to 0x104. Add or remove nodes to trace pointer updates.');

  // Binary search state
  const bsArray = useMemo(() => [4, 11, 17, 23, 31, 42, 56, 68, 79, 91], []);
  const [bsTarget, setBsTarget] = useState(56);
  const bsSteps = useMemo(() => buildBinarySearchSteps(bsArray, bsTarget), [bsArray, bsTarget]);
  const [bsIdx, setBsIdx] = useState(0);

  // Sorting state
  const [sortAlgo, setSortAlgo] = useState<'bubble' | 'insertion'>('bubble');
  const [baseArr, setBaseArr] = useState<number[]>([38, 19, 52, 12, 44, 27, 61, 15]);
  const sortSteps = useMemo(
    () => (sortAlgo === 'bubble' ? buildBubbleSortSteps(baseArr) : buildInsertionSortSteps(baseArr)),
    [sortAlgo, baseArr]
  );
  const [sortIdx, setSortIdx] = useState(0);
  const [sortPlaying, setSortPlaying] = useState(false);
  const [sortSpeed, setSortSpeed] = useState(450);

  useEffect(() => {
    if (!sortPlaying || tab !== 'sorting') return;
    if (sortIdx >= sortSteps.length - 1) {
      setSortPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setSortIdx((p) => p + 1), sortSpeed);
    return () => window.clearTimeout(timer);
  }, [sortPlaying, sortIdx, sortSteps.length, sortSpeed, tab]);

  // Graph state
  const [graphMode, setGraphMode] = useState<'bfs' | 'dfs'>('bfs');
  const graphSteps = useMemo(() => buildGraphSteps(graphMode), [graphMode]);
  const [graphIdx, setGraphIdx] = useState(0);

  // DP state
  const [dpStep, setDpStep] = useState(2);
  const dpValues = useMemo(() => {
    const dp = [0, 1];
    for (let i = 2; i <= DP_N; i++) dp[i] = dp[i - 1] + dp[i - 2];
    return dp;
  }, []);

  const handleInsertHead = () => {
    const val = Number(llInput);
    if (Number.isNaN(val)) return;
    const addr = `0x${(Math.floor(Math.random() * 800) + 100).toString(16).toUpperCase()}`;
    setLlNodes((prev) => [{id: Date.now(), val, addr}, ...prev]);
    setLlActiveIdx(0);
    setLlLog(`Inserted ${val} at HEAD (${addr}). New node's next points to previous HEAD. O(1) time.`);
  };

  const handleInsertTail = () => {
    const val = Number(llInput);
    if (Number.isNaN(val)) return;
    const addr = `0x${(Math.floor(Math.random() * 800) + 100).toString(16).toUpperCase()}`;
    setLlNodes((prev) => {
      const next = [...prev, {id: Date.now(), val, addr}];
      setLlActiveIdx(next.length - 1);
      return next;
    });
    setLlLog(`Traversed to tail and linked new node ${val} (${addr}). O(n) without tail pointer.`);
  };

  const handleDeleteValue = () => {
    const val = Number(llInput);
    const found = llNodes.findIndex((n) => n.val === val);
    if (found === -1) {
      setLlLog(`Value ${val} not found in list. No pointers modified.`);
      return;
    }
    setLlNodes((prev) => prev.filter((n) => n.val !== val));
    setLlActiveIdx(null);
    setLlLog(`Deleted node ${val} at index ${found}. Bypassed pointer to keep chain intact.`);
  };

  const handleShuffleSort = () => {
    const next = [...baseArr].sort(() => Math.random() - 0.5);
    setBaseArr(next);
    setSortIdx(0);
    setSortPlaying(false);
  };

  const currentSort = sortSteps[Math.min(sortIdx, sortSteps.length - 1)];
  const currentBs = bsSteps[Math.min(bsIdx, bsSteps.length - 1)];
  const currentJvm = JVM_STEPS[jvmIdx];
  const currentGraph = graphSteps[Math.min(graphIdx, graphSteps.length - 1)];

  return (
    <div className="relative min-h-[calc(100vh-4rem)]">
      {/* Subtle Gojo Visualizer Backdrop */}
      <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
        <img
          src={ASSETS.visualizerBackdrop}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[88%_25%] opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060A12]/90 via-[#060A12]/80 to-[#060A12]/55" />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 border-b border-sky-200/12 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-sky-300">
              Interactive Execution &amp; Algorithm Lab
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              DSA &amp; Memory Visualizers
            </h1>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenTutor({
                mode: 'interview',
                topic: `Visualizer: ${TABS.find((t) => t.id === tab)?.label ?? tab}`,
                prompt: `Walk me through the time/space complexity, edge cases, and interview patterns behind ${TABS.find((t) => t.id === tab)?.label ?? tab} in Java.`,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300/25 bg-[#0A1324]/85 px-4 py-2 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-400/15 self-start cursor-pointer whitespace-nowrap"
          >
            <span>Coach me on this pattern</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Segmented Tab Bar */}
        <div className="mt-6 flex flex-wrap gap-1.5 rounded-xl border border-sky-200/12 bg-[#0B1220]/90 p-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setSortPlaying(false);
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id
                  ? 'bg-sky-400 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* STAGE */}
        <div className="ethereal-panel mt-6 rounded-2xl p-6">
          {tab === 'stackqueue' && <StackQueueLab />}
          {tab === 'twopointers' && <TwoPointersLab />}
          {tab === 'bst' && <BstLab />}
          {tab === 'recursion' && <RecursionTreeLab />}

          {/* 1. JVM STACK & HEAP */}
          {tab === 'jvm' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-white">Java Execution</h2>
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    Step {jvmIdx + 1} / {JVM_STEPS.length}
                  </span>
                </div>
                <div className="rounded-xl bg-[#050A14] p-4 border border-sky-200/10 space-y-1 font-mono text-xs">
                  {JVM_STEPS.map((st, idx) => (
                    <button
                      key={st.line}
                      type="button"
                      onClick={() => setJvmIdx(idx)}
                      className={`block w-full rounded px-2.5 py-1.5 text-left transition-colors cursor-pointer whitespace-pre overflow-x-auto ${
                        idx === jvmIdx
                          ? 'bg-sky-400/20 text-white ring-1 ring-sky-400/40'
                          : 'text-slate-400 hover:bg-white/[0.03]'
                      }`}
                    >
                      {st.line}  {st.code}
                    </button>
                  ))}
                </div>
                <div className="rounded-lg bg-[#080F1E] p-3 border border-sky-200/10">
                  <p className="text-[11px] font-medium text-sky-300">Bytecode Executed</p>
                  <p className="mt-1 font-mono text-xs text-slate-200">{currentJvm.bytecode}</p>
                </div>
                <p className="text-sm leading-relaxed text-slate-200">{currentJvm.note}</p>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setJvmIdx((p) => Math.max(0, p - 1))}
                    disabled={jvmIdx === 0}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-sky-200/15 px-3 text-xs text-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setJvmIdx((p) => Math.min(JVM_STEPS.length - 1, p + 1))}
                    disabled={jvmIdx === JVM_STEPS.length - 1}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-sky-400 px-4 text-xs font-semibold text-slate-950 disabled:opacity-40 cursor-pointer"
                  >
                    <span>Next Step</span>
                    <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setJvmIdx(0)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sky-200/15 text-slate-300 hover:text-white cursor-pointer"
                    aria-label="Reset JVM trace"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-sky-200/12 bg-[#060C18] p-5">
                  <p className="text-xs font-medium text-sky-300 mb-3">Thread Stack (LIFO Frames)</p>
                  <div className="space-y-3">
                    {currentJvm.frames.map((frame) => (
                      <div key={frame.name} className="rounded-lg border border-sky-400/25 bg-[#0D172B] p-3.5">
                        <p className="font-mono text-xs font-semibold text-white mb-2">
                          {frame.name}
                        </p>
                        <div className="space-y-1.5 font-mono text-xs">
                          {frame.vars.map((v) => (
                            <div key={v.k} className="flex justify-between gap-2 text-slate-200">
                              <span>{v.k}</span>
                              <span className={v.v === 'null' ? 'text-rose-300' : 'text-sky-300'}>
                                {v.v}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-sky-200/12 bg-[#060C18] p-5">
                  <p className="text-xs font-medium text-sky-300 mb-3">Heap Memory &amp; String Pool</p>
                  <div className="space-y-2.5">
                    {currentJvm.heap.map((obj) => (
                      <div
                        key={obj.addr}
                        className={`rounded-lg border p-3 font-mono text-xs ${
                          obj.val.includes('UNREACHABLE')
                            ? 'border-rose-400/40 bg-rose-500/10 text-rose-200'
                            : 'border-sky-200/15 bg-[#0D172B] text-slate-200'
                        }`}
                      >
                        <p className="text-[11px] text-slate-400">{obj.addr}</p>
                        <p className="mt-1">{obj.val}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. LINKED LIST */}
          {tab === 'linkedlist' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Singly Linked List Pointer Trace
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">{llLog}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    value={llInput}
                    onChange={(e) => setLlInput(e.target.value)}
                    aria-label="Node value"
                    className="h-10 w-24 rounded-lg border border-sky-200/15 bg-[#060C18] px-3 font-mono text-xs text-white focus:border-sky-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleInsertHead}
                    className="inline-flex h-10 items-center gap-1 rounded-lg bg-sky-400 px-3 text-xs font-semibold text-slate-950 hover:bg-sky-300 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Insert Head</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleInsertTail}
                    className="inline-flex h-10 items-center gap-1 rounded-lg border border-sky-200/20 px-3 text-xs font-medium text-sky-200 hover:bg-sky-400/10 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Insert Tail</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteValue}
                    className="inline-flex h-10 items-center gap-1 rounded-lg border border-rose-400/30 px-3 text-xs font-medium text-rose-300 hover:bg-rose-500/10 cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 overflow-x-auto rounded-xl border border-sky-200/12 bg-[#060C18] p-6 min-h-[160px]">
                <div className="shrink-0 text-center">
                  <p className="font-mono text-xs font-semibold text-sky-300">HEAD</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">
                    {llNodes[0]?.addr ?? 'null'}
                  </p>
                </div>
                {llNodes.map((node, idx) => (
                  <div key={node.id} className="flex items-center gap-3 shrink-0">
                    <span className="text-sky-400 font-mono" aria-hidden="true">→</span>
                    <div
                      className={`w-32 rounded-xl border p-3 transition-all ${
                        llActiveIdx === idx
                          ? 'border-sky-400 bg-sky-400/15'
                          : 'border-sky-200/20 bg-[#0D172B]'
                      }`}
                    >
                      <p className="font-mono text-[11px] text-slate-400">{node.addr}</p>
                      <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
                        {node.val}
                      </p>
                      <p className="mt-2 border-t border-sky-200/10 pt-1.5 font-mono text-[11px] text-sky-300">
                        next: {llNodes[idx + 1]?.addr ?? 'null'}
                      </p>
                    </div>
                  </div>
                ))}
                <span className="text-sky-400 font-mono" aria-hidden="true">→</span>
                <span className="font-mono text-xs text-slate-500 shrink-0">null</span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Insert Head: O(1) · Insert Tail (no tail ref): O(n) · Search: O(n) · Extra Space per Node: 1 reference pointer
              </p>
            </div>
          )}

          {/* 3. BINARY SEARCH */}
          {tab === 'binarysearch' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Binary Search — O(log n)
                  </h2>
                  <p className="mt-1 text-sm text-sky-200">{currentBs.note}</p>
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="bs-target" className="text-xs text-slate-400">
                    Target:
                  </label>
                  <input
                    id="bs-target"
                    type="number"
                    value={bsTarget}
                    onChange={(e) => {
                      setBsTarget(Number(e.target.value));
                      setBsIdx(0);
                    }}
                    className="h-10 w-20 rounded-lg border border-sky-200/15 bg-[#060C18] px-2.5 font-mono text-xs text-white focus:border-sky-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setBsIdx((p) => Math.max(0, p - 1))}
                    disabled={bsIdx === 0}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sky-200/15 text-slate-200 disabled:opacity-40 cursor-pointer"
                    aria-label="Previous step"
                  >
                    <SkipBack className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBsIdx((p) => Math.min(bsSteps.length - 1, p + 1))}
                    disabled={bsIdx >= bsSteps.length - 1}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-sky-400 px-4 text-xs font-semibold text-slate-950 disabled:opacity-40 cursor-pointer"
                  >
                    <span>Step</span>
                    <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2.5 rounded-xl border border-sky-200/12 bg-[#060C18] p-5">
                {bsArray.map((val, idx) => {
                  const inRange = idx >= currentBs.low && idx <= currentBs.high;
                  const isMid = idx === currentBs.mid;
                  const isMatch = isMid && currentBs.found;
                  return (
                    <div key={val} className="flex flex-col items-center gap-1.5">
                      <span className="h-4 font-mono text-[10px] text-sky-300">
                        {isMid ? 'MID' : idx === currentBs.low ? 'LOW' : idx === currentBs.high ? 'HIGH' : ''}
                      </span>
                      <div
                        className={`flex h-14 w-full items-center justify-center rounded-lg border font-mono text-base font-semibold tabular-nums transition-all ${
                          isMatch
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                            : isMid
                              ? 'border-sky-400 bg-sky-400/20 text-white'
                              : inRange
                                ? 'border-sky-200/20 bg-[#0D172B] text-slate-200'
                                : 'border-slate-800 bg-[#080C15] text-slate-600 opacity-50'
                        }`}
                      >
                        {val}
                      </div>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">[{idx}]</span>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-slate-400 font-mono tabular-nums">
                Step {bsIdx + 1} / {bsSteps.length} · Eliminating half the remaining range each comparison.
              </p>
            </div>
          )}

          {/* 4. SORTING LAB */}
          {tab === 'sorting' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    {sortAlgo === 'bubble' ? 'Bubble Sort' : 'Insertion Sort'} Iterations
                  </h2>
                  <p className="mt-1 text-sm text-sky-200">{currentSort.note}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-lg border border-sky-200/12 bg-[#060C18] p-0.5">
                    {(['bubble', 'insertion'] as const).map((alg) => (
                      <button
                        key={alg}
                        type="button"
                        onClick={() => {
                          setSortAlgo(alg);
                          setSortIdx(0);
                          setSortPlaying(false);
                        }}
                        className={`rounded-md px-2.5 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                          sortAlgo === alg ? 'bg-sky-400 text-slate-950 font-semibold' : 'text-slate-300'
                        }`}
                      >
                        {alg}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSortPlaying((p) => !p)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-sky-400 px-3.5 text-xs font-semibold text-slate-950 cursor-pointer"
                  >
                    {sortPlaying ? (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{sortPlaying ? 'Pause' : 'Play'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSortPlaying(false);
                      setSortIdx((p) => Math.min(sortSteps.length - 1, p + 1));
                    }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sky-200/15 text-slate-200 cursor-pointer"
                    aria-label="Next sort step"
                  >
                    <SkipForward className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleShuffleSort}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-sky-200/15 px-3 text-xs text-slate-200 cursor-pointer"
                  >
                    <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Shuffle</span>
                  </button>
                </div>
              </div>

              <div className="flex h-60 items-end justify-center gap-3 rounded-xl border border-sky-200/12 bg-[#060C18] px-6 pb-4 pt-8">
                {currentSort.arr.map((val, idx) => {
                  const isActive = currentSort.compare.includes(idx);
                  const isSorted = idx >= currentSort.sortedFrom;
                  return (
                    <div key={idx} className="flex h-full flex-1 max-w-[64px] flex-col items-center justify-end gap-2">
                      <span className="font-mono text-xs text-slate-300 tabular-nums">{val}</span>
                      <div
                        className={`w-full rounded-t-md transition-all duration-200 ${
                          isActive
                            ? currentSort.swapped
                              ? 'bg-rose-400'
                              : 'bg-sky-300'
                            : isSorted
                              ? 'bg-emerald-400/75'
                              : 'bg-sky-500/45'
                        }`}
                        style={{height: `${Math.max(12, (val / 70) * 100)}%`}}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-5 font-mono text-xs text-slate-300 tabular-nums">
                  <span>Comparisons: {currentSort.comparisons}</span>
                  <span>Swaps: {currentSort.swaps}</span>
                  <span>Step: {sortIdx + 1}/{sortSteps.length}</span>
                </div>
                <label className="flex items-center gap-3 text-xs text-slate-400">
                  <span>Speed ({sortSpeed} ms/step)</span>
                  <input
                    type="range"
                    min={150}
                    max={900}
                    step={50}
                    value={sortSpeed}
                    onChange={(e) => setSortSpeed(Number(e.target.value))}
                    className="accent-sky-400"
                  />
                </label>
              </div>
            </div>
          )}

          {/* 5. GRAPH BFS / DFS */}
          {tab === 'graph' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-white">
                      Graph Traversal: {graphMode === 'bfs' ? 'Breadth-First (Queue)' : 'Depth-First (Stack)'}
                    </h2>
                    <p className="text-xs text-sky-200 mt-1">{currentGraph.note}</p>
                  </div>
                  <div className="inline-flex rounded-lg border border-sky-200/12 bg-[#060C18] p-0.5">
                    {(['bfs', 'dfs'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setGraphMode(m);
                          setGraphIdx(0);
                        }}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium uppercase cursor-pointer ${
                          graphMode === m ? 'bg-sky-400 text-slate-950 font-semibold' : 'text-slate-300'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-sky-200/12 bg-[#060C18] p-4">
                  <svg viewBox="0 0 600 250" className="w-full h-auto max-h-[280px]" role="img" aria-label="Interactive graph traversal diagram">
                    {GRAPH_EDGES.map(([u, v]) => {
                      const n1 = GRAPH_NODES.find((n) => n.id === u)!;
                      const n2 = GRAPH_NODES.find((n) => n.id === v)!;
                      return (
                        <line
                          key={`${u}-${v}`}
                          x1={n1.x}
                          y1={n1.y}
                          x2={n2.x}
                          y2={n2.y}
                          stroke="rgba(125,211,252,0.28)"
                          strokeWidth="2"
                        />
                      );
                    })}
                    {GRAPH_NODES.map((n) => {
                      const isCurrent = currentGraph.current === n.id;
                      const isVisited = currentGraph.visited.includes(n.id);
                      return (
                        <g key={n.id}>
                          <circle
                            cx={n.x}
                            cy={n.y}
                            r="22"
                            fill={isCurrent ? '#38bdf8' : isVisited ? '#0c4a6e' : '#0d172b'}
                            stroke={isCurrent ? '#e0f2fe' : isVisited ? '#38bdf8' : 'rgba(148,163,184,0.45)'}
                            strokeWidth="2.5"
                          />
                          <text
                            x={n.x}
                            y={n.y + 5}
                            textAnchor="middle"
                            fontSize="14"
                            fontWeight="600"
                            fill={isCurrent ? '#020617' : '#f8fafc'}
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {n.id}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col justify-between gap-4 rounded-xl border border-sky-200/12 bg-[#060C18] p-5">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-sky-300">Visited Order</p>
                    <p className="mt-1.5 font-mono text-sm text-white">
                      {currentGraph.visited.join(' → ')}
                    </p>
                  </div>
                  <div className="border-t border-sky-200/10 pt-3">
                    <p className="text-xs font-medium text-slate-400">
                      Active {graphMode === 'bfs' ? 'Queue (FIFO)' : 'Stack (LIFO)'}
                    </p>
                    <p className="mt-1.5 font-mono text-xs text-sky-200">
                      [{currentGraph.frontier.join(', ') || 'empty'}]
                    </p>
                  </div>
                  <p className="text-xs text-slate-400 font-mono">Time: O(V + E) · Space: O(V)</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGraphIdx((p) => Math.max(0, p - 1))}
                    disabled={graphIdx === 0}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-sky-200/15 text-xs text-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setGraphIdx((p) => Math.min(graphSteps.length - 1, p + 1))}
                    disabled={graphIdx >= graphSteps.length - 1}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-sky-400 text-xs font-semibold text-slate-950 disabled:opacity-40 cursor-pointer"
                  >
                    Next Step
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 6. DP TABLE */}
          {tab === 'dp' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Dynamic Programming Tabulation: Fibonacci
                  </h2>
                  <p className="mt-1 text-sm text-sky-200">
                    {dpStep <= 1
                      ? `Base case: dp[${dpStep}] = ${dpStep}.`
                      : `dp[${dpStep}] = dp[${dpStep - 1}] (${dpValues[dpStep - 1]}) + dp[${dpStep - 2}] (${dpValues[dpStep - 2]}) = ${dpValues[dpStep]}.`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDpStep((p) => Math.max(0, p - 1))}
                    disabled={dpStep === 0}
                    className="inline-flex h-10 items-center rounded-lg border border-sky-200/15 px-3 text-xs text-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setDpStep((p) => Math.min(DP_N, p + 1))}
                    disabled={dpStep === DP_N}
                    className="inline-flex h-10 items-center rounded-lg bg-sky-400 px-4 text-xs font-semibold text-slate-950 disabled:opacity-40 cursor-pointer"
                  >
                    Fill Next Cell
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-9 gap-2.5 rounded-xl border border-sky-200/12 bg-[#060C18] p-5">
                {dpValues.map((val, i) => {
                  const filled = i <= dpStep;
                  const isCurrent = i === dpStep;
                  const isDependency = dpStep >= 2 && (i === dpStep - 1 || i === dpStep - 2);
                  return (
                    <div key={i} className="flex flex-col items-center gap-1.5">
                      <span className="font-mono text-[11px] text-slate-500">dp[{i}]</span>
                      <div
                        className={`flex h-16 w-full items-center justify-center rounded-lg border font-mono text-lg font-semibold tabular-nums transition-all ${
                          isCurrent
                            ? 'border-sky-400 bg-sky-400/25 text-white'
                            : isDependency
                              ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                              : filled
                                ? 'border-sky-200/20 bg-[#0D172B] text-slate-100'
                                : 'border-slate-800 bg-[#080C15] text-slate-700'
                        }`}
                      >
                        {filled ? val : '?'}
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-slate-400 font-mono">
                Naive Recursion: O(2ⁿ) exponential · Bottom-Up DP Table: O(n) time, O(n) space (or O(1) space with two rolling variables).
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
