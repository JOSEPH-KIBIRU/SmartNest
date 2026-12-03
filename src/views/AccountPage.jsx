'use client';

import React, { useEffect, useState } from 'react';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { KeyRound, Save, User } from 'lucide-react';

function passwordErrorMessage(userError) {
  if (!userError) return 'Could not change password.';
  switch (userError.error) {
    case 'NOT_LOGGED_IN':
      return 'Please login first.';
    case 'INVALID_CREDENTIALS':
      return 'The current password is incorrect.';
    case 'PASSWORD_TOO_SHORT':
      return `New password must be at least ${userError.minimumLength ?? 8}.`;
    case 'PASSWORD_TOO_LONG':
      return `Password is too long (maximum ${userError.maximumLength ?? 128}).`;
    case 'PASSWORD_HAS_SURROUNDING_WHITESPACE':
      return 'Password must not start or end with spaces.';
    case 'PASSWORD_TOO_COMMON':
      return 'This password is too common. Choose another.';
    case 'RATE_LIMITED':
      return `Too many attempts. Try again in ${Math.ceil((userError.retryAfterMs ?? 30000) / 1000)}.`;
    default:
      console.error('Password change failed:', userError);
      return 'Something went wrong. Please try again.';
  }
}

export default function AccountPage() {
  const { user } = useAuth();
  const updateProfile = useMutation(api.users.updateProfile);
  const changePassword = useMutation(api.auth.changePassword);

  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    region: '',
    postalCode: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState(null);

  useEffect(() => {
    if (!user) return;
    setProfile({
      name: user.name || '',
      phone: user.phone || '',
      address: user.address || '',
      city: user.city || '',
      region: user.region || '',
      postalCode: user.postalCode || '',
    });
  }, [user?._id]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile(profile);
      toast.success('Your details have been saved');
    } catch (error) {
      toast.error(error.message || 'Could not save your details');
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setPasswordError(null);

    if (newPassword !== confirmPassword) {
      setPasswordError('The new passwords do not match.');
      return;
    }

    setChangingPassword(true);
    try {
      const result = await changePassword({
        currentPassword,
        newPassword,
        signOutOtherSessions: true,
      });
      if (result.success) {
        toast.success('Password changed');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        return;
      }
      setPasswordError(passwordErrorMessage(result.userError));
    } catch (error) {
      setPasswordError(error.message || 'Could not change password');
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Account</h1>
        <p className="text-gray-600 mt-1">
          Update your shipping details or password.
        </p>
      </div>

      <form onSubmit={saveProfile} className="bg-white p-6 rounded-xl border border-gray-200 space-y-4">
        <h2 className="text-lg font-semibold flex items-center">
          <User className="h-5 w-5 mr-2 text-emerald-700" />
          Profile Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(event) => setProfile({ ...profile, name: event.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input
              type="tel"
              value={profile.phone}
              onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
            <input
              type="text"
              value={profile.postalCode}
              onChange={(event) => setProfile({ ...profile, postalCode: event.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input
              type="text"
              value={profile.address}
              onChange={(event) => setProfile({ ...profile, address: event.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
            <input
              type="text"
              value={profile.city}
              onChange={(event) => setProfile({ ...profile, city: event.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">County</label>
            <input
              type="text"
              value={profile.region}
              onChange={(event) => setProfile({ ...profile, region: event.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="inline-flex items-center px-5 py-2.5 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800 disabled:bg-gray-400"
        >
          <Save className="h-4 w-4 mr-2" />
          {savingProfile ? 'Saving...' : 'Save Details'}
        </button>
      </form>

      <form onSubmit={savePassword} className="bg-white p-6 rounded-xl border border-gray-200 space-y-4">
        <h2 className="text-lg font-semibold flex items-center">
          <KeyRound className="h-5 w-5 mr-2 text-emerald-700" />
          Change Password
        </h2>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
          <input
            type="password"
            autoComplete="new-password"
            required
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            placeholder="Angalau herufi 8"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Repeat New Password</label>
          <input
            type="password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {passwordError && <p className="text-sm text-red-600">{passwordError}</p>}

        <button
          type="submit"
          disabled={changingPassword}
          className="inline-flex items-center px-5 py-2.5 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 disabled:bg-gray-400"
        >
          <KeyRound className="h-4 w-4 mr-2" />
          {changingPassword ? 'Changing...' : 'Change Password'}
        </button>
      </form>
    </div>
  );
}
