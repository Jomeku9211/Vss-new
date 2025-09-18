import React, { useState, useEffect } from 'react';
import { Search, User, Building, Phone, MapPin } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';

interface Client {
  id: string;
  clientName: string;
  firmName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}

interface ClientSearchProps {
  onClientSelect: (client: Client) => void;
  selectedClient?: Client | null;
}

export function ClientSearch({ onClientSelect, selectedClient }: ClientSearchProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [clients, setClients] = useState<Client[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Search for clients
  const searchClients = async (term: string) => {
    if (term.length < 2) {
      setClients([]);
      return;
    }

    setIsSearching(true);
    try {
      // Get all clients and filter client-side for better search
      const clientsRef = collection(db, 'clients');
      const snapshot = await getDocs(clientsRef);
      
      const allClients = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Client));

      console.log('All clients:', allClients);
      console.log('Search term:', term);

      // Filter clients case-insensitively
      const filteredClients = allClients.filter(client => 
        (client.clientName && client.clientName.toLowerCase().includes(term.toLowerCase())) ||
        (client.firmName && client.firmName.toLowerCase().includes(term.toLowerCase())) ||
        (client.email && client.email.toLowerCase().includes(term.toLowerCase()))
      );

      console.log('Filtered clients:', filteredClients);
      setClients(filteredClients.slice(0, 10)); // Limit to 10 results
    } catch (error) {
      console.error('Error searching clients:', error);
      console.log('This might be due to Firestore rules not being deployed yet.');
      console.log('Please ensure the Firestore rules allow reading the clients collection.');
      setClients([]);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchClients(searchTerm);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const handleClientSelect = (client: Client) => {
    onClientSelect(client);
    setSearchTerm(client.clientName);
    setShowDropdown(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setShowDropdown(true);
  };

  const handleInputFocus = () => {
    if (clients.length > 0) {
      setShowDropdown(true);
    }
  };

  const handleInputBlur = () => {
    // Delay hiding dropdown to allow clicking on items
    setTimeout(() => setShowDropdown(false), 200);
  };

  return (
    <div className="relative">
      <label htmlFor="clientSearch" className="block text-sm font-medium text-[#1A263B] mb-1">
        Search Client*
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-gray-400" />
        </div>
        <input
          type="text"
          id="clientSearch"
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20"
          placeholder="Search by client name or firm name..."
        />
        {isSearching && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#1A263B]"></div>
          </div>
        )}
      </div>

      {showDropdown && clients.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {clients.map((client) => (
            <div
              key={client.id}
              onClick={() => handleClientSelect(client)}
              className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#1A263B]/10 flex items-center justify-center flex-shrink-0">
                  <User className="h-4 w-4 text-[#1A263B]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-[#1A263B] truncate">
                      {client.clientName}
                    </p>
                    {client.firmName && (
                      <>
                        <span className="text-gray-300">•</span>
                        <div className="flex items-center gap-1">
                          <Building className="h-3 w-3 text-gray-400" />
                          <p className="text-xs text-gray-600 truncate">
                            {client.firmName}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="mt-1 space-y-1">
                    {client.phone && (
                      <div className="flex items-center gap-1">
                        <Phone className="h-3 w-3 text-gray-400" />
                        <p className="text-xs text-gray-600">{client.phone}</p>
                      </div>
                    )}
                    {client.city && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-gray-400" />
                        <p className="text-xs text-gray-600">{client.city}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showDropdown && searchTerm.length >= 2 && clients.length === 0 && !isSearching && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
          <p className="text-sm text-gray-500 text-center">No clients found</p>
        </div>
      )}
    </div>
  );
}
