'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';
import { formatDate, getStatusColor } from '@/lib/utils';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  roleLevel: number;
}

interface Document {
  id: string;
  title: string;
  status: string;
  documentType: string;
  createdAt: string;
  owner?: { firstName: string; lastName: string };
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/');
      return;
    }

    setUser(JSON.parse(userData));
    loadDashboardData(token);
  }, [router]);

  const loadDashboardData = async (token: string) => {
    try {
      // Fetch documents
      const docsRes = await fetch('/api/documents', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const docsData = await docsRes.json();
      if (docsData.success) {
        setDocuments(docsData.data.documents);
      }

      // Fetch notifications
      const notifRes = await fetch('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const notifData = await notifRes.json();
      if (notifData.success) {
        setNotifications(notifData.data.notifications);
      }
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    router.push('/');
  };

  const handleCreateDocument = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const token = localStorage.getItem('accessToken');

    try {
      const response = await fetch('/api/documents', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.get('title'),
          content: formData.get('content'),
          documentType: 'WRITTEN',
          requiredRoleLevel: 2,
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Document created successfully');
        setShowCreateModal(false);
        loadDashboardData(token!);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to create document');
    }
  };

  const handleSubmitDocument = async (docId: string) => {
    const token = localStorage.getItem('accessToken');
    try {
      const response = await fetch(`/api/documents/${docId}/submit`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Document submitted for authentication');
        loadDashboardData(token!);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to submit document');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />

      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">DocuFlow</h1>
            <p className="text-sm text-gray-600">
              Welcome, {user?.firstName} {user?.lastName}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{user?.role}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Stats Cards */}
          <div className="card p-6">
            <p className="text-sm text-gray-600">Total Documents</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{documents.length}</p>
          </div>
          <div className="card p-6">
            <p className="text-sm text-gray-600">Pending Review</p>
            <p className="text-3xl font-bold text-amber-600 mt-2">
              {documents.filter((d) => d.status === 'PENDING_REVIEW').length}
            </p>
          </div>
          <div className="card p-6">
            <p className="text-sm text-gray-600">Authenticated</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {documents.filter((d) => d.status === 'AUTHENTICATED').length}
            </p>
          </div>
        </div>

        {/* Documents Section */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">My Documents</h2>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary"
            >
              + Create Document
            </button>
          </div>

          <div className="space-y-3">
            {documents.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No documents yet. Create your first document!</p>
            ) : (
              documents.map((doc) => (
                <div key={doc.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{doc.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Created {formatDate(doc.createdAt)}
                        {doc.owner && ` • ${doc.owner.firstName} ${doc.owner.lastName}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`status-badge ${getStatusColor(doc.status)}`}>
                        {doc.status.replace(/_/g, ' ')}
                      </span>
                      {doc.status === 'DRAFT' && (
                        <button
                          onClick={() => handleSubmitDocument(doc.id)}
                          className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                        >
                          Submit
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Create Document Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Create New Document</h2>
            <form onSubmit={handleCreateDocument} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter document title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                <textarea
                  name="content"
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter document content"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
