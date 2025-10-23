'use client';

import { useState, useEffect } from 'react';
import {
  CustomNewsSource,
  SUGGESTED_SOURCES,
  validateRSSUrl,
  addCustomSource,
  removeCustomSource,
  toggleSourceActive,
  loadCustomSources,
  getCategoryDisplayName,
} from '@/lib/customNewsSources';

export default function CustomSourceManager() {
  const [sources, setSources] = useState<CustomNewsSource[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showSuggested, setShowSuggested] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    category: '',
    language: 'es',
    description: '',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setSources(loadCustomSources());
  }, []);

  const handleAddSource = () => {
    setFormError('');

    // Validate
    if (!formData.name || !formData.url || !formData.category) {
      setFormError('Name, URL, and category are required');
      return;
    }

    const urlValidation = validateRSSUrl(formData.url);
    if (!urlValidation.valid) {
      setFormError(urlValidation.error || 'Invalid URL');
      return;
    }

    // Add source
    const newSources = addCustomSource(
      {
        ...formData,
        addedBy: 'current-user', // Replace with actual user ID
        isActive: true,
      },
      sources
    );

    setSources(newSources);
    setShowAddForm(false);
    setFormData({
      name: '',
      url: '',
      category: '',
      language: 'es',
      description: '',
    });
  };

  const handleAddSuggested = (suggested: typeof SUGGESTED_SOURCES[0]) => {
    const newSources = addCustomSource(
      {
        ...suggested,
        addedBy: 'current-user',
      },
      sources
    );
    setSources(newSources);
  };

  const handleRemove = (sourceId: string) => {
    if (confirm('Are you sure you want to remove this source?')) {
      const newSources = removeCustomSource(sourceId, sources);
      setSources(newSources);
    }
  };

  const handleToggleActive = (sourceId: string) => {
    const newSources = toggleSourceActive(sourceId, sources);
    setSources(newSources);
  };

  const activeSources = sources.filter(s => s.isActive);
  const inactiveSources = sources.filter(s => !s.isActive);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Manage News Sources</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowSuggested(!showSuggested)}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            ➕ Browse Sources
          </button>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            ➕ Add Custom
          </button>
        </div>
      </div>

      {/* Suggested Sources */}
      {showSuggested && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Suggested Sources</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SUGGESTED_SOURCES.map((suggested, index) => {
              const alreadyAdded = sources.some(s => s.url === suggested.url);

              return (
                <div
                  key={index}
                  className="p-3 bg-white border rounded flex items-center justify-between"
                >
                  <div className="flex-grow">
                    <div className="font-semibold">{suggested.name}</div>
                    <div className="text-sm text-gray-600">{suggested.description}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {getCategoryDisplayName(suggested.category)}
                    </div>
                  </div>
                  <button
                    onClick={() => handleAddSuggested(suggested)}
                    disabled={alreadyAdded}
                    className={`ml-3 px-3 py-1 rounded text-sm ${
                      alreadyAdded
                        ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                  >
                    {alreadyAdded ? '✓ Added' : 'Add'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Custom Source Form */}
      {showAddForm && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Add Custom RSS Feed</h3>

          {formError && (
            <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
              {formError}
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Source Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., TechCrunch ES"
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">RSS Feed URL *</label>
              <input
                type="url"
                value={formData.url}
                onChange={e => setFormData({ ...formData, url: e.target.value })}
                placeholder="https://example.com/rss"
                className="w-full p-2 border rounded"
              />
              <p className="text-xs text-gray-500 mt-1">
                Must be a valid RSS/Atom feed URL (usually ends with /rss, /feed, or .xml)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Category *</label>
              <input
                type="text"
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                placeholder="e.g., coding, pets, animals"
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Language</label>
              <select
                value={formData.language}
                onChange={e => setFormData({ ...formData, language: e.target.value })}
                className="w-full p-2 border rounded"
              >
                <option value="es">Spanish (Español)</option>
                <option value="en">English</option>
                <option value="pt">Portuguese</option>
                <option value="fr">French</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Description (optional)</label>
              <textarea
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of this source..."
                className="w-full p-2 border rounded"
                rows={2}
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleAddSource}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Add Source
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setFormError('');
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Sources */}
      <div>
        <h3 className="text-lg font-semibold mb-3">
          Active Sources ({activeSources.length})
        </h3>
        {activeSources.length === 0 ? (
          <p className="text-gray-500 italic">No active sources. Add some above!</p>
        ) : (
          <div className="space-y-2">
            {activeSources.map(source => (
              <div
                key={source.id}
                className="p-4 border border-gray-200 rounded-lg bg-white hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-grow">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-lg">{source.name}</h4>
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                        {getCategoryDisplayName(source.category)}
                      </span>
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
                        ✓ Active
                      </span>
                    </div>
                    {source.description && (
                      <p className="text-sm text-gray-600 mt-1">{source.description}</p>
                    )}
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:underline mt-1 block"
                    >
                      {source.url}
                    </a>
                    <p className="text-xs text-gray-400 mt-1">
                      Added {source.createdAt.toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleToggleActive(source.id)}
                      className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 text-sm"
                      title="Deactivate"
                    >
                      Pause
                    </button>
                    <button
                      onClick={() => handleRemove(source.id)}
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                      title="Remove"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Inactive Sources */}
      {inactiveSources.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">
            Inactive Sources ({inactiveSources.length})
          </h3>
          <div className="space-y-2">
            {inactiveSources.map(source => (
              <div
                key={source.id}
                className="p-4 border border-gray-200 rounded-lg bg-gray-50 opacity-60"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-grow">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">{source.name}</h4>
                      <span className="text-xs px-2 py-1 bg-gray-300 text-gray-700 rounded-full">
                        {getCategoryDisplayName(source.category)}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleToggleActive(source.id)}
                      className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm"
                    >
                      Activate
                    </button>
                    <button
                      onClick={() => handleRemove(source.id)}
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
