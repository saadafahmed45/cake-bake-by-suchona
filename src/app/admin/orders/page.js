'use client';

import { useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';

const STATUSES = ['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders?scope=admin&status=${filterStatus}`);
      const data = await res.json();
      setOrders(data.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const updateOrder = async (id, updates) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    loadOrders();
  };

  return (
    <AdminShell
      title="Orders Management"
      subtitle="Track customer cake orders, update baking/delivery status, and verify payments."
    >
      {/* Status Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilterStatus(st)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
              filterStatus === st
                ? 'bg-[#F45D7E] text-white shadow-sm'
                : 'border border-rose-100 bg-white text-[#4A3F40] hover:border-[#F45D7E]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="rounded-3xl bg-white p-10 text-center text-sm text-[#6E6263]">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl border border-rose-100 bg-white p-10 text-center text-sm text-[#6E6263]">
            No orders found in this status.
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order._id}
              className="rounded-3xl border border-rose-100 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rose-50 pb-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#F45D7E]">
                    {order.orderNumber}
                  </span>
                  <h3 className="text-base font-bold text-[#1F191A]">
                    {order.customerName}{' '}
                    <span className="text-xs font-normal text-[#6E6263]">
                      ({order.customerEmail} • {order.customerPhone})
                    </span>
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6E6263]">
                    Address: {order.shippingAddress}, {order.city}
                  </p>
                  {order.deliveryNote && (
                    <p className="mt-1 text-xs font-medium text-amber-700">
                      Note: {order.deliveryNote}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={order.status}
                    onChange={(e) => updateOrder(order._id, { status: e.target.value })}
                    className="rounded-full border border-rose-200 bg-[#FDF9F6] px-3.5 py-1.5 text-xs font-bold uppercase text-[#1F191A] outline-none focus:border-[#F45D7E]"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>

                  <select
                    value={order.paymentStatus}
                    onChange={(e) => updateOrder(order._id, { paymentStatus: e.target.value })}
                    className="rounded-full border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-bold uppercase text-[#4A3F40] outline-none"
                  >
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                  </select>

                  <span className="text-lg font-extrabold text-[#1F191A]">
                    ${Number(order.total).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-3">
                {order.items?.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 rounded-2xl bg-[#FDF9F6] px-3 py-2 text-xs"
                  >
                    <img
                      src={item.image || '/images/cake-chocolate.jpg'}
                      alt={item.name}
                      className="h-9 w-9 rounded-lg object-cover"
                    />
                    <div>
                      <p className="font-bold text-[#1F191A]">
                        {item.name} × {item.quantity}
                      </p>
                      {item.cakeMessage && (
                        <p className="text-[11px] text-[#F45D7E]">Msg: {item.cakeMessage}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
}
