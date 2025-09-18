import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { StockHeader } from './components/StockHeader';
import { StockTable } from './components/StockTable';
import { OrdersPage } from './components/OrdersPage';
import { CreateOrderPage } from './components/CreateOrderPage';
export function App() {
  const [totalWeight, setTotalWeight] = useState(1214);
  const [activePage, setActivePage] = useState('stocks'); // 'stocks', 'orders', 'createOrder'
  const renderPage = () => {
    switch (activePage) {
      case 'stocks':
        return <>
            <StockHeader totalWeight={totalWeight} />
            <StockTable />
          </>;
      case 'orders':
        return <OrdersPage />;
      case 'createOrder':
        return <CreateOrderPage />;
      default:
        return null;
    }
  };
  return <div className="flex h-screen w-full bg-gray-50">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="flex-1 overflow-auto">
        <div className="p-6">{renderPage()}</div>
      </main>
    </div>;
}