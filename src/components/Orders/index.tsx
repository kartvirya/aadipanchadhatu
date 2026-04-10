import React, { useEffect, useState } from "react";
import SingleOrder from "./SingleOrder";

const Orders = () => {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/v1/user/orders")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          const ordersData = data.data.data ?? data.data.orders ?? (Array.isArray(data.data) ? data.data : []);
          setOrders(Array.isArray(ordersData) ? ordersData : []);
        }
      })
      .catch(() => {});
  }, []);

  const formatOrder = (o: any) => ({
    orderId: o.orderNumber || o.id,
    createdAt: o.createdAt ? new Date(o.createdAt).toLocaleDateString() : "",
    status: o.status,
    title: o.items?.length ? `${o.items.length} item(s)` : "Order",
    total: o.totalAmount != null ? `Rs ${Number(o.totalAmount).toFixed(2)}` : "Rs 0",
    ...o,
  });

  return (
    <>
      <div className="w-full overflow-x-auto">
        <div className="min-w-[770px]">
          {/* <!-- order item --> */}
          {orders.length > 0 && (
            <div className="items-center justify-between py-4.5 px-7.5 hidden md:flex ">
              <div className="min-w-[111px]">
                <p className="text-custom-sm text-dark">Order</p>
              </div>
              <div className="min-w-[175px]">
                <p className="text-custom-sm text-dark">Date</p>
              </div>

              <div className="min-w-[128px]">
                <p className="text-custom-sm text-dark">Status</p>
              </div>

              <div className="min-w-[213px]">
                <p className="text-custom-sm text-dark">Title</p>
              </div>

              <div className="min-w-[113px]">
                <p className="text-custom-sm text-dark">Total</p>
              </div>

              <div className="min-w-[113px]">
                <p className="text-custom-sm text-dark">Action</p>
              </div>
            </div>
          )}
          {orders.length > 0 ? (
            orders.map((order, key) => (
              <SingleOrder key={key} orderItem={formatOrder(order)} smallView={false} />
            ))
          ) : (
            <p className="py-9.5 px-4 sm:px-7.5 xl:px-10">
              You don&apos;t have any orders!
            </p>
          )}
        </div>

        {orders.length > 0 &&
          orders.map((order, key) => (
            <SingleOrder key={key} orderItem={formatOrder(order)} smallView={true} />
          ))}
      </div>
    </>
  );
};

export default Orders;
