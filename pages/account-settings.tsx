import { useState } from 'react';
import { useRouter } from 'next/router';
import { NextPage } from 'next';
import Head from 'next/head';
import posthog from 'posthog-js';
import { useCurrentUserContext } from '../context/UserContext';
import { ThemeChoiceButtons } from '../components/ThemeChoiceButtons';

const AccountSettingsPage: NextPage = () => {
  const router = useRouter();
  const { currentUser } = useCurrentUserContext();
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmValue, setConfirmValue] = useState('');
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleOpenDeleteModal = () => {
    setShowDeleteConfirmation(true);
    setConfirmValue('');
    setError('');
  };

  const handleCloseDeleteModal = () => {
    setShowDeleteConfirmation(false);
    setConfirmValue('');
    setError('');
  };

  const handleDeleteAccount = async () => {
    if (confirmValue.toLowerCase() !== 'delete') {
      setError('Please type "delete" to confirm');

      return;
    }

    setIsDeleting(true);
    setError('');

    try {
      const response = await fetch('/api/user/delete', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete account');
      }

      // Track account deletion event (before logout)
      posthog.capture('account_deleted', {
        source: 'client',
      });

      setSuccess('Account deleted successfully. Logging out...');

      setTimeout(() => {
        posthog.reset(); // Reset PostHog before logout
        router.push('/api/auth/logout');
      }, 2000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'An unknown error occurred',
      );
      posthog.captureException(err as Error);
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Account Settings - Encounter Manager</title>
      </Head>
      <div className="container px-4 py-8 mx-auto">
        <h1 className="text-3xl font-bold mb-8">Account Settings</h1>

        <div className="card bg-base-200 shadow-xl mb-8">
          <div className="card-body">
            <h2 className="card-title">Personal Information</h2>
            {currentUser && (
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <span className="text-sm opacity-70">Email</span>
                  <p className="font-medium">{currentUser.email}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card bg-base-200 shadow-xl mb-8">
          <div className="card-body">
            <h2 className="card-title">Appearance</h2>
            <div className="mb-4">
              <h3 className="text-lg font-medium mb-2">Theme</h3>
              <ThemeChoiceButtons />
              <p className="text-sm text-base-content/70 mt-2">
                System follows your device&apos;s light or dark setting.
              </p>
            </div>
          </div>
        </div>

        <div className="card bg-error text-error-content shadow-xl">
          <div className="card-body">
            <h2 className="card-title">Danger Zone</h2>
            <p className="mb-4">
              Deleting your account will permanently remove all your data from
              our systems. This action cannot be undone.
            </p>
            <div className="card-actions justify-end">
              <button
                className="btn btn-outline btn-sm"
                onClick={handleOpenDeleteModal}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>

        {showDeleteConfirmation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="modal-box">
              <h3 className="font-bold text-lg">Delete Account</h3>
              <p className="py-4">
                Are you sure you want to delete your account? This action cannot
                be undone and all your data will be permanently removed.
              </p>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">
                    Type &quot;delete&quot; to confirm:
                  </span>
                </label>
                <input
                  type="text"
                  value={confirmValue}
                  onChange={(e) => setConfirmValue(e.target.value)}
                  className="input input-bordered w-full"
                  placeholder="delete"
                />
                {error && <p className="text-error mt-2">{error}</p>}
                {success && <p className="text-success mt-2">{success}</p>}
              </div>
              <div className="modal-action">
                <button
                  className="btn btn-outline"
                  onClick={handleCloseDeleteModal}
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-error"
                  onClick={handleDeleteAccount}
                  disabled={
                    isDeleting || confirmValue.toLowerCase() !== 'delete'
                  }
                >
                  {isDeleting ? 'Deleting...' : 'Delete Account'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AccountSettingsPage;
