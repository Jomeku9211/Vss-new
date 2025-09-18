import React, { useState } from 'react';
import { Header } from './shared/Header';
import { TabNavigation } from './TabNavigation';
import { ClientSelection } from './ClientSelection';
import { ProductCategorySelection } from './ProductCategorySelection';
import { ProductDetails } from './ProductDetails';
import { Cart } from './Cart';
import { OrderTab } from './OrderTab';
type AppStep = 'order' | 'client' | 'category' | 'details' | 'cart';
export interface Client {
  id: string;
  name: string;
  contact: string;
}
export interface LengthEntry {
  id: string;
  length: string;
  pieces: number;
  unit: 'mm' | 'ftIn';
}
export interface CartItem {
  id: string;
  client: Client;
  category: string;
  company: string;
  grade: string;
  color: string;
  coating: string;
  temper: string;
  guardFilm: string;
  thickness: string;
  width: {
    value: string;
    unit: 'mm' | 'ftIn';
  };
  lengthEntries: LengthEntry[];
  ratePerKg: number;
  isRateWithGST: boolean;
  totalWeight: number;
  totalAmount: number;
  date: string;
  status: 'pending' | 'completed' | 'cancelled';
}
export function MainApp() {
  const [activeTab, setActiveTab] = useState<'order' | 'create'>('create');
  const [currentStep, setCurrentStep] = useState<AppStep>('client');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orders, setOrders] = useState<CartItem[]>([]);
  const handleClientSelect = (client: Client) => {
    setSelectedClient(client);
    setCurrentStep('category');
  };
  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setCurrentStep('details');
  };
  const handleAddToCart = (item: CartItem) => {
    setCartItems([...cartItems, item]);
    setCurrentStep('category'); // Go back to category selection for another item
  };
  const handleCartToggle = () => {
    setIsCartOpen(!isCartOpen);
  };
  const handlePlaceOrder = () => {
    // Add cart items to orders with pending status
    const newOrders = cartItems.map(item => ({
      ...item,
      date: new Date().toISOString(),
      status: 'pending' as const
    }));
    setOrders([...orders, ...newOrders]);
    setCartItems([]);
    setIsCartOpen(false);
    setActiveTab('order');
  };
  return <div className="flex flex-col min-h-screen bg-[#F5F7FA]">
      <Header cartItemCount={cartItems.length} onCartClick={handleCartToggle} clientName={selectedClient?.name} />
      <main className="flex-1 p-4 pb-20">
        {activeTab === 'order' ? <OrderTab orders={orders} onStatusChange={(id, status) => {
        setOrders(orders.map(order => order.id === id ? {
          ...order,
          status
        } : order));
      }} /> : <>
            {currentStep === 'client' && <ClientSelection onClientSelect={handleClientSelect} />}
            {currentStep === 'category' && selectedClient && <ProductCategorySelection onCategorySelect={handleCategorySelect} />}
            {currentStep === 'details' && selectedClient && selectedCategory && <ProductDetails client={selectedClient} category={selectedCategory} onAddToCart={handleAddToCart} onBack={() => setCurrentStep('category')} />}
          </>}
      </main>
      {/* Fixed bottom tab navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-10 bg-white border-t border-[#E5E7EB] shadow-md">
        <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
      {isCartOpen && <Cart items={cartItems} onClose={handleCartToggle} onRemoveItem={id => setCartItems(cartItems.filter(item => item.id !== id))} onPlaceOrder={handlePlaceOrder} />}
    </div>;
}