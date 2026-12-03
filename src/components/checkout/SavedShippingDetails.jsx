import React, { useState, useEffect } from 'react';
import { useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { useAuth } from '../../contexts/AuthContext';
import { CheckCircle, Edit2, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SavedShippingDetails({ onSelect, formData, updateFormData }) {
  const { user } = useAuth();
  const updateProfile = useMutation(api.users.updateProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [localForm, setLocalForm] = useState({
    phone: '',
    address: '',
    city: '',
    region: '',
    postalCode: '',
  });

  // Load the saved profile when the signed-in user changes.
  useEffect(() => {
    if (!user) return;
    const saved = {
      phone: user.phone || '',
      address: user.address || '',
      city: user.city || '',
      region: user.region || '',
      postalCode: user.postalCode || '',
    };
    setLocalForm(saved);
    if (!formData?.phone && saved.phone) {
      updateFormData(saved);
    }
  }, [user?._id]);

  const handleSaveShipping = async () => {
    if (!user) {
      toast.error('Please login to save your address');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({ ...localForm, name: formData?.name || undefined });
      updateFormData(localForm);
      setIsEditing(false);
      toast.success('Address saved!');
    } catch (error) {
      toast.error('Could not save address');
    } finally {
      setSaving(false);
    }
  };

  const handleUseSaved = () => {
    updateFormData(localForm);
    if (onSelect) onSelect(localForm);
    toast.success('Address filled automatically');
  };

  if (!user) return null;

  const hasSavedAddress = Boolean(user.address || user.city || user.phone);

  return (
    <div className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-200">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-blue-700" />
          <h3 className="font-semibold text-blue-800">My Saved Address</h3>
        </div>
        {!isEditing && hasSavedAddress && (
          <button
            type="button"
            onClick={handleUseSaved}
            className="text-sm text-blue-700 hover:text-blue-700 font-medium"
          >
            Use This Address
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Phone *</label>
              <input
                type="tel"
                value={localForm.phone}
                onChange={(event) => setLocalForm({ ...localForm, phone: event.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="0712345678"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Street/Address *</label>
              <input
                type="text"
                value={localForm.address}
                onChange={(event) => setLocalForm({ ...localForm, address: event.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="Street, house number"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">City *</label>
              <input
                type="text"
                value={localForm.city}
                onChange={(event) => setLocalForm({ ...localForm, city: event.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="Nairobi"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">County *</label>
              <input
                type="text"
                value={localForm.region}
                onChange={(event) => setLocalForm({ ...localForm, region: event.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="Nairobi County"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={handleSaveShipping}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:bg-gray-400"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Address'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setLocalForm({
                  phone: user.phone || '',
                  address: user.address || '',
                  city: user.city || '',
                  region: user.region || '',
                  postalCode: user.postalCode || '',
                });
              }}
              className="flex items-center gap-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-300"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
          </div>
        </div>
      ) : hasSavedAddress ? (
        <div className="space-y-2">
          <div className="text-sm text-gray-700">
            {user.name && <p className="font-medium">{user.name}</p>}
            <p>{user.phone}</p>
            <p>{user.address}</p>
            <p>{[user.city, user.region].filter(Boolean).join(', ')}</p>
          </div>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-1 text-sm text-blue-700 hover:text-blue-700"
          >
            <Edit2 className="h-3 w-3" />
            Edit Address
          </button>
        </div>
      ) : (
        <div>
          <p className="text-sm text-gray-600 mb-2">You have not saved an address yet</p>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="text-sm text-blue-700 hover:text-blue-700 font-medium"
          >
            + Add Your Address
          </button>
        </div>
      )}
    </div>
  );
}
