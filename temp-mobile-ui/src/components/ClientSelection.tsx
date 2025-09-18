import React, { useState } from 'react';
import { PlusIcon, SearchIcon, UserIcon } from 'lucide-react';
import { Client } from './MainApp';
interface ClientSelectionProps {
  onClientSelect: (client: Client) => void;
}
// Sample client data
const sampleClients: Client[] = [{
  id: '1',
  name: 'Acme Industries',
  contact: '123-456-7890'
}, {
  id: '2',
  name: 'Steel Solutions',
  contact: '234-567-8901'
}, {
  id: '3',
  name: 'Metal Works Ltd',
  contact: '345-678-9012'
}, {
  id: '4',
  name: 'Precision Metals',
  contact: '456-789-0123'
}, {
  id: '5',
  name: 'Global Steel Corp',
  contact: '567-890-1234'
}];
export function ClientSelection({
  onClientSelect
}: ClientSelectionProps) {
  const [clients, setClients] = useState<Client[]>(sampleClients);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientContact, setNewClientContact] = useState('');
  const filteredClients = clients.filter(client => client.name.toLowerCase().includes(searchQuery.toLowerCase()) || client.contact.includes(searchQuery));
  const handleAddClient = (placeOrder: boolean) => {
    if (newClientName.trim()) {
      const newClient: Client = {
        id: Date.now().toString(),
        name: newClientName.trim(),
        contact: newClientContact.trim()
      };
      setClients([...clients, newClient]);
      setNewClientName('');
      setNewClientContact('');
      setShowAddForm(false);
      if (placeOrder) {
        onClientSelect(newClient);
      }
    }
  };
  return <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-[#1A263B] font-['Poppins']">
        Select Client
      </h2>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <SearchIcon size={18} className="text-[#7A8899]" />
        </div>
        <input type="text" placeholder="Search clients..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full py-3 pl-10 pr-3 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]" />
      </div>
      <button onClick={() => setShowAddForm(!showAddForm)} className="flex items-center justify-center w-full py-3 mt-4 font-medium text-white transition-colors rounded-lg bg-[#1A263B] hover:bg-[#25354C] focus:outline-none focus:ring-2 focus:ring-[#1A263B] focus:ring-offset-2">
        <PlusIcon size={18} className="mr-2" />
        Add New Client
      </button>
      {showAddForm && <div className="p-4 mt-4 bg-white rounded-lg shadow-md">
          <h3 className="mb-4 text-lg font-medium text-[#1A263B]">
            Add New Client
          </h3>
          <div className="space-y-4">
            <div>
              <label htmlFor="clientName" className="block text-sm font-medium text-[#1A263B]">
                Client Name
              </label>
              <input id="clientName" type="text" value={newClientName} onChange={e => setNewClientName(e.target.value)} className="w-full py-2 px-3 mt-1 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]" placeholder="Enter client name" />
            </div>
            <div>
              <label htmlFor="clientContact" className="block text-sm font-medium text-[#1A263B]">
                Contact Number
              </label>
              <input id="clientContact" type="text" value={newClientContact} onChange={e => setNewClientContact(e.target.value)} className="w-full py-2 px-3 mt-1 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]" placeholder="Enter contact number" />
            </div>
            <div className="flex space-x-2">
              <button onClick={() => handleAddClient(false)} className="flex-1 py-2 font-medium text-white transition-colors rounded-lg bg-[#1A263B] hover:bg-[#25354C]">
                Add Client
              </button>
              <button onClick={() => handleAddClient(true)} className="flex-1 py-2 font-medium text-white transition-colors rounded-lg bg-[#3BAF7A] hover:bg-[#2F9466]">
                Add & Place Order
              </button>
            </div>
          </div>
        </div>}
      <div className="mt-4 space-y-2">
        <h3 className="text-lg font-medium text-[#1A263B]">Client List</h3>
        {filteredClients.length === 0 ? <p className="py-4 text-center text-[#7A8899]">No clients found</p> : <div className="space-y-2">
            {filteredClients.map(client => <div key={client.id} onClick={() => onClientSelect(client)} className="flex items-center p-4 bg-white border border-[#E5E7EB] rounded-lg cursor-pointer hover:border-[#1A263B] transition-colors">
                <div className="flex items-center justify-center w-10 h-10 mr-3 rounded-full bg-[#1A263B] text-white">
                  <UserIcon size={20} />
                </div>
                <div>
                  <h4 className="font-medium text-[#1A263B]">{client.name}</h4>
                  <p className="text-sm text-[#7A8899]">{client.contact}</p>
                </div>
              </div>)}
          </div>}
      </div>
    </div>;
}