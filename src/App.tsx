import { useEffect, useMemo, useState, ChangeEvent } from 'react';
import { Sidebar } from './components/Sidebar';
import { StockTable } from './components/StockTable';
import { SearchBar } from './components/SearchBar';
import { PlusIcon } from 'lucide-react';
import { AddStockModal } from './components/AddStockModal';
import { StockEntriesSlider } from './components/StockEntriesSlider';
import { BatchInfoModal } from './components/BatchInfoModal';
import { auth, db, isFirebaseReady } from './lib/firebase';
// import { useUserRole } from './lib/useUserRole';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { addDoc, collection, collectionGroup, deleteDoc, doc, getDocs, increment, onSnapshot, query, runTransaction, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { generateBatchNumber } from './lib/batchNumberGenerator';

export function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  type UiStock = {
    id: string; // composite id to support multiple collections
    productKey?: string;
    product: string;
    company: string;
    grade: string;
    color: string;
    coating: string;
    temper: string;
    guardfilm: string;
    thickness: string;
    width: string;
    length: string;
    totalWeight: string;
    availableWeight: string;
    holdWeight: string;
    createdAt?: number;
    lastUpdatedAt?: number;
    entriesCount?: number;
  };
  const [stocks, setStocks] = useState<UiStock[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [recentBatchNo, setRecentBatchNo] = useState<string | null>(null);

  const [entriesFor, setEntriesFor] = useState<string | null>(null);
  const [selectedStock, setSelectedStock] = useState<UiStock | null>(null);
  // const { role } = useUserRole();

  // Observe Firebase Auth user for display/meta; routing already guarantees access.
  useEffect(() => {
    if (!auth) return;
    // Seed initial state from currentUser to avoid brief 'Not signed in' flicker
    try {
      if (auth.currentUser) setUser(auth.currentUser as any);
    } catch {}
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  // Subscribe to all accessible stocks using a collection group; on permission issues, fallback to root + own
  useEffect(() => {
    let unsubs: Array<() => void> = [];
    if (!isFirebaseReady || !db) {
      setStocks([]);
      setLoading(false);
      return;
    }
    // Wait for a user session to avoid an initial permission error
    const current = auth?.currentUser || user;
    if (!current) {
      setStocks([]);
      setLoading(false);
      return;
    }
    const mapSnapToUi = (d: any): UiStock => {
      const data = d.data() as any;
      const createdAt = (data.createdAt && data.createdAt.seconds) ? data.createdAt.seconds : 0;
      const path = d.ref.path;
      let uiId: string;
      if (/^stocks\//.test(path)) {
        uiId = `root:${d.id}`;
      } else {
        const segments = path.split('/');
        const docId = segments[segments.length - 1];
        uiId = `user:${docId}`;
      }
      return {
        id: uiId,
        product: data.product || '-',
        company: data.company || '-',
        grade: data.grade || '-',
        color: data.color || '-',
        coating: data.coating || '-',
        temper: data.temper || '-',
        guardfilm: data.guardFilm || '-',
        productKey: data.productKey,
        thickness: String(data.thickness ?? ''),
        width: String(data.width ?? ''),
        length: String(data.length ?? ''),
        totalWeight: `${data.totalWeight ?? data.weight ?? ''} Kg`,
        availableWeight: `${data.availableWeight ?? data.weight ?? ''} Kg`,
        holdWeight: `${data.holdWeight ?? 0} Kg`,
        createdAt,
        lastUpdatedAt: (data.updatedAt && data.updatedAt.seconds) ? data.updatedAt.seconds : undefined,
        entriesCount: data.entriesCount || 0,
      } as UiStock;
    };

    const subscribeViaGroup = () => {
      try {
        // Use direct collection query instead of collection group
        const qAll = query(collection(db!, 'stocks'));
        const unsub = onSnapshot(qAll, (snap) => {
          console.log('[stocks] Snapshot received:', snap.size, 'documents');
          const all = snap.docs.map(mapSnapToUi);
          console.log('[stocks] Mapped stocks:', all);
          const sorted = all.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          setStocks(sorted);
          setLoading(false);
          if (import.meta.env.DEV) {
            // eslint-disable-next-line no-console
            console.log('[stocks] direct collection count:', snap.size);
          }
        }, (err) => {
          // eslint-disable-next-line no-console
          console.warn('[Stocks] Collection subscribe failed:', err);
          // Fall back
          subscribeViaRootAndOwn();
        });
        unsubs.push(unsub);
      } catch (e) {
        console.error('Error in subscribeViaGroup:', e);
        subscribeViaRootAndOwn();
      }
    };

    const subscribeViaRootAndOwn = () => {
      const allDocs = new Map<string, any>();
      const publish = () => {
        const list = Array.from(allDocs.values()).map(mapSnapToUi);
        const sorted = list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setStocks(sorted);
        setLoading(false);
        if (import.meta.env.DEV) {
          const rootCount = Array.from(allDocs.keys()).filter((p) => p.startsWith('stocks/')).length;
          const ownCount = Array.from(allDocs.keys()).filter((p) => p.includes('/stocks/')).length - rootCount;
          // eslint-disable-next-line no-console
          console.log('[stocks] root count:', rootCount, 'own count:', ownCount);
        }
      };
      try {
        const unsubRoot = onSnapshot(collection(db!, 'stocks'), (snap) => {
          console.log('[stocks] Root collection snapshot:', snap.docs.length, 'documents');
          snap.docChanges().forEach((ch) => {
            const p = ch.doc.ref.path;
            if (ch.type === 'removed') allDocs.delete(p); else allDocs.set(p, ch.doc);
          });
          publish();
        }, (error) => {
          console.error('[stocks] Root collection error:', error);
          publish();
        });
        unsubs.push(unsubRoot);
      } catch {}
      const current = auth?.currentUser || user;
      if (current) {
        try {
          const unsubOwn = onSnapshot(collection(db!, 'users', current.uid, 'stocks'), (snap) => {
            snap.docChanges().forEach((ch) => {
              const p = ch.doc.ref.path;
              if (ch.type === 'removed') allDocs.delete(p); else allDocs.set(p, ch.doc);
            });
            publish();
          }, () => publish());
          unsubs.push(unsubOwn);
        } catch {}
      }
    };

    subscribeViaGroup();
    return () => { unsubs.forEach((u) => u()); };
  }, [user]);

  const totalWeight = useMemo(() => stocks.reduce((sum, stock) => {
    const weight = parseInt(stock.totalWeight.replace(' Kg', ''));
    return sum + (isNaN(weight) ? 0 : weight);
  }, 0), [stocks]);

  // Removed debug stock counts from header

  const handleDelete = async (id: string) => {
    if (!isFirebaseReady || !db) {
      setActionError('Stocks delete failed: Firebase is not configured.');
      return;
    }
    try {
      if (id.startsWith('user:')) {
        const raw = id.slice(5);
        const current = auth?.currentUser || user;
        if (!current) throw new Error('not-signed-in');
        await deleteDoc(doc(db, 'users', current.uid, 'stocks', raw));
      } else {
        const raw = id.startsWith('root:') ? id.slice(5) : id;
        await deleteDoc(doc(db, 'stocks', raw));
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Delete failed', e);
      const err = e as any;
      const maybeMsg = (err && (err.message || err.code)) ? ` (${err.code || ''} ${err.message || ''})` : '';
      setActionError(`Stocks delete failed${maybeMsg}.`);
    }
  };

  const handleAddStock = async (newStock: any) => {
    setActionError(null);
    if (!isFirebaseReady || !db) {
      setActionError('Stocks add failed: Firebase is not configured.');
      return;
    }
    try {
      const current = auth?.currentUser || user;
      // Normalize + build a deterministic key for the product combination
      // Canonical mappers
      const toUpper = (v: any) => String(v || '').trim().toUpperCase();
      const canonicalProduct = (input: any) => {
        const s = toUpper(input);
        if (s === 'GPC' || s === 'GP COIL' || s === 'GP_COIL' || s === 'GP C') return 'GPC';
        if (s === 'GPS' || s === 'GP SHEET' || s === 'GP_SHEET') return 'GP Sheet';
        if (s === 'GC COIL' || s === 'GCC' || s === 'GC_C' || s === 'CG COIL' || s === 'CGC') return 'GC Coil';
        if (s === 'GC SHEET' || s === 'GCS' || s === 'CG SHEET') return 'GC Sheet';
        if (s === 'HR COIL' || s === 'HRC') return 'HR Coil';
        if (s === 'HR SHEET' || s === 'HRS') return 'HR Sheet';
        if (s === 'CR COIL' || s === 'CRC') return 'CR Coil';
        if (s === 'CR SHEET' || s === 'CRS') return 'CR Sheet';
        if (s === 'COLOR COIL' || s === 'CC') return 'Color Coil';
        if (s === 'CP COIL') return 'CP Coil';
        if (s === 'CP SHEET') return 'CP Sheet';
        if (s === 'PROFILE SHEET' || s === 'PROFILE') return 'Profile Sheet';
        // Title case fallback
        return s.toLowerCase().split(' ').filter(Boolean).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      };

      const norm = {
        product: canonicalProduct(newStock.product),
        company: toUpper(newStock.company),
        grade: toUpper(newStock.grade),
        color: toUpper(newStock.color),
        coating: String(newStock.coating || '').trim(),
        temper: toUpper(newStock.temper),
        guardFilm: toUpper(newStock.guardFilm),
        thickness: Number(newStock.thickness),
        width: Math.round(Number(newStock.width)),
        length: Math.round(Number(newStock.length)),
        weight: Number(newStock.weight),
      };
      const productKey = [
        norm.product,
        norm.company,
        norm.grade,
        norm.color,
        norm.coating,
        norm.temper,
        norm.guardFilm,
        // Use fixed precision for stable keys
        norm.thickness.toFixed(3),
        String(norm.width),
        // NOTE: length intentionally excluded from productKey/doc ID
      ].join('|').toUpperCase();

  const basePayload = {
        product: norm.product,
        company: norm.company,
        grade: norm.grade,
        color: norm.color,
        coating: norm.coating,
        temper: norm.temper,
        guardFilm: norm.guardFilm,
  thickness: Number(norm.thickness.toFixed(3)),
  width: norm.width,
  length: norm.length,
        productKey,
        createdBy: current?.uid || null,
        createdByEmail: current?.email || null,
        status: 'active',
      } as any;

      // Helper to upsert into a collection path (root or user subcollection)
  const upsertInto = async (path: string[]) => {
        // Build collection ref for 1 or 3 segment paths (supported in this app)
        const colRef = path.length === 1
          ? collection(db!, path[0])
          : collection(db!, path[0], path[1], path[2]);
        const keyRef = doc(colRef, productKey);

        // First, try to find an existing legacy doc (created before productKey) by matching all fields
        // If found, increment its weight; else use the deterministic key doc in a transaction
        try {
          const legacyQ = query(
            colRef,
            where('product', '==', norm.product),
            where('company', '==', norm.company),
            where('grade', '==', norm.grade),
            where('color', '==', norm.color),
            where('coating', '==', norm.coating),
            where('temper', '==', norm.temper),
            where('guardFilm', '==', norm.guardFilm),
            where('thickness', '==', norm.thickness),
            where('width', '==', norm.width),
            // length intentionally not matched to consolidate by productKey without length
          );
          const legacySnap = await getDocs(legacyQ);
          if (!legacySnap.empty) {
            const target = legacySnap.docs[0].ref; // if multiple (shouldn't), just update first
            await runTransaction(db!, async (tx) => {
              const existing = await tx.get(target);
              const ex = existing.exists() ? (existing.data() as any) : {};
              const prevTotal = (ex.totalWeight ?? ex.weight ?? 0) || 0;
              const prevHold = (ex.holdWeight ?? 0) || 0;
              const newTotal = prevTotal + norm.weight;
              const newAvail = Math.max(0, newTotal - prevHold);
              tx.update(target, {
                // Maintain both legacy and new fields
                weight: newTotal,
                totalWeight: newTotal,
                holdWeight: prevHold,
                availableWeight: newAvail,
                updatedAt: serverTimestamp(),
                productKey: (existing.exists() ? (ex.productKey || productKey) : productKey),
                entriesCount: increment(1),
              });
            });
            // Append entry record
        try {
          const batchNo = generateBatchNumber();
              const entriesRef = collection(target, 'entries');
              await addDoc(entriesRef, {
                delta: norm.weight,
                at: serverTimestamp(),
        by: current?.uid || null,
        byName: current?.displayName || (current?.email ? current.email.split('@')[0] : null),
            batchNo,
              });
              setRecentBatchNo(batchNo);
            } catch (e) {
              // Best-effort; ignore if entries cannot be written due to rules
              // eslint-disable-next-line no-console
              console.warn('Entries write failed (legacy target)', e);
            }
            return; // done
          }
        } catch (legacyErr) {
          // If the compound query requires an index or fails, fall through to key-based upsert
          // eslint-disable-next-line no-console
          console.warn('Legacy match query failed or needs index; falling back to key upsert', legacyErr);
        }

        // Key-based upsert in a transaction (concurrency-safe)
        await runTransaction(db!, async (tx) => {
          const snap = await tx.get(keyRef);
          if (snap.exists()) {
            const ex = snap.data() as any;
            const prevTotal = (ex.totalWeight ?? ex.weight ?? 0) || 0;
            const prevHold = (ex.holdWeight ?? 0) || 0;
            const newTotal = prevTotal + norm.weight;
            const newAvail = Math.max(0, newTotal - prevHold);
            tx.update(keyRef, {
              // Maintain both legacy and new fields
              weight: newTotal,
              totalWeight: newTotal,
              holdWeight: prevHold,
              availableWeight: newAvail,
              updatedAt: serverTimestamp(),
              entriesCount: increment(1),
            });
          } else {
            tx.set(keyRef, {
              ...basePayload,
              // Initialize weight fields
              weight: norm.weight,
              totalWeight: norm.weight,
              holdWeight: 0,
              availableWeight: norm.weight,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
              entriesCount: 1,
            });
          }
        });
        // Append entry record under the deterministic key doc
  try {
      const batchNo = generateBatchNumber();
          const entriesRef = collection(keyRef, 'entries');
          await addDoc(entriesRef, {
            delta: norm.weight,
            at: serverTimestamp(),
      by: current?.uid || null,
      byName: current?.displayName || (current?.email ? current.email.split('@')[0] : null),
            batchNo,
          });
      setRecentBatchNo(batchNo);
        } catch (e) {
          // Best-effort; ignore if entries cannot be written due to rules
          // eslint-disable-next-line no-console
          console.warn('Entries write failed', e);
        }
      };

      // Try root first; if permission denied, fallback to user subcollection
      try {
        await upsertInto(['stocks']);
      } catch (err: any) {
        if (current && (err?.code === 'permission-denied' || /permission/i.test(err?.message || ''))) {
          await upsertInto(['users', current.uid, 'stocks']);
        } else {
          throw err;
        }
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Add failed', e);
      const err = e as any;
      const code = err?.code || 'error';
      const msg = err?.message || '';
      setActionError(`Stocks add failed (${code} ${msg}).`);
    }
  };



  const filteredStocks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return stocks;
    return stocks.filter((s) => {
      const haystack = [
        s.product,
        s.company,
        s.grade,
        s.color,
        s.coating,
        s.temper,
        s.guardfilm,
        s.thickness,
        s.width,
        s.length,
        s.weight,
      ]
        .map((v) => String(v || '').toLowerCase())
        .join(' ');
      return haystack.includes(q);
    });
  }, [stocks, searchQuery]);

  return (
    <div className="flex h-screen w-full bg-neutral-light font-inter">
      <Sidebar />
      <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
        <div className="mb-8">
          <h1 className="font-poppins text-3xl font-bold text-primary mb-1">Stock Management</h1>
          <p className="text-neutral-gray">Track and manage your inventory</p>
          {user && (
            <div className="mt-2 text-xs text-neutral-gray">
              Signed in as <span className="font-medium text-primary">{user.email || user.uid}</span>
            </div>
          )}
        </div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div className="flex-1 max-w-md">
            <SearchBar value={searchQuery} onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)} onClear={() => setSearchQuery('')} />
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white rounded-lg shadow-card p-3 flex items-center">
              <div className="mr-3">
                <p className="text-sm text-neutral-gray">Total Weight</p>
                <p className="font-semibold text-primary-light">{totalWeight} Kg</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-accent-green/10 flex items-center justify-center">
                <span className="text-accent-green text-sm font-medium">Kg</span>
              </div>
            </div>
            {/* Debug header lines removed per request */}
            <button onClick={() => setIsModalOpen(true)} className="bg-accent-green text-white px-4 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-all hover:bg-accent-green/90 hover:shadow-md active:translate-y-0.5">
              <PlusIcon size={18} />
              <span>Add Stock</span>
            </button>
          </div>
        </div>
        {actionError && <div className="mb-4 bg-red-50 text-red-700 border border-red-200 rounded-md p-3">{actionError}</div>}
        {loading ? (
          <div className="bg-white rounded-lg p-4 text-neutral-gray border border-neutral-gray/10">Loading stocks…</div>
        ) : filteredStocks.length === 0 ? (
          <div className="bg-white rounded-xl shadow-card p-6 border border-neutral-gray/10">
            <h3 className="text-lg font-semibold text-primary mb-1">No stocks to display</h3>
            <p className="text-neutral-gray mb-4">{searchQuery ? 'Try clearing the search or adjusting filters.' : 'Add a stock to get started.'}</p>
            <div className="flex gap-3">
              <button onClick={() => setIsModalOpen(true)} className="bg-accent-green text-white px-4 py-2 rounded-lg">Add Stock</button>
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="px-4 py-2 rounded-lg border border-neutral-gray/20">Clear Search</button>
              )}
              {import.meta.env.DEV && (
                <a href="/__seed_stocks" className="px-4 py-2 rounded-lg border border-neutral-gray/20 text-primary">Seed demo stocks</a>
              )}
            </div>
          </div>
        ) : (
          <StockTable
            stocks={filteredStocks as any}
            onDelete={handleDelete as any}
            onRowClick={(id: string | number) => {
              const s = stocks.find(st => st.id === String(id)) || null;
              setSelectedStock(s as any);
              setEntriesFor(String(id));
            }}
          />
        )}
        <AddStockModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={handleAddStock} />
    {entriesFor && (
          <StockEntriesSlider
            isOpen={!!entriesFor}
            onClose={() => setEntriesFor(null)}
            stockId={entriesFor}
            stock={selectedStock as any}
          />
        )}
        <BatchInfoModal
          isOpen={!!recentBatchNo}
          batchNo={recentBatchNo || ''}
          onClose={() => setRecentBatchNo(null)}
        />
      </main>
    </div>
  );
}