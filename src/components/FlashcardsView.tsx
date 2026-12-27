import {useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Loader2,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
  Wand2,
} from 'lucide-react';
import {ASSETS} from '../lib/assets';
import {STARTER_FLASHCARD_DECKS} from '../data/flashcardDecks';
import type {Flashcard, FlashcardDeck, TutorMode} from '../types/academy';

const STORAGE_KEY = 'six-eyes-java-flashcards-v1';

interface FlashcardsViewProps {
  onOpenTutor: (opts: {mode: TutorMode; topic: string; prompt?: string}) => void;
}

function loadDecks(): FlashcardDeck[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return STARTER_FLASHCARD_DECKS;
    const parsed = JSON.parse(raw) as FlashcardDeck[];
    if (!Array.isArray(parsed) || parsed.length === 0) return STARTER_FLASHCARD_DECKS;
    return parsed;
  } catch {
    return STARTER_FLASHCARD_DECKS;
  }
}

export function FlashcardsView({onOpenTutor}: FlashcardsViewProps) {
  const [decks, setDecks] = useState<FlashcardDeck[]>(() => {
    if (typeof window === 'undefined') return STARTER_FLASHCARD_DECKS;
    return loadDecks();
  });
  const [selectedDeckId, setSelectedDeckId] = useState<string>(() => decks[0]?.id ?? 'deck-m1-jvm');
  const [cardFilter, setCardFilter] = useState<'all' | 'review' | 'mastered'>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);

  // AI generator form state
  const [genTopic, setGenTopic] = useState('');
  const [genNotes, setGenNotes] = useState('');
  const [genLevel, setGenLevel] = useState<'Core' | 'Intermediate' | 'Exam Tough'>('Intermediate');
  const [genCount, setGenCount] = useState(6);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Manual card form
  const [newQ, setNewQ] = useState('');
  const [newA, setNewA] = useState('');
  const [newHint, setNewHint] = useState('');
  const [newTrap, setNewTrap] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
    } catch {
      // Ignore quota errors
    }
  }, [decks]);

  const activeDeck = decks.find((d) => d.id === selectedDeckId) ?? decks[0];

  const visibleCards = useMemo(() => {
    if (!activeDeck) return [];
    if (cardFilter === 'all') return activeDeck.cards;
    return activeDeck.cards.filter((c) => c.status === cardFilter);
  }, [activeDeck, cardFilter]);

  const safeIdx = visibleCards.length > 0 ? Math.min(cardIndex, visibleCards.length - 1) : 0;
  const currentCard = visibleCards[safeIdx];

  const masteredCount = activeDeck
    ? activeDeck.cards.filter((c) => c.status === 'mastered').length
    : 0;
  const reviewCount = activeDeck
    ? activeDeck.cards.filter((c) => c.status === 'review').length
    : 0;
  const totalCount = activeDeck?.cards.length ?? 0;
  const pct = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (!currentCard) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        setCardIndex((i) => (i + 1) % visibleCards.length);
        setFlipped(false);
        setShowHint(false);
      } else if (e.key === 'ArrowLeft') {
        setCardIndex((i) => (i - 1 + visibleCards.length) % visibleCards.length);
        setFlipped(false);
        setShowHint(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, visibleCards.length]);

  const updateCardStatus = (cardId: string, status: Flashcard['status']) => {
    setDecks((prev) =>
      prev.map((d) =>
        d.id !== activeDeck.id
          ? d
          : {...d, cards: d.cards.map((c) => (c.id === cardId ? {...c, status} : c))}
      )
    );
    setFlipped(false);
    setShowHint(false);
    if (cardFilter === 'all' && visibleCards.length > 1) {
      setCardIndex((i) => (i + 1) % visibleCards.length);
    }
  };

  const handleShuffleDeck = () => {
    if (!activeDeck) return;
    setDecks((prev) =>
      prev.map((d) =>
        d.id !== activeDeck.id
          ? d
          : {...d, cards: [...d.cards].sort(() => Math.random() - 0.5)}
      )
    );
    setCardIndex(0);
    setFlipped(false);
    setShowHint(false);
  };

  const handleDeleteDeck = (deckId: string) => {
    if (decks.length <= 1) return;
    const next = decks.filter((d) => d.id !== deckId);
    setDecks(next);
    if (selectedDeckId === deckId) {
      setSelectedDeckId(next[0].id);
      setCardIndex(0);
      setFlipped(false);
    }
  };

  const handleGenerateDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!genTopic.trim() && !genNotes.trim()) return;
    setGenerating(true);
    setGenError(null);

    try {
      const response = await fetch('/api/flashcards/generate', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          topic: genTopic.trim(),
          notes: genNotes.trim(),
          level: genLevel,
          count: genCount,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not generate flashcards right now.');
      }

      const newDeck: FlashcardDeck = {
        id: `deck-custom-${Date.now()}`,
        title: String(data.deckTitle || genTopic || 'Exam Deck'),
        topic: genTopic.trim() || 'Generated from notes',
        createdAt: new Date().toISOString().slice(0, 10),
        isCustom: true,
        cards: (data.cards as Omit<Flashcard, 'id' | 'status'>[]).map((c, idx) => ({
          id: `fc-${Date.now()}-${idx}`,
          question: c.question,
          answer: c.answer,
          hint: c.hint || 'Break the problem down into memory, execution, or complexity.',
          examTrap: c.examTrap || 'Double-check edge cases and compile-time vs runtime rules.',
          difficulty: c.difficulty || genLevel,
          status: 'unseen',
        })),
      };

      setDecks((prev) => [newDeck, ...prev]);
      setSelectedDeckId(newDeck.id);
      setCardFilter('all');
      setCardIndex(0);
      setFlipped(false);
      setShowHint(false);
      setShowGenerator(false);
      setGenTopic('');
      setGenNotes('');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate flashcards.');
    } finally {
      setGenerating(false);
    }
  };

  const handleAddManualCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQ.trim() || !newA.trim() || !activeDeck) return;
    const card: Flashcard = {
      id: `fc-manual-${Date.now()}`,
      question: newQ.trim(),
      answer: newA.trim(),
      hint: newHint.trim() || 'Recall the core analogy before answering.',
      examTrap: newTrap.trim() || 'Watch for subtle boundary or null cases.',
      difficulty: 'Intermediate',
      status: 'unseen',
    };
    setDecks((prev) =>
      prev.map((d) => (d.id === activeDeck.id ? {...d, cards: [...d.cards, card]} : d))
    );
    setNewQ('');
    setNewA('');
    setNewHint('');
    setNewTrap('');
    setShowAddCard(false);
    setCardFilter('all');
    setCardIndex(activeDeck.cards.length);
    setFlipped(false);
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)]">
      {/* Ethereal Gojo atmospheric background */}
      <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
        <img
          src={ASSETS.roadmapBackdrop}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-32"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050811]/72 via-[#050811]/82 to-[#050811]/95" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-5 border-b border-sky-100/12 pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-sky-300">
              Active Recall &amp; Exam Prep · Saved Automatically
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Exam Flashcards Studio
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              Flip cards with Spacebar, switch with arrow keys, track weak spots, or let Professor
              Gojo craft a fresh exam deck from any topic or pasted lecture notes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowGenerator((v) => !v);
                setShowAddCard(false);
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-400 px-4 text-xs font-semibold text-slate-950 transition-all hover:bg-sky-300 cursor-pointer whitespace-nowrap"
            >
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showGenerator ? 'Close Generator' : 'Generate AI Deck'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAddCard((v) => !v);
                setShowGenerator(false);
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-sky-200/20 bg-[#0A1324]/75 px-3.5 text-xs font-medium text-slate-100 hover:border-sky-300/45 cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Card</span>
            </button>
          </div>
        </div>

        {/* AI Deck Generator Drawer */}
        {showGenerator && (
          <form
            onSubmit={handleGenerateDeck}
            className="ethereal-panel mt-6 rounded-2xl p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={ASSETS.tutorPortrait}
                  alt="Gojo Satoru"
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 rounded-lg object-cover object-[50%_18%] border border-sky-200/25"
                />
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Generate Custom Exam Deck
                  </h2>
                  <p className="text-xs text-slate-300">
                    Enter a syllabus topic, paste class notes, or both — Gojo writes hints and exam traps too.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-12">
              <div className="md:col-span-6">
                <label htmlFor="gen-topic" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Topic or Exam Chapter
                </label>
                <input
                  id="gen-topic"
                  type="text"
                  value={genTopic}
                  onChange={(e) => setGenTopic(e.target.value)}
                  placeholder="e.g., Multithreading, HashMap internals, Dijkstra"
                  className="h-11 w-full rounded-lg border border-sky-200/15 bg-[#060C18]/90 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div className="md:col-span-3">
                <label htmlFor="gen-level" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Difficulty
                </label>
                <select
                  id="gen-level"
                  value={genLevel}
                  onChange={(e) => setGenLevel(e.target.value as 'Core' | 'Intermediate' | 'Exam Tough')}
                  className="h-11 w-full rounded-lg border border-sky-200/15 bg-[#060C18]/90 px-3 text-sm text-white focus:border-sky-400 focus:outline-none"
                >
                  <option value="Core">Core</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Exam Tough">Exam Tough</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <label htmlFor="gen-count" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Card Count
                </label>
                <select
                  id="gen-count"
                  value={genCount}
                  onChange={(e) => setGenCount(Number(e.target.value))}
                  className="h-11 w-full rounded-lg border border-sky-200/15 bg-[#060C18]/90 px-3 text-sm text-white focus:border-sky-400 focus:outline-none"
                >
                  <option value={4}>4 cards</option>
                  <option value={6}>6 cards</option>
                  <option value={8}>8 cards</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="gen-notes" className="block text-xs font-medium text-slate-300 mb-1.5">
                Optional Lecture Notes / Syllabus Points
              </label>
              <textarea
                id="gen-notes"
                rows={3}
                value={genNotes}
                onChange={(e) => setGenNotes(e.target.value)}
                placeholder="Paste messy notes or bullet points here and Professor Gojo will turn them into sharp exam Q&As…"
                className="w-full rounded-lg border border-sky-200/15 bg-[#060C18]/90 p-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            {genError && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{genError}</span>
              </div>
            )}

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowGenerator(false)}
                className="rounded-lg border border-sky-200/15 px-4 py-2 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={generating || (!genTopic.trim() && !genNotes.trim())}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 disabled:opacity-50 cursor-pointer"
              >
                {generating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{generating ? 'Generating Deck…' : 'Create Flashcards'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Manual Card Drawer */}
        {showAddCard && activeDeck && (
          <form onSubmit={handleAddManualCard} className="ethereal-panel mt-6 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Add Card to “{activeDeck.title}”
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <textarea
                rows={2}
                required
                value={newQ}
                onChange={(e) => setNewQ(e.target.value)}
                placeholder="Front question…"
                className="rounded-lg border border-sky-200/15 bg-[#060C18]/90 p-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
              <textarea
                rows={2}
                required
                value={newA}
                onChange={(e) => setNewA(e.target.value)}
                placeholder="Back answer…"
                className="rounded-lg border border-sky-200/15 bg-[#060C18]/90 p-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
              <input
                type="text"
                value={newHint}
                onChange={(e) => setNewHint(e.target.value)}
                placeholder="Optional memory hint…"
                className="h-10 rounded-lg border border-sky-200/15 bg-[#060C18]/90 px-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
              <input
                type="text"
                value={newTrap}
                onChange={(e) => setNewTrap(e.target.value)}
                placeholder="Optional exam trap warning…"
                className="h-10 rounded-lg border border-sky-200/15 bg-[#060C18]/90 px-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddCard(false)}
                className="rounded-lg border border-sky-200/15 px-4 py-2 text-xs text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-sky-400 px-5 py-2 text-xs font-semibold text-slate-950 cursor-pointer"
              >
                Save Card
              </button>
            </div>
          </form>
        )}

        {/* Main Workspace Grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12 items-start">
          {/* Deck Selector Column */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="ethereal-panel rounded-2xl p-4 space-y-2">
              <p className="px-2 pt-1 text-xs font-medium text-slate-400">Your Study Decks</p>
              {decks.map((deck) => {
                const isSelected = deck.id === activeDeck?.id;
                const dMastered = deck.cards.filter((c) => c.status === 'mastered').length;
                return (
                  <div
                    key={deck.id}
                    className={`flex items-start justify-between gap-2 rounded-xl border p-3.5 transition-all ${
                      isSelected
                        ? 'border-sky-300/45 bg-sky-400/12'
                        : 'border-transparent hover:border-sky-200/15 hover:bg-white/[0.03]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDeckId(deck.id);
                        setCardIndex(0);
                        setCardFilter('all');
                        setFlipped(false);
                        setShowHint(false);
                      }}
                      className="flex-1 text-left cursor-pointer min-w-0"
                    >
                      <p className="font-display text-sm font-semibold text-white truncate">
                        {deck.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400 truncate">{deck.topic}</p>
                      <p className="mt-2 font-mono text-[11px] text-sky-300 tabular-nums">
                        {dMastered}/{deck.cards.length} mastered
                      </p>
                    </button>
                    {deck.isCustom && decks.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteDeck(deck.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-300 cursor-pointer"
                        aria-label={`Delete ${deck.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-sky-200/15">
              <img
                src={ASSETS.masteryPortrait}
                alt="Ethereal anime portrait with crystalline blue eyes and glowing light"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover object-[50%_18%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050811] via-[#050811]/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-xs font-medium text-sky-300">Active Recall Rule</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  Say your answer out loud before flipping. Struggling for 5 seconds locks the
                  memory in 3× deeper than re-reading.
                </p>
              </div>
            </div>
          </aside>

          {/* Interactive 3D Flashcard Stage */}
          <section className="lg:col-span-8 space-y-5">
            {activeDeck && (
              <div className="ethereal-panel rounded-2xl p-6 space-y-5">
                {/* Deck Stats & Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-white">
                      {activeDeck.title}
                    </h2>
                    <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                      Mastered {masteredCount} · Review {reviewCount} · Total {totalCount} ({pct}%)
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-lg border border-sky-200/12 bg-[#060C18] p-0.5">
                      {(['all', 'review', 'mastered'] as const).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => {
                            setCardFilter(f);
                            setCardIndex(0);
                            setFlipped(false);
                            setShowHint(false);
                          }}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize cursor-pointer ${
                            cardFilter === f
                              ? 'bg-sky-400 text-slate-950 font-semibold'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {f === 'review' ? 'Needs Review' : f}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleShuffleDeck}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-sky-200/15 px-2.5 text-xs text-slate-200 hover:border-sky-300/40 cursor-pointer"
                    >
                      <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Shuffle</span>
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/80">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 to-indigo-300 transition-all duration-300"
                    style={{width: `${pct}%`}}
                  />
                </div>

                {/* 3D Flip Card */}
                {!currentCard ? (
                  <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-sky-200/12 bg-[#060C18]/70 p-8 text-center">
                    <p className="text-sm text-slate-300">
                      No cards currently marked as “{cardFilter === 'review' ? 'Needs Review' : cardFilter}”.
                    </p>
                    <button
                      type="button"
                      onClick={() => setCardFilter('all')}
                      className="mt-3 text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
                    >
                      View all cards
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flashcard-scene h-[340px] sm:h-[360px] w-full">
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setFlipped((f) => !f)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') setFlipped((f) => !f);
                        }}
                        aria-label={flipped ? 'Show card question' : 'Flip card to reveal answer'}
                        className={`flashcard-inner cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                          flipped ? 'is-flipped' : ''
                        }`}
                      >
                        {/* Front */}
                        <div className="flashcard-face ethereal-glow-ring flex flex-col justify-between rounded-2xl overflow-hidden bg-[#081020] p-7">
                          <img
                            src={ASSETS.heroBackdrop}
                            alt=""
                            referrerPolicy="no-referrer"
                            aria-hidden="true"
                            className="absolute inset-0 h-full w-full object-cover object-[85%_20%] opacity-18 pointer-events-none"
                          />
                          <div className="absolute inset-0 bg-gradient-to-br from-[#0B162C]/88 via-[#070E1D]/92 to-[#0A1328]/85 pointer-events-none" />

                          <div className="relative flex items-center justify-between text-xs">
                            <span className="text-sky-300 font-medium">
                              Question · {currentCard.difficulty}
                            </span>
                            <span className="font-mono text-slate-400 tabular-nums">
                              {safeIdx + 1} / {visibleCards.length}
                            </span>
                          </div>

                          <div className="relative my-auto py-4">
                            <p className="font-display text-xl sm:text-2xl font-semibold leading-snug text-white">
                              {currentCard.question}
                            </p>
                            {showHint && (
                              <p className="mt-4 rounded-lg border border-sky-300/25 bg-sky-400/10 px-3.5 py-2.5 text-xs leading-relaxed text-sky-100">
                                <strong className="text-sky-300">Hint:</strong> {currentCard.hint}
                              </p>
                            )}
                          </div>

                          <div className="relative flex items-center justify-between text-xs text-slate-400">
                            <span>Click card or press Space to reveal</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowHint((h) => !h);
                              }}
                              className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-sky-300 hover:bg-sky-400/12 cursor-pointer"
                            >
                              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Back */}
                        <div className="flashcard-face flashcard-back ethereal-glow-ring flex flex-col justify-between rounded-2xl overflow-hidden bg-[#071122] p-7">
                          <img
                            src={ASSETS.visualizerBackdrop}
                            alt=""
                            referrerPolicy="no-referrer"
                            aria-hidden="true"
                            className="absolute inset-0 h-full w-full object-cover object-[88%_25%] opacity-22 pointer-events-none"
                          />
                          <div className="absolute inset-0 bg-gradient-to-br from-[#071326]/92 via-[#060D1C]/94 to-[#0B1730]/90 pointer-events-none" />

                          <div className="relative flex items-center justify-between text-xs">
                            <span className="text-emerald-300 font-medium">Answer Breakdown</span>
                            <span className="font-mono text-slate-400 tabular-nums">
                              {safeIdx + 1} / {visibleCards.length}
                            </span>
                          </div>

                          <div className="relative my-auto space-y-4 overflow-y-auto py-2">
                            <p className="text-sm sm:text-base leading-relaxed text-slate-100">
                              {currentCard.answer}
                            </p>
                            <div className="rounded-lg border border-rose-300/25 bg-rose-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-rose-100">
                              <strong className="text-rose-300">Exam Trap:</strong>{' '}
                              {currentCard.examTrap}
                            </div>
                          </div>

                          <div className="relative flex items-center justify-between text-xs">
                            <span className="text-slate-400">Rate recall below to continue</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenTutor({
                                  mode: 'professor',
                                  topic: activeDeck.title,
                                  prompt: `Expand deeply on this exam flashcard with a Java code example and memory diagram:\n\nQ: ${currentCard.question}\nA: ${currentCard.answer}`,
                                });
                              }}
                              className="inline-flex items-center gap-1 text-sky-300 font-semibold hover:text-sky-200 cursor-pointer"
                            >
                              <span>Ask Gojo deeper</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Navigation & Rating Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCardIndex((i) => (i - 1 + visibleCards.length) % visibleCards.length);
                            setFlipped(false);
                            setShowHint(false);
                          }}
                          className="inline-flex h-10 items-center gap-1 rounded-lg border border-sky-200/15 px-3 text-xs text-slate-200 hover:border-sky-300/40 cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                          <span>Prev</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFlipped((f) => !f)}
                          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-sky-200/15 px-3.5 text-xs text-slate-200 hover:border-sky-300/40 cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Flip</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCardIndex((i) => (i + 1) % visibleCards.length);
                            setFlipped(false);
                            setShowHint(false);
                          }}
                          className="inline-flex h-10 items-center gap-1 rounded-lg border border-sky-200/15 px-3 text-xs text-slate-200 hover:border-sky-300/40 cursor-pointer"
                        >
                          <span>Next</span>
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateCardStatus(currentCard.id, 'review')}
                          className="inline-flex h-10 items-center rounded-lg border border-rose-300/35 bg-rose-500/10 px-4 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 cursor-pointer"
                        >
                          Needs Review
                        </button>
                        <button
                          type="button"
                          onClick={() => updateCardStatus(currentCard.id, 'mastered')}
                          className="inline-flex h-10 items-center rounded-lg bg-sky-400 px-4 text-xs font-semibold text-slate-950 hover:bg-sky-300 cursor-pointer"
                        >
                          Got It
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
