import { useEffect, useState } from 'react';
import { XIcon } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { collection, doc, getDoc, onSnapshot, orderBy, query } from 'firebase/firestore';

type Entry = {
  id: string;
  delta: number;
  at?: number;
  by?: string | null;
  byName?: string | null;
  batchNo?: string | null;
};

type StockMeta = {
  productKey?: string;
  product: string;
  company: string;
  grade: string;
  color: string;
  coating: string;
  temper: string;
  guardfilm: string; // UiStock uses guardfilm casing
  thickness: string;
  width: string;
  length: string;
  weight: string; // already formatted with unit in UI
  lastUpdatedAt?: number;
  entriesCount?: number;
};

interface StockEntriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  stockId: string; // 'root:<docId>' or 'user:<docId>'
  stock?: StockMeta | null; // optional details to render
}

export function StockEntriesModal({ isOpen, onClose, stockId, stock }: StockEntriesModalProps) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [nameCache, setNameCache] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen || !db) return;
    setError(null);
    let unsub: (() => void) | null = null;
    try {
      if (stockId.startsWith('root:')) {
        const raw = stockId.slice(5);
        const q = query(collection(db, 'stocks', raw, 'entries'), orderBy('at', 'desc'));
        unsub = onSnapshot(q, (snap) => {
          const list = snap.docs.map((d) => {
              const data = d.data() as any;
              return {
                id: d.id,
                delta: data.delta ?? 0,
                at: data.at?.seconds,
                by: data.by ?? null,
                byName: data.byName ?? null,
                batchNo: data.batchNo ?? null,
              } as Entry;
            });
          setEntries(list);
          // Resolve missing names using users/{uid}
          void resolveMissingNames(list);
        }, (err) => setError(err?.message || 'Failed to load entries'));
      } else if (stockId.startsWith('user:')) {
        const raw = stockId.slice(5);
        const u = auth?.currentUser;
        if (!u) {
          setError('Not signed in');
          return;
        }
        const q = query(collection(db, 'users', u.uid, 'stocks', raw, 'entries'), orderBy('at', 'desc'));
        unsub = onSnapshot(q, (snap) => {
          const list = snap.docs.map((d) => {
              const data = d.data() as any;
              return {
                id: d.id,
                delta: data.delta ?? 0,
                at: data.at?.seconds,
                by: data.by ?? null,
                byName: data.byName ?? null,
                batchNo: data.batchNo ?? null,
              } as Entry;
            });
          setEntries(list);
          // Resolve missing names using users/{uid}
          void resolveMissingNames(list);
        }, (err) => setError(err?.message || 'Failed to load entries'));
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to load entries');
    }
    return () => { if (unsub) unsub(); };
  }, [isOpen, stockId]);

  async function resolveMissingNames(list: Entry[]) {
    try {
      // Collect unique uids that lack byName and aren’t cached
      const uids = Array.from(new Set(list
        .map(e => (!e.byName && e.by ? e.by : null))
        .filter((v): v is string => !!v)
      )).filter(uid => !(uid in nameCache));
      if (uids.length === 0 || !db) return;
      const entries = await Promise.all(uids.map(async (uid) => {
        try {
          const ref = doc(db!, 'users', uid);
          const snap = await getDoc(ref);
          const d = snap.exists() ? (snap.data() as any) : null;
          const name = (d?.name || d?.displayName || (d?.username ? String(d.username) : null) || (d?.email ? String(d.email).split('@')[0] : null) || uid) as string;
          return [uid, name] as const;
        } catch {
          return [uid, uid] as const;
        }
      }));
      setNameCache((prev) => {
        const next = { ...prev };
        for (const [uid, name] of entries) next[uid] = name;
        return next;
      });
    } catch {
      // ignore name resolution errors
    }
  }

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="entries-title" className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-3xl max-h-[85vh] overflow-y-auto shadow-lg">
        <div className="flex items-center justify-between border-b border-neutral-gray/10 p-6 bg-gradient-to-r from-primary/10 to-primary/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
              <span className="text-primary font-bold text-lg">📊</span>
            </div>
            <div>
              <h2 id="entries-title" className="text-xl font-bold text-primary">Stock Entries</h2>
              <p className="text-sm text-neutral-gray">Track all stock movements and changes</p>
            </div>
          </div>
          <button onClick={onClose} className="text-neutral-gray hover:text-primary p-2 rounded-lg hover:bg-white/50 transition-all duration-200">
            <XIcon size={20} />
          </button>
        </div>
        <div className="p-4 space-y-4">
          {stock && (
            <div className="rounded-xl border border-neutral-gray/10 bg-gradient-to-r from-primary/5 to-primary/10 p-6 shadow-sm">
              {/* All 6 Fields in 2 Rows */}
              <div className="space-y-4">
                {/* First Row - 3 Fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3 bg-white/70 rounded-lg p-4 border border-primary/20">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-primary text-lg">🏭</span>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-gray font-medium uppercase tracking-wide">Product</div>
                      <div className="text-sm font-bold text-primary">{stock.product}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-white/70 rounded-lg p-4 border border-primary/20">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-primary text-lg">🏢</span>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-gray font-medium uppercase tracking-wide">Company</div>
                      <div className="text-sm font-bold text-primary">{stock.company}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-white/70 rounded-lg p-4 border border-primary/20">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-primary text-lg">⭐</span>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-gray font-medium uppercase tracking-wide">Grade</div>
                      <div className="text-sm font-bold text-primary">{stock.grade}</div>
                    </div>
                  </div>
                </div>

                {/* Second Row - 3 Fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3 bg-white/70 rounded-lg p-4 border border-primary/20">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-primary text-lg">🎨</span>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-gray font-medium uppercase tracking-wide">Color</div>
                      <div className="text-sm font-bold text-primary">{stock.color}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-white/70 rounded-lg p-4 border border-primary/20">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-primary text-lg">🛡️</span>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-gray font-medium uppercase tracking-wide">Coating</div>
                      <div className="text-sm font-bold text-primary">{stock.coating}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-white/70 rounded-lg p-4 border border-primary/20">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-primary text-lg">⚡</span>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-gray font-medium uppercase tracking-wide">Temper</div>
                      <div className="text-sm font-bold text-primary">{stock.temper}</div>
                    </div>
                  </div>
                </div>

                {/* Third Row - Additional Fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3 bg-white/70 rounded-lg p-4 border border-primary/20">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-primary text-lg">📦</span>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-gray font-medium uppercase tracking-wide">Guard Film</div>
                      <div className="text-sm font-bold text-primary">{stock.guardfilm}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-white/70 rounded-lg p-4 border border-primary/20">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-primary text-lg">📏</span>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-gray font-medium uppercase tracking-wide">Thickness</div>
                      <div className="text-sm font-bold text-primary">{stock.thickness} mm</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-white/70 rounded-lg p-4 border border-primary/20">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-primary text-lg">📐</span>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-gray font-medium uppercase tracking-wide">Length</div>
                      <div className="text-sm font-bold text-primary">{stock.length} mm</div>
                    </div>
                  </div>
                </div>

                {/* Fourth Row - Width */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3 bg-white/70 rounded-lg p-4 border border-primary/20">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-primary text-lg">📊</span>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-gray font-medium uppercase tracking-wide">Width</div>
                      <div className="text-sm font-bold text-primary">{stock.width} mm</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {error && <div className="mb-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">{error}</div>}
          {entries.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-neutral-gray/10 flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">📦</span>
              </div>
              <div className="text-sm text-neutral-gray">No entries yet.</div>
              <div className="text-xs text-neutral-gray/70 mt-1">Stock movements will appear here</div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-neutral-gray uppercase tracking-wide mb-3">
                <span>Recent Entries</span>
                <span>{entries.length} total</span>
              </div>
              <ul className="space-y-2">
                {entries.map((e) => (
                  <li key={e.id} className="bg-white rounded-lg border border-neutral-gray/10 p-4 hover:shadow-sm transition-all duration-200">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm ${
                          e.delta >= 0 
                            ? 'bg-green-100 text-green-700 border border-green-200' 
                            : 'bg-red-100 text-red-700 border border-red-200'
                        }`}>
                          {e.delta >= 0 ? '+' : ''}{e.delta}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-primary">
                            {e.delta >= 0 ? '+' : ''}{e.delta} Kg
                          </div>
                          {e.batchNo && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                              Batch {e.batchNo}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-neutral-gray">
                          {e.at ? new Date(e.at * 1000).toLocaleString() : '-'}
                        </div>
                        {(e.byName || e.by) && (
                          <div className="text-xs text-neutral-gray/70 mt-1">
                            by {e.byName || (e.by ? (nameCache[e.by] || e.by) : '')}
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
