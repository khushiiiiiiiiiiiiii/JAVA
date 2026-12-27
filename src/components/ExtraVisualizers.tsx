import {useMemo, useState} from 'react';
import {Plus, RotateCcw, Search, SkipBack, SkipForward, Trash2} from 'lucide-react';

// 1. Stack (LIFO) & Queue (FIFO) Simulator
export function StackQueueLab() {
  const [inputVal, setInputVal] = useState('42');
  const [stack, setStack] = useState<number[]>([10, 24, 38]);
  const [queue, setQueue] = useState<number[]>([10, 24, 38]);
  const [log, setLog] = useState('Try pushing/enqueueing a number to compare LIFO vs FIFO order.');

  const num = Number(inputVal);

  const handlePush = () => {
    if (Number.isNaN(num)) return;
    if (stack.length >= 6) {
      setLog('Stack capacity reached (6 demo slots) — StackOverflow risk in fixed arrays!');
      return;
    }
    setStack((s) => [...s, num]);
    setLog(`Stack.push(${num}) placed ${num} on TOP in O(1).`);
  };

  const handlePop = () => {
    if (stack.length === 0) {
      setLog('Stack is empty — Pop throws EmptyStackException / underflow!');
      return;
    }
    const popped = stack[stack.length - 1];
    setStack((s) => s.slice(0, -1));
    setLog(`Stack.pop() removed TOP element ${popped} (Last In, First Out) in O(1).`);
  };

  const handleEnqueue = () => {
    if (Number.isNaN(num)) return;
    if (queue.length >= 6) {
      setLog('Queue capacity reached (6 demo slots). Dequeue from FRONT to make room.');
      return;
    }
    setQueue((q) => [...q, num]);
    setLog(`Queue.offer(${num}) added ${num} at REAR in O(1).`);
  };

  const handleDequeue = () => {
    if (queue.length === 0) {
      setLog('Queue is empty — poll() returns null safely.');
      return;
    }
    const removed = queue[0];
    setQueue((q) => q.slice(1));
    setLog(`Queue.poll() removed FRONT element ${removed} (First In, First Out) in O(1).`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Stack (LIFO) vs Queue (FIFO)
          </h2>
          <p className="mt-1 text-sm text-sky-200">{log}</p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="sq-val" className="text-xs text-slate-400">
            Value:
          </label>
          <input
            id="sq-val"
            type="number"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="h-10 w-20 rounded-lg border border-sky-200/15 bg-[#060C18] px-2.5 font-mono text-xs text-white focus:border-sky-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              setStack([10, 24, 38]);
              setQueue([10, 24, 38]);
              setLog('Reset both Stack and Queue to [10, 24, 38].');
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sky-200/15 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Reset stack and queue"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Stack Column */}
        <div className="rounded-xl border border-sky-200/15 bg-[#060C18]/80 p-5 flex flex-col justify-between min-h-[290px]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <p className="font-display text-base font-semibold text-white">Stack (LIFO)</p>
              <p className="text-xs text-slate-400">ArrayDeque recommended over legacy Stack</p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={handlePush}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-semibold text-slate-950 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Push</span>
              </button>
              <button
                type="button"
                onClick={handlePop}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-300/35 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pop</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 flex-1 justify-start">
            {stack.length === 0 ? (
              <p className="my-auto text-center font-mono text-xs text-slate-500">[empty stack]</p>
            ) : (
              stack.map((val, idx) => {
                const isTop = idx === stack.length - 1;
                return (
                  <div
                    key={`${idx}-${val}`}
                    className={`flex items-center justify-between rounded-lg border px-4 py-2.5 font-mono text-sm transition-all ${
                      isTop
                        ? 'border-sky-400 bg-sky-400/20 text-white'
                        : 'border-sky-200/15 bg-[#0D172B] text-slate-200'
                    }`}
                  >
                    <span className="tabular-nums font-semibold">{val}</span>
                    <span className="text-[11px] text-sky-300">
                      {isTop ? 'TOP (next pop)' : `slot ${idx}`}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Queue Column */}
        <div className="rounded-xl border border-sky-200/15 bg-[#060C18]/80 p-5 flex flex-col justify-between min-h-[290px]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <p className="font-display text-base font-semibold text-white">Queue (FIFO)</p>
              <p className="text-xs text-slate-400">Used in BFS, task scheduling, print queues</p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={handleEnqueue}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-semibold text-slate-950 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Offer</span>
              </button>
              <button
                type="button"
                onClick={handleDequeue}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-300/35 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Poll</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto flex-1">
            {queue.length === 0 ? (
              <p className="mx-auto font-mono text-xs text-slate-500">[empty queue]</p>
            ) : (
              queue.map((val, idx) => {
                const isFront = idx === 0;
                const isRear = idx === queue.length - 1;
                return (
                  <div key={`${idx}-${val}`} className="flex flex-col items-center gap-1.5 shrink-0">
                    <span className="h-4 font-mono text-[10px] text-sky-300">
                      {isFront && isRear ? 'FRONT/REAR' : isFront ? 'FRONT' : isRear ? 'REAR' : ''}
                    </span>
                    <div
                      className={`flex h-16 w-16 items-center justify-center rounded-xl border font-mono text-base font-semibold tabular-nums ${
                        isFront
                          ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-100'
                          : isRear
                            ? 'border-sky-400 bg-sky-400/18 text-white'
                            : 'border-sky-200/15 bg-[#0D172B] text-slate-200'
                      }`}
                    >
                      {val}
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <p className="text-xs font-mono text-slate-400">
            Poll removes FRONT (green) · Offer appends REAR (blue) · All operations O(1)
          </p>
        </div>
      </div>
    </div>
  );
}

// 2. Two Pointers (Sorted Two Sum II)
function buildTwoPointerSteps(arr: number[], target: number) {
  const steps: {l: number; r: number; sum: number; note: string; found: boolean}[] = [];
  let l = 0;
  let r = arr.length - 1;
  while (l < r) {
    const sum = arr[l] + arr[r];
    if (sum === target) {
      steps.push({
        l,
        r,
        sum,
        note: `Found! arr[${l}] (${arr[l]}) + arr[${r}] (${arr[r]}) = ${target} in O(n) single pass.`,
        found: true,
      });
      return steps;
    }
    if (sum < target) {
      steps.push({
        l,
        r,
        sum,
        note: `Sum ${sum} < ${target}. Move LEFT pointer right (${l} → ${l + 1}) to increase sum.`,
        found: false,
      });
      l++;
    } else {
      steps.push({
        l,
        r,
        sum,
        note: `Sum ${sum} > ${target}. Move RIGHT pointer left (${r} → ${r - 1}) to decrease sum.`,
        found: false,
      });
      r--;
    }
  }
  steps.push({
    l,
    r,
    sum: 0,
    note: `Pointers met without hitting target ${target}. No pair exists.`,
    found: false,
  });
  return steps;
}

export function TwoPointersLab() {
  const arr = useMemo(() => [2, 5, 8, 11, 14, 19, 23, 28, 34], []);
  const [target, setTarget] = useState(31);
  const steps = useMemo(() => buildTwoPointerSteps(arr, target), [arr, target]);
  const [idx, setIdx] = useState(0);
  const cur = steps[Math.min(idx, steps.length - 1)];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Two Pointers — Sorted Two Sum II
          </h2>
          <p className="mt-1 text-sm text-sky-200">{cur.note}</p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="tp-target" className="text-xs text-slate-400">
            Target Sum:
          </label>
          <input
            id="tp-target"
            type="number"
            value={target}
            onChange={(e) => {
              setTarget(Number(e.target.value));
              setIdx(0);
            }}
            className="h-10 w-20 rounded-lg border border-sky-200/15 bg-[#060C18] px-2.5 font-mono text-xs text-white focus:border-sky-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setIdx((p) => Math.max(0, p - 1))}
            disabled={idx === 0}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sky-200/15 text-slate-200 disabled:opacity-40 cursor-pointer"
            aria-label="Previous step"
          >
            <SkipBack className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIdx((p) => Math.min(steps.length - 1, p + 1))}
            disabled={idx >= steps.length - 1}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-sky-400 px-4 text-xs font-semibold text-slate-950 disabled:opacity-40 cursor-pointer"
          >
            <span>Step</span>
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-9 gap-2.5 rounded-xl border border-sky-200/12 bg-[#060C18]/85 p-5">
        {arr.map((val, i) => {
          const isL = i === cur.l;
          const isR = i === cur.r;
          const inside = i >= cur.l && i <= cur.r;
          return (
            <div key={val} className="flex flex-col items-center gap-1.5">
              <span className="h-4 font-mono text-[10px] text-sky-300">
                {isL && isR ? 'L/R' : isL ? 'LEFT' : isR ? 'RIGHT' : ''}
              </span>
              <div
                className={`flex h-14 w-full items-center justify-center rounded-lg border font-mono text-base font-semibold tabular-nums transition-all ${
                  cur.found && (isL || isR)
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                    : isL || isR
                      ? 'border-sky-400 bg-sky-400/20 text-white'
                      : inside
                        ? 'border-sky-200/18 bg-[#0D172B] text-slate-200'
                        : 'border-slate-800 bg-[#080C15] text-slate-600 opacity-45'
                }`}
              >
                {val}
              </div>
              <span className="font-mono text-[11px] text-slate-500">[{i}]</span>
            </div>
          );
        })}
      </div>

      <p className="font-mono text-xs text-slate-400 tabular-nums">
        Step {idx + 1} / {steps.length} · Current sum: {cur.sum} · Brute Force: O(n²) → Two Pointers: O(n) time, O(1) space.
      </p>
    </div>
  );
}

// 3. Binary Search Tree (Insert, Search, Traversals)
interface BstNode {
  val: number;
  left: BstNode | null;
  right: BstNode | null;
}

function insertBst(root: BstNode | null, val: number): BstNode {
  if (!root) return {val, left: null, right: null};
  if (val < root.val) return {...root, left: insertBst(root.left, val)};
  if (val > root.val) return {...root, right: insertBst(root.right, val)};
  return root;
}

function traverseBst(root: BstNode | null, mode: 'inorder' | 'preorder' | 'postorder'): number[] {
  if (!root) return [];
  if (mode === 'preorder') return [root.val, ...traverseBst(root.left, mode), ...traverseBst(root.right, mode)];
  if (mode === 'postorder') return [...traverseBst(root.left, mode), ...traverseBst(root.right, mode), root.val];
  return [...traverseBst(root.left, mode), root.val, ...traverseBst(root.right, mode)];
}

interface PositionedNode {
  val: number;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

function layoutTree(
  node: BstNode | null,
  x: number,
  y: number,
  gap: number,
  out: PositionedNode[],
  parentX?: number,
  parentY?: number
) {
  if (!node) return;
  out.push({val: node.val, x, y, parentX, parentY});
  layoutTree(node.left, x - gap, y + 66, Math.max(38, gap * 0.54), out, x, y);
  layoutTree(node.right, x + gap, y + 66, Math.max(38, gap * 0.54), out, x, y);
}

export function BstLab() {
  const [values, setValues] = useState<number[]>([50, 30, 70, 20, 40, 60, 80]);
  const [inputVal, setInputVal] = useState('45');
  const [travMode, setTravMode] = useState<'inorder' | 'preorder' | 'postorder'>('inorder');
  const [stepIdx, setStepIdx] = useState(0);
  const [searchPath, setSearchPath] = useState<number[]>([]);
  const [status, setStatus] = useState('Inorder traversal always visits a BST in sorted ascending order.');

  const root = useMemo(() => {
    let r: BstNode | null = null;
    for (const v of values) r = insertBst(r, v);
    return r;
  }, [values]);

  const positioned = useMemo(() => {
    const out: PositionedNode[] = [];
    layoutTree(root, 320, 36, 145, out);
    return out;
  }, [root]);

  const traversalOrder = useMemo(() => traverseBst(root, travMode), [root, travMode]);
  const activeVal = traversalOrder[Math.min(stepIdx, traversalOrder.length - 1)];

  const handleInsert = () => {
    const n = Number(inputVal);
    if (Number.isNaN(n) || values.includes(n) || values.length >= 11) {
      setStatus(values.includes(n) ? `${n} is already in the BST.` : 'Keep demo tree ≤ 11 nodes.');
      return;
    }
    setValues((prev) => [...prev, n]);
    setSearchPath([]);
    setStepIdx(0);
    setStatus(`Inserted ${n} by comparing down from root (${values[0]}). Average O(log n).`);
  };

  const handleSearch = () => {
    const target = Number(inputVal);
    if (Number.isNaN(target)) return;
    const path: number[] = [];
    let cur = root;
    let found = false;
    while (cur) {
      path.push(cur.val);
      if (target === cur.val) {
        found = true;
        break;
      }
      cur = target < cur.val ? cur.left : cur.right;
    }
    setSearchPath(path);
    setStatus(
      found
        ? `Found ${target} in ${path.length} comparisons: ${path.join(' → ')}.`
        : `${target} not found after checking path: ${path.join(' → ')}.`
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Binary Search Tree &amp; Traversals
          </h2>
          <p className="mt-1 text-sm text-sky-200">{status}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="number"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            aria-label="BST value"
            className="h-10 w-20 rounded-lg border border-sky-200/15 bg-[#060C18] px-2.5 font-mono text-xs text-white focus:border-sky-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleInsert}
            className="inline-flex h-10 items-center gap-1 rounded-lg bg-sky-400 px-3 text-xs font-semibold text-slate-950 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Insert</span>
          </button>
          <button
            type="button"
            onClick={handleSearch}
            className="inline-flex h-10 items-center gap-1 rounded-lg border border-sky-200/20 px-3 text-xs text-sky-200 hover:bg-sky-400/10 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Search</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setValues([50, 30, 70, 20, 40, 60, 80]);
              setSearchPath([]);
              setStepIdx(0);
              setStatus('Reset BST to balanced 7-node starter tree.');
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sky-200/15 text-slate-300 cursor-pointer"
            aria-label="Reset tree"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-sky-200/12 bg-[#060C18]/85 p-3">
        <svg viewBox="0 0 640 280" className="w-full h-auto max-h-[290px]" role="img" aria-label="Binary Search Tree diagram">
          {positioned.map((n) =>
            n.parentX !== undefined && n.parentY !== undefined ? (
              <line
                key={`e-${n.val}`}
                x1={n.parentX}
                y1={n.parentY}
                x2={n.x}
                y2={n.y}
                stroke="rgba(125,211,252,0.32)"
                strokeWidth="2"
              />
            ) : null
          )}
          {positioned.map((n) => {
            const isSearchHit = searchPath.includes(n.val);
            const isActiveTrav = searchPath.length === 0 && n.val === activeVal;
            const visited = searchPath.length === 0 && traversalOrder.slice(0, stepIdx + 1).includes(n.val);
            return (
              <g key={`n-${n.val}`}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="20"
                  fill={isActiveTrav || isSearchHit ? '#38bdf8' : visited ? '#0c4a6e' : '#0d172b'}
                  stroke={isActiveTrav || isSearchHit ? '#e0f2fe' : visited ? '#38bdf8' : 'rgba(148,163,184,0.45)'}
                  strokeWidth="2"
                />
                <text
                  x={n.x}
                  y={n.y + 5}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill={isActiveTrav || isSearchHit ? '#020617' : '#f8fafc'}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {n.val}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-sky-200/12 bg-[#060C18] p-0.5">
            {(['inorder', 'preorder', 'postorder'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setTravMode(m);
                  setSearchPath([]);
                  setStepIdx(0);
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                  travMode === m ? 'bg-sky-400 text-slate-950 font-semibold' : 'text-slate-300'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchPath([]);
              setStepIdx((p) => (p + 1) % Math.max(1, traversalOrder.length));
            }}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-sky-200/20 px-3 text-xs text-sky-200 cursor-pointer"
          >
            <span>Next Visit</span>
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        <p className="font-mono text-xs text-slate-200">
          Output: [{traversalOrder.slice(0, stepIdx + 1).join(', ')}]
        </p>
      </div>
    </div>
  );
}

// 4. Recursion Tree Visualizer (Fibonacci overlapping subproblems)
interface RecNode {
  id: number;
  n: number;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
  duplicate: boolean;
}

function buildRecTree(n: number) {
  const nodes: RecNode[] = [];
  const seen = new Set<number>();
  let idCounter = 0;

  function walk(val: number, x: number, y: number, span: number, px?: number, py?: number) {
    const id = idCounter++;
    const isBase = val <= 1;
    const duplicate = !isBase && seen.has(val);
    if (!isBase) seen.add(val);
    nodes.push({id, n: val, x, y, parentX: px, parentY: py, duplicate});
    if (val <= 1) return;
    walk(val - 1, x - span, y + 60, span * 0.52, x, y);
    walk(val - 2, x + span, y + 60, span * 0.52, x, y);
  }

  walk(n, 320, 34, n === 5 ? 148 : 125);
  return nodes;
}

export function RecursionTreeLab() {
  const [n, setN] = useState(4);
  const nodes = useMemo(() => buildRecTree(n), [n]);
  const dupCount = nodes.filter((node) => node.duplicate).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Recursion Tree: Why Naive fib({n}) Explodes
          </h2>
          <p className="mt-1 text-sm text-sky-200">
            Rose nodes are redundant overlapping subproblems recomputed from scratch — memoization caches them so each state runs once.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-sky-200/12 bg-[#060C18] p-1">
          {[3, 4, 5].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setN(val)}
              className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium cursor-pointer ${
                n === val ? 'bg-sky-400 text-slate-950 font-semibold' : 'text-slate-300'
              }`}
            >
              fib({val})
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-sky-200/12 bg-[#060C18]/85 p-3">
        <svg viewBox="0 0 640 310" className="w-full h-auto max-h-[300px]" role="img" aria-label="Fibonacci recursion call tree">
          {nodes.map((node) =>
            node.parentX !== undefined && node.parentY !== undefined ? (
              <line
                key={`le-${node.id}`}
                x1={node.parentX}
                y1={node.parentY}
                x2={node.x}
                y2={node.y}
                stroke="rgba(125,211,252,0.28)"
                strokeWidth="1.6"
              />
            ) : null
          )}
          {nodes.map((node) => {
            const isBase = node.n <= 1;
            const fill = isBase ? '#064e3b' : node.duplicate ? '#881337' : '#0c4a6e';
            const stroke = isBase ? '#34d399' : node.duplicate ? '#fb7185' : '#38bdf8';
            return (
              <g key={`ln-${node.id}`}>
                <circle cx={node.x} cy={node.y} r={n === 5 ? 15 : 18} fill={fill} stroke={stroke} strokeWidth="2" />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fontSize={n === 5 ? 10 : 11}
                  fontWeight="600"
                  fill="#f8fafc"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {`f(${node.n})`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap gap-6 font-mono text-xs text-slate-300 tabular-nums">
        <span>Total recursive calls: {nodes.length}</span>
        <span className="text-rose-300">Repeated non-base calls: {dupCount}</span>
        <span className="text-emerald-300">Unique states with DP: {n + 1}</span>
      </div>
    </div>
  );
}
