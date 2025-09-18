import { Sidebar } from '../components/Sidebar';
import { OrdersPage } from './OrdersPage';

export function Orders() {
  return (
    <div className="flex h-screen w-full bg-neutral-light font-inter">
      <Sidebar />
      <main className="flex-1 overflow-x-hidden overflow-y-auto">
        <OrdersPage />
      </main>
    </div>
  );
}
