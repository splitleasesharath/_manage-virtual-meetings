/**
 * SearchFilters Component
 * Provides search inputs for filtering virtual meetings
 * by guest name/email, host name/email, and proposal ID
 */

import React, { useState, useCallback, useEffect } from 'react';
import type { SearchFiltersProps, MeetingSearchFilters } from '../../types';

// Debounce hook for search inputs
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  filters,
  onFilterChange,
}) => {
  // Local state for immediate input updates
  const [localFilters, setLocalFilters] = useState<MeetingSearchFilters>(filters);

  // Debounced values for API calls
  const debouncedFilters = useDebounce(localFilters, 300);

  // Update parent when debounced values change
  useEffect(() => {
    onFilterChange(debouncedFilters);
  }, [debouncedFilters, onFilterChange]);

  // Sync local state with external filter changes
  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  // Handle input changes
  const handleGuestSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setLocalFilters((prev) => ({
        ...prev,
        guestSearch: e.target.value,
      }));
    },
    []
  );

  const handleHostSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setLocalFilters((prev) => ({
        ...prev,
        hostSearch: e.target.value,
      }));
    },
    []
  );

  const handleProposalIdChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setLocalFilters((prev) => ({
        ...prev,
        proposalIdSearch: e.target.value,
      }));
    },
    []
  );

  return (
    <div className="search-section">
      <div className="search-grid">
        {/* Search by Guest */}
        <div className="search-field">
          <label htmlFor="guest-search" className="search-label">
            Search by guest
          </label>
          <input
            id="guest-search"
            type="text"
            className="search-input"
            placeholder="Type here full name or email"
            value={localFilters.guestSearch}
            onChange={handleGuestSearchChange}
            aria-label="Search by guest name or email"
          />
        </div>

        {/* Search by Host */}
        <div className="search-field">
          <label htmlFor="host-search" className="search-label">
            Search by host
          </label>
          <input
            id="host-search"
            type="text"
            className="search-input"
            placeholder="Type here full name or email"
            value={localFilters.hostSearch}
            onChange={handleHostSearchChange}
            aria-label="Search by host name or email"
          />
        </div>

        {/* Search by Proposal ID */}
        <div className="search-field">
          <label htmlFor="proposal-search" className="search-label">
            Search by proposal id
          </label>
          <input
            id="proposal-search"
            type="text"
            className="search-input"
            placeholder="Type here proposal unique id"
            value={localFilters.proposalIdSearch}
            onChange={handleProposalIdChange}
            aria-label="Search by proposal unique ID"
          />
        </div>
      </div>
    </div>
  );
};

export default SearchFilters;
