import { useEffect, useState } from 'react';
import { SearchBar } from '../components/SearchBar';
import { UserCard } from '../components/UserCard';
import { AddUserModal } from '../components/AddUserModal';
import { Sidebar } from '../components/Sidebar';
import { useUserRole } from '../lib/useUserRole';
import { PlusIcon, UserIcon, FilterIcon, ArrowDownIcon, ArrowUpIcon } from 'lucide-react';
import { app, db, isFirebaseReady } from '../lib/firebase';
import { collection, onSnapshot, serverTimestamp, deleteDoc, doc, query, orderBy, getDoc, setDoc, getDocs, where, limit } from 'firebase/firestore';
import { getAuth, initializeAuth, browserLocalPersistence, indexedDBLocalPersistence, type Auth } from 'firebase/auth';
export const Users = () => {
  const { role, loading: roleLoading } = useUserRole();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sortBy, setSortBy] = useState<keyof UserDoc>('name' as keyof UserDoc);
  const [sortDirection, setSortDirection] = useState('asc');
  const [filterOpen, setFilterOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [animatedElement, setAnimatedElement] = useState<string | null>(null);
  // Users from Firestore
  type UserDoc = {
    id: string;
    username?: string;
    name?: string;
    avatar?: string;
    role?: string;
    phoneNo?: string;
    createdAt?: any;
    status?: string;
  };
  const [users, setUsers] = useState<UserDoc[]>([]);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(true);
  const handleAddUser = async (userData: any) => {
    if (!isFirebaseReady || !db || !app) return;
    const uname = String(userData.username || '').toLowerCase().replace(/\s+/g, '');
    const name = String(userData.name || '').trim();
    const role = String(userData.role || '').trim();
    const phoneNo = String(userData.phoneNo || '');
    const password = String(userData.password || '');
    if (!uname || !name || !role || password.length < 6) return;

    // Enforce username uniqueness within users collection
    const existingByUsername = await getDocs(query(collection(db, 'users'), where('username', '==', uname), limit(1)));
    if (!existingByUsername.empty) {
      alert('Username already exists. Choose a different one.');
      return;
    }

    // Build email from username and env domain fallback
    const envDomain = (import.meta.env.VITE_LOGIN_EMAIL_DOMAIN as string | undefined) || '';
    const email = uname.includes('@') ? uname : (envDomain ? `${uname}@${envDomain}` : `${uname}@example.com`);
    // Use a secondary app to create user without affecting current session
    const secondaryName = 'secondary';
    let secondaryAuth: Auth | undefined;
    let createdUid: string | null = null;
    try {
      const { getApps, initializeApp } = await import('firebase/app');
      const apps = (getApps && getApps()) || [];
      const secondaryApp = apps.find((a: any) => a.name === secondaryName) || initializeApp(app.options as any, secondaryName);
      try {
        secondaryAuth = getAuth(secondaryApp);
      } catch {
        secondaryAuth = initializeAuth(secondaryApp, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
      }
      const { createUserWithEmailAndPassword, updateProfile } = await import('firebase/auth');
      const cred = await createUserWithEmailAndPassword(secondaryAuth!, email, password);
      createdUid = cred.user.uid;
      await updateProfile(cred.user, { displayName: name });
    } catch (e: any) {
      const code = e?.code || '';
      if (code === 'auth/email-already-in-use') {
        alert('Email already in use. Pick another username/email.');
      } else {
        alert(`Failed to create auth user: ${e?.message || e}`);
      }
      return;
    }
    const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1A263B&color=fff`;
    // Create Firestore user doc
    const payload = {
      username: uname,
      name,
      avatar,
      role,
      phoneNo,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      email,
    } as any;
    // Default to createdUid if available; fallback to generated doc if missing
    const userDocRef = createdUid ? doc(db, 'users', createdUid) : doc(collection(db, 'users'));
    await setDoc(userDocRef, payload, { merge: true });

    // Animate the new card
    setTimeout(() => {
      setAnimatedElement(createdUid || userDocRef.id);
      setTimeout(() => setAnimatedElement(null), 2000);
    }, 300);
  };
  const handleDeleteUser = async (id: string) => {
    if (!isFirebaseReady || !db) return;
    setAnimatedElement(`delete-${id}`);
    try {
      await deleteDoc(doc(db, 'users', id));
    } finally {
      setTimeout(() => setAnimatedElement(null), 500);
    }
  };
  // Filter and sort users
  const filteredUsers = users.filter(user => {
  const matchesSearch = (user.name || '').toLowerCase().includes(searchQuery.toLowerCase()) || (user.username || '').toLowerCase().includes(searchQuery.toLowerCase()) || (user.role || '').toLowerCase().includes(searchQuery.toLowerCase());
    if (activeFilter === 'all') return matchesSearch;
    return matchesSearch && user.status === activeFilter;
  });
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    const aValue = String((a as any)[sortBy] ?? '');
    const bValue = String((b as any)[sortBy] ?? '');
    if (sortDirection === 'asc') return aValue.localeCompare(bValue);
    return bValue.localeCompare(aValue);
  });
  const toggleSort = (field: keyof UserDoc) => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDirection('asc');
    }
  };
  // Animation for page load
  const [pageLoaded, setPageLoaded] = useState(false);
  useEffect(() => {
    setPageLoaded(true);
  }, []);

  // Subscribe to users collection
  useEffect(() => {
    if (!isFirebaseReady || !db) {
      setLoadingUsers(false);
      setUsers([]);
      return;
    }
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      console.log('[Users] Snapshot received:', snap.size, 'documents');
      console.log('[Users] Snapshot docs:', snap.docs.map(d => ({ id: d.id, data: d.data() })));
      const next = snap.docs.map((d) => {
        const data = d.data() as any;
        const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : null;
        return {
          id: d.id,
          username: data.username ? `/${data.username}` : '',
          name: data.name || data.username || '—',
          avatar: data.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name || data.username || 'User')}&background=1A263B&color=fff`,
          role: data.role || '—',
          phoneNo: data.phoneNo || '',
          status: data.status || 'active',
          joiningDate: createdAt ? createdAt.toLocaleDateString('en-GB') : '—',
          lastActive: '—',
        } as any;
      });
      console.log('[Users] Mapped users:', next);
      setUsers(next);
      setLoadingUsers(false);
    }, (error) => {
      console.error('[Users] Error loading users:', error);
      setUsers([]);
      setLoadingUsers(false);
    });
    return () => unsub();
  }, []);
  if (roleLoading) return <div className="p-6">Loading…</div>;
  const allowed = role === 'superadmin' || role === 'admin';
  if (!allowed) return <div className="p-6">You don’t have access to Users.</div>;
  return <div className="flex h-screen w-full bg-neutral-light font-inter">
      <Sidebar />
      <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
        <div className={`mb-8 transition-all duration-700 transform ${pageLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <h1 className="font-poppins text-3xl font-bold text-primary mb-1 flex items-center gap-2">
            <UserIcon className="text-accent-green" size={32} />
            <span className="bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
              User Management
            </span>
          </h1>
          <p className="text-neutral-gray text-lg font-inter">
            Manage team members and permissions
          </p>
        </div>
        <div className={`flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 transition-all duration-700 delay-100 transform ${pageLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="flex-1 max-w-md">
            <SearchBar value={searchQuery} onChange={(e: any) => setSearchQuery(e.target.value)} onClear={() => setSearchQuery('')} />
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button onClick={() => setFilterOpen(!filterOpen)} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-neutral-gray/20 text-neutral-gray hover:text-primary hover:border-primary/30 transition-all duration-200 bg-white shadow-sm hover:shadow-md">
                <FilterIcon size={16} />
                <span className="font-medium">Filter</span>
                <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse"></span>
              </button>
              {filterOpen && <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-elevated border border-neutral-gray/10 z-10 overflow-hidden animate-in fade-in-10 slide-in-from-top-5">
                  <div className="p-2">
                    <button onClick={() => {
                  setActiveFilter('all');
                  setFilterOpen(false);
                }} className={`w-full text-left px-3 py-2 rounded-md text-sm transition-all duration-200 ${activeFilter === 'all' ? 'bg-primary text-white font-medium' : 'hover:bg-neutral-light'}`}>
                      All Users
                    </button>
                    <button onClick={() => {
                  setActiveFilter('active');
                  setFilterOpen(false);
                }} className={`w-full text-left px-3 py-2 rounded-md text-sm transition-all duration-200 ${activeFilter === 'active' ? 'bg-state-success text-white font-medium' : 'hover:bg-neutral-light'}`}>
                      Active
                    </button>
                    <button onClick={() => {
                  setActiveFilter('away');
                  setFilterOpen(false);
                }} className={`w-full text-left px-3 py-2 rounded-md text-sm transition-all duration-200 ${activeFilter === 'away' ? 'bg-state-warning text-white font-medium' : 'hover:bg-neutral-light'}`}>
                      Away
                    </button>
                    <button onClick={() => {
                  setActiveFilter('inactive');
                  setFilterOpen(false);
                }} className={`w-full text-left px-3 py-2 rounded-md text-sm transition-all duration-200 ${activeFilter === 'inactive' ? 'bg-neutral-gray text-white font-medium' : 'hover:bg-neutral-light'}`}>
                      Inactive
                    </button>
                  </div>
                </div>}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => toggleSort('name')} className={`px-3 py-2 rounded-lg border text-sm font-medium transition-all duration-200 flex items-center gap-1
                  ${sortBy === 'name' ? 'border-primary/40 text-primary bg-primary/5 shadow-md' : 'border-neutral-gray/20 text-neutral-gray hover:text-primary hover:border-primary/30 bg-white'}`}>
                Name
                {sortBy === 'name' && (sortDirection === 'asc' ? <ArrowUpIcon size={14} className="text-accent-green animate-pulse" /> : <ArrowDownIcon size={14} className="text-accent-green animate-pulse" />)}
              </button>
              <button onClick={() => toggleSort('role')} className={`px-3 py-2 rounded-lg border text-sm font-medium transition-all duration-200 flex items-center gap-1
                  ${sortBy === 'role' ? 'border-primary/40 text-primary bg-primary/5 shadow-md' : 'border-neutral-gray/20 text-neutral-gray hover:text-primary hover:border-primary/30 bg-white'}`}>
                Role
                {sortBy === 'role' && (sortDirection === 'asc' ? <ArrowUpIcon size={14} className="text-accent-green animate-pulse" /> : <ArrowDownIcon size={14} className="text-accent-green animate-pulse" />)}
              </button>
            </div>
            <button onClick={() => setIsModalOpen(true)} className="bg-accent-green text-white px-4 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-all duration-300 hover:bg-accent-green/90 hover:shadow-md active:translate-y-0.5 group">
              <PlusIcon size={18} className="group-hover:rotate-90 transition-transform duration-300" />
              <span>Add User</span>
            </button>
          </div>
        </div>
        {/* User Cards */}
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-all duration-700 delay-200 transform ${pageLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          {sortedUsers.map((user, index) => <UserCard key={user.id} user={user as any} onDelete={handleDeleteUser as any} isAnimated={animatedElement === user.id || animatedElement === `delete-${user.id}`} animationDelay={index * 100} isNew={animatedElement === user.id} />)}
          {!loadingUsers && sortedUsers.length === 0 && <div className="col-span-full flex flex-col items-center justify-center p-12 bg-white rounded-xl shadow-card text-center">
              <div className="w-20 h-20 rounded-full bg-neutral-light flex items-center justify-center mb-4">
                <UserIcon size={40} className="text-neutral-gray" />
              </div>
              <h3 className="text-xl font-poppins font-semibold text-primary mb-2">
                No Users Found
              </h3>
              <p className="text-neutral-gray mb-6">
                No users match your current search or filter criteria.
              </p>
              <button onClick={() => {
            setSearchQuery('');
            setActiveFilter('all');
          }} className="px-4 py-2 bg-primary text-white rounded-lg font-medium transition-all hover:bg-primary-light">
                Clear Filters
              </button>
            </div>}
        </div>
        {/* Add User Modal */}
        <AddUserModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={handleAddUser} />
      </main>
    </div>;
};