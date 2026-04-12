"use client";

import React, { useEffect, useState } from "react";
import AddressModal from "./AddressModal";

interface Address {
  id: string;
  type: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state?: string | null;
  postalCode: string;
  country: string;
  isDefault: boolean;
  latitude?: number | null;
  longitude?: number | null;
}

export default function AddressesTab() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const fetchAddresses = () => {
    fetch("/api/v1/user/addresses")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) setAddresses(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleAdd = () => {
    setEditingAddress(null);
    setModalOpen(true);
  };

  const handleEdit = (addr: Address) => {
    setEditingAddress(addr);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this address?")) return;
    const res = await fetch(`/api/v1/user/addresses/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok && data.success) fetchAddresses();
    else alert(data.message || "Failed to delete");
  };

  const handleSetDefault = async (id: string, type: string) => {
    const addr = addresses.find((a) => a.id === id);
    if (!addr) return;
    const res = await fetch(`/api/v1/user/addresses/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...addr, isDefault: true }),
    });
    const data = await res.json();
    if (res.ok && data.success) fetchAddresses();
    else alert(data.message || "Failed to update");
  };

  const handleModalClose = (saved: boolean) => {
    setModalOpen(false);
    setEditingAddress(null);
    if (saved) fetchAddresses();
  };

  if (loading) return <p className="text-dark-2">Loading addresses...</p>;

  const shipping = addresses.filter((a) => a.type === "shipping");
  const billing = addresses.filter((a) => a.type === "billing");

  const renderAddressCard = (addr: Address) => (
    <div
      key={addr.id}
      className="p-4 rounded-lg border border-gray-3 bg-gray-1"
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="font-medium text-dark">{addr.fullName}</p>
          <p className="text-custom-sm text-dark-2">{addr.phone}</p>
          <p className="text-custom-sm text-dark-2 mt-1">
            {addr.addressLine1}
            {addr.addressLine2 && `, ${addr.addressLine2}`}
          </p>
          <p className="text-custom-sm text-dark-2">
            {addr.city}, {addr.state || ""} {addr.postalCode}
          </p>
          <p className="text-custom-sm text-dark-2">{addr.country}</p>
          {addr.isDefault && (
            <span className="inline-block mt-2 text-xs bg-blue/20 text-blue px-2 py-0.5 rounded">
              Default
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handleEdit(addr)}
            className="text-custom-sm text-blue hover:underline"
          >
            Edit
          </button>
          {!addr.isDefault && (
            <button
              onClick={() => handleSetDefault(addr.id, addr.type)}
              className="text-custom-sm text-blue hover:underline"
            >
              Set default
            </button>
          )}
          <button
            onClick={() => handleDelete(addr.id)}
            className="text-custom-sm text-red hover:underline"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="font-medium text-lg text-dark">Your Addresses</h3>
        <button
          onClick={handleAdd}
          className="inline-flex font-medium text-white bg-blue py-2 px-5 rounded-md hover:bg-blue-dark text-sm"
        >
          Add Address
        </button>
      </div>

      <div>
        <h4 className="font-medium text-dark mb-3">Shipping Addresses</h4>
        {shipping.length === 0 ? (
          <p className="text-dark-2 text-sm">No shipping addresses.</p>
        ) : (
          <div className="flex flex-col gap-3">{shipping.map(renderAddressCard)}</div>
        )}
      </div>

      <div>
        <h4 className="font-medium text-dark mb-3">Billing Addresses</h4>
        {billing.length === 0 ? (
          <p className="text-dark-2 text-sm">No billing addresses.</p>
        ) : (
          <div className="flex flex-col gap-3">{billing.map(renderAddressCard)}</div>
        )}
      </div>

      <AddressModal
        isOpen={modalOpen}
        closeModal={() => handleModalClose(false)}
        onSaved={() => handleModalClose(true)}
        editAddress={editingAddress}
      />
    </div>
  );
}
