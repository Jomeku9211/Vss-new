import React, { useState, useEffect } from 'react';
import { X, Package, User, Calendar, Hash, Edit2, Save, XCircle } from 'lucide-react';
import { db, auth } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, runTransaction, serverTimestamp } from 'firebase/firestore';

interface Entry {
  id: string;
  delta: number;
  at: number;
  by: string | null;
  byName: string | null;
  batchNo: string | null;
}

interface StockEntriesSliderProps {
  isOpen: boolean;
  onClose: () => void;
  stockId: string;
  stock: any;
}

export function StockEntriesSlider({ isOpen, onClose, stockId, stock }: StockEntriesSliderProps) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [nameCache, setNameCache] = useState<Record<string, string>>({});
  const [editingEntry, setEditingEntry] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [updating, setUpdating] = useState(false);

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
      if (!db) return;
      const missing = list.filter(e => e.by && !e.byName && !nameCache[e.by]);
      if (missing.length === 0) return;
      
      const uids = [...new Set(missing.map(e => e.by).filter(Boolean))];
      const promises = uids.map(async (uid) => {
        try {
          const userDoc = await db.collection('users').doc(uid).get();
          if (userDoc.exists) {
            const data = userDoc.data();
            const name = data?.name || data?.displayName || data?.username || (data?.email ? data.email.split('@')[0] : null);
            if (name) {
              setNameCache(prev => ({ ...prev, [uid]: name }));
            }
          }
        } catch (e) {
          console.warn('Failed to resolve name for', uid, e);
        }
      });
      await Promise.all(promises);
    } catch (e) {
      console.warn('Failed to resolve names', e);
    }
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  const getDisplayName = (entry: Entry) => {
    if (entry.byName) return entry.byName;
    if (entry.by && nameCache[entry.by]) return nameCache[entry.by];
    if (entry.by) return `User ${entry.by.slice(0, 8)}`;
    return 'System';
  };

  const handleEditEntry = (entry: Entry) => {
    setEditingEntry(entry.id);
    setEditValue(entry.delta.toString());
  };

  const handleCancelEdit = () => {
    setEditingEntry(null);
    setEditValue('');
  };

  const handleSaveEdit = async (entryId: string) => {
    if (!db || !stockId) return;
    
    const newDelta = parseFloat(editValue);
    if (isNaN(newDelta) || newDelta <= 0) {
      setError('Please enter a valid positive number');
      return;
    }

    setUpdating(true);
    setError(null);

    try {
      const entry = entries.find(e => e.id === entryId);
      if (!entry) throw new Error('Entry not found');

      const oldDelta = entry.delta;
      const weightDifference = newDelta - oldDelta;

      // Update the entry
      const entryRef = stockId.startsWith('root:') 
        ? doc(db, 'stocks', stockId.slice(5), 'entries', entryId)
        : doc(db, 'users', auth?.currentUser?.uid || '', 'stocks', stockId.slice(5), 'entries', entryId);

      await updateDoc(entryRef, {
        delta: newDelta,
        updatedAt: serverTimestamp()
      });

      // Update the stock's total weight
      const stockRef = stockId.startsWith('root:')
        ? doc(db, 'stocks', stockId.slice(5))
        : doc(db, 'users', auth?.currentUser?.uid || '', 'stocks', stockId.slice(5));

      await runTransaction(db, async (transaction) => {
        const stockDoc = await transaction.get(stockRef);
        if (stockDoc.exists()) {
          const currentData = stockDoc.data();
          const currentTotalWeight = currentData.totalWeight || currentData.weight || 0;
          const newTotalWeight = currentTotalWeight + weightDifference;

          transaction.update(stockRef, {
            totalWeight: newTotalWeight,
            availableWeight: Math.max(0, newTotalWeight - (currentData.holdWeight || 0)),
            updatedAt: serverTimestamp()
          });
        }
      });

      setEditingEntry(null);
      setEditValue('');
    } catch (err: any) {
      console.error('Failed to update entry:', err);
      setError(err?.message || 'Failed to update entry');
    } finally {
      setUpdating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />
      
      {/* Slider */}
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl transform transition-transform">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Stock Entries</h2>
              {stock && (
                <p className="text-sm text-gray-600 mt-1">
                  {stock.product} - {stock.company} - {stock.grade}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
            {entries.length === 0 ? (
              <div className="text-gray-500 text-center py-8">
                <Package className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                <p>No entries found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {entries.map((entry) => (
                  <div key={entry.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${entry.delta > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
                        {editingEntry === entry.id ? (
                          <div className="flex items-center space-x-2">
                            <input
                              type="number"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Weight"
                              min="0"
                              step="0.01"
                            />
                            <span className="text-sm text-gray-500">kg</span>
                          </div>
                        ) : (
                          <span className={`font-medium ${entry.delta > 0 ? 'text-green-700' : 'text-red-700'}`}>
                            {entry.delta > 0 ? '+' : ''}{entry.delta} kg
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">
                          {formatDate(entry.at)}
                        </span>
                        {editingEntry === entry.id ? (
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => handleSaveEdit(entry.id)}
                              disabled={updating}
                              className="p-1 text-green-600 hover:text-green-800 disabled:opacity-50"
                              title="Save"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              disabled={updating}
                              className="p-1 text-red-600 hover:text-red-800 disabled:opacity-50"
                              title="Cancel"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleEditEntry(entry)}
                            className="p-1 text-gray-600 hover:text-blue-600"
                            title="Edit weight"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-1 text-sm text-gray-600">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4" />
                        <span>{getDisplayName(entry)}</span>
                      </div>
                      
                      {entry.batchNo && (
                        <div className="flex items-center space-x-2">
                          <Hash className="w-4 h-4" />
                          <span>Batch: {entry.batchNo}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
