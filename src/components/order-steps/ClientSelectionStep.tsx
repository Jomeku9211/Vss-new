import React from 'react';
import { User, Building2, MapPin, Phone, Mail, Calendar } from 'lucide-react';

interface ClientDetails {
  clientName: string;
  firmName: string;
  email: string;
  address: string;
  phone: string;
  city: string;
  deliveryDate: string;
}

interface Client {
  id: string;
  clientName: string;
  firmName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}

interface ClientSelectionStepProps {
  clientDetails: ClientDetails;
  onClientDetailsChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onClientSelect: (client: Client) => void;
  selectedClient: Client | null;
  clients: Client[];
  onNext: () => void;
}

export function ClientSelectionStep({
  clientDetails,
  onClientDetailsChange,
  onClientSelect,
  selectedClient,
  clients,
  onNext
}: ClientSelectionStepProps) {
  const isFormValid = selectedClient || (
    clientDetails.clientName && 
    clientDetails.firmName && 
    clientDetails.phone && 
    clientDetails.city && 
    clientDetails.deliveryDate
  );

  return (
    <div className="w-full px-4 md:px-6 lg:px-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Order</h1>
        <p className="text-gray-600">Step 1: Select or add client information</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Client Search/Selection - Full width on large screens */}
        <div className="xl:col-span-2 bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <User className="w-5 h-5" />
            Select Existing Client
          </h2>
          
          {clients.length > 0 ? (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
              {clients.map((client) => (
                <div
                  key={client.id}
                  onClick={() => onClientSelect(client)}
                  className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
                    selectedClient?.id === client.id
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 text-lg">{client.clientName}</div>
                      <div className="text-sm text-gray-600 mt-1">{client.firmName}</div>
                      <div className="text-sm text-gray-500 mt-1">{client.city}</div>
                      {client.email && (
                        <div className="text-sm text-gray-500 mt-1">{client.email}</div>
                      )}
                      {client.phone && (
                        <div className="text-sm text-gray-500 mt-1">{client.phone}</div>
                      )}
                    </div>
                    {selectedClient?.id === client.id && (
                      <div className="ml-4 flex-shrink-0">
                        <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <User className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <p className="text-lg">No clients found</p>
              <p className="text-sm mt-2">Add a new client using the form on the right</p>
            </div>
          )}
        </div>

        {/* Client Details Form - Takes remaining space */}
        <div className="xl:col-span-1 bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Client Information
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Client Name *
              </label>
              <input
                type="text"
                name="clientName"
                value={clientDetails.clientName}
                onChange={onClientDetailsChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter client name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Firm Name *
              </label>
              <input
                type="text"
                name="firmName"
                value={clientDetails.firmName}
                onChange={onClientDetailsChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter firm name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={clientDetails.email}
                onChange={onClientDetailsChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone *
              </label>
              <input
                type="tel"
                name="phone"
                value={clientDetails.phone}
                onChange={onClientDetailsChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter phone number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <input
                type="text"
                name="address"
                value={clientDetails.address}
                onChange={onClientDetailsChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter address"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                City *
              </label>
              <input
                type="text"
                name="city"
                value={clientDetails.city}
                onChange={onClientDetailsChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter city"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Date *
              </label>
              <input
                type="date"
                name="deliveryDate"
                value={clientDetails.deliveryDate}
                onChange={onClientDetailsChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Next Button */}
      <div className="mt-8 flex justify-end">
        <button
          onClick={onNext}
          disabled={!isFormValid}
          className={`px-6 py-3 rounded-lg font-medium transition-colors ${
            isFormValid
              ? 'bg-blue-500 text-white hover:bg-blue-600'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Next: Select Products
        </button>
      </div>
    </div>
  );
}
