import React, { useEffect, useRef, useState } from 'react';
import UserForm from './UserForm';
import ExportUsersButton from './ExportUsersButton';
import '../styles/UserTable.css';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { User } from '../types';
import { deleteUser, deleteAllUsers, deleteSelectedUsers, setFilter, resetFilters } from '../redux/userSlice';
import { Filters } from '../redux/userSlice';

const polishLetters: Record<string, string> = {
  ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z',
};

const normalizeName = (value: string) =>
  value.normalize('NFC').toLowerCase().replace(/[ąćęłńóśźż]/g, letter => polishLetters[letter]);

const compactPhone = (value: string) => value.replace(/[\s()+.-]/g, '');

const UserTable: React.FC<{ onUpdated: () => void; onDeleted: () => void; onBulkDeleted: (count: number) => void }> = ({ onUpdated, onDeleted, onBulkDeleted }) => {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const pageCheckbox = useRef<HTMLInputElement>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState<{ key: keyof Filters; direction: 'asc' | 'desc' } | null>(null);
  const table = useRef<HTMLTableElement>(null);
  const dispatch = useDispatch<AppDispatch>();
  const { users, filters } = useSelector((state: RootState) => state.users);

  const handleDelete = (user: User) => {
    if (!window.confirm(`Delete ${user.name} (${user.email})? This cannot be undone.`)) return;
    dispatch(deleteUser(user.id));
    onDeleted();
    table.current?.focus();
  };

  const handleDeleteAll = () => {
    if (!users.length || editingId !== null) return;
    const count = users.length;
    if (!window.confirm(`Delete all ${count} ${count === 1 ? 'user' : 'users'}? This includes users hidden by filters and on other pages. This cannot be undone.`)) return;
    dispatch(deleteAllUsers());
    setPage(1);
    onBulkDeleted(count);
    table.current?.focus();
  };

  const isFilterKey = (key: string): key is keyof Filters => {
    return ['name', 'username', 'email', 'phone'].includes(key as keyof Filters);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (isFilterKey(name)) {
      dispatch(setFilter({ key: name, value }));
    }
  };

  const handleFilterKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
    const { name, value } = event.currentTarget;
    if (value && isFilterKey(name)) {
      event.preventDefault();
      dispatch(setFilter({ key: name, value: '' }));
    }
  };

  const nameParts = normalizeName(filters.name).split(/\s+/).filter(Boolean);
  const matchesName = (name: string) => {
    if (!nameParts.length) return true;
    const normalizedName = normalizeName(name);
    return nameParts.every(part => normalizedName.includes(part));
  };
  const phoneQuery = compactPhone(filters.phone);
  const searchByDigits = /^\d+$/.test(phoneQuery);
  const filteredUsers = users.filter(user =>
    matchesName(user.name) &&
    (filters.username === '' || user.username.toLowerCase().includes(filters.username.toLowerCase())) &&
    (filters.email === '' || user.email.toLowerCase().includes(filters.email.toLowerCase())) &&
    (searchByDigits
      ? compactPhone(user.phone).includes(phoneQuery)
      : user.phone.toLowerCase().includes(filters.phone.toLowerCase()))
  );

  const sortedUsers = sort ? [...filteredUsers].sort((a, b) => {
    const comparison = a[sort.key].localeCompare(b[sort.key], 'en', { sensitivity: 'base', numeric: true });
    return sort.direction === 'asc' ? comparison : -comparison;
  }) : filteredUsers;
  const pages = Math.max(1, Math.ceil(sortedUsers.length / pageSize));
  const currentPage = Math.min(page, pages);
  const start = (currentPage - 1) * pageSize;
  const visibleUsers = sortedUsers.slice(start, start + pageSize);
  useEffect(() => { setPage(1); }, [filters, pageSize, sort]);
  useEffect(() => { setPage(previous => Math.min(previous, pages)); }, [pages]);
  useEffect(() => { setSelectedIds([]); }, [filters]);
  useEffect(() => {
    setSelectedIds(previous => previous.filter(id => users.some(user => user.id === id)));
  }, [users]);
  const selected = new Set(selectedIds);
  const selectedOnPage = visibleUsers.filter(user => selected.has(user.id)).length;
  const selectedElsewhere = selectedIds.length - selectedOnPage;
  const selectionBreakdown = selectedElsewhere > 0
    ? ` (${selectedOnPage} on this page, ${selectedElsewhere} on other pages)`
    : '';
  const allOnPageSelected = visibleUsers.length > 0 && selectedOnPage === visibleUsers.length;
  useEffect(() => {
    if (pageCheckbox.current) {
      pageCheckbox.current.indeterminate = selectedOnPage > 0 && !allOnPageSelected;
    }
  }, [selectedOnPage, allOnPageSelected]);

  const toggleUser = (id: number) => {
    setSelectedIds(previous => previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id]);
  };
  const togglePage = () => {
    const pageIds = new Set(visibleUsers.map(user => user.id));
    setSelectedIds(previous => allOnPageSelected
      ? previous.filter(id => !pageIds.has(id))
      : Array.from(new Set([...previous, ...Array.from(pageIds)])));
  };
  const handleDeleteSelected = () => {
    const ids = users.filter(user => selected.has(user.id)).map(user => user.id);
    if (!ids.length || editingId !== null) return;
    if (!window.confirm(`Delete ${ids.length} selected ${ids.length === 1 ? 'user' : 'users'}${selectionBreakdown}? This cannot be undone.`)) return;
    dispatch(deleteSelectedUsers(ids));
    setSelectedIds([]);
    onBulkDeleted(ids.length);
    table.current?.focus();
  };

  const changeSort = (key: keyof Filters) => {
    setSort(previous => ({ key, direction: previous?.key === key && previous.direction === 'asc' ? 'desc' : 'asc' }));
  };

  const editingUser = users.find(user => user.id === editingId);
  const closeEditor = () => {
    setEditingId(null);
    table.current?.focus();
  };

  return (
    <section className="users-card" aria-label="User list">
      <div className="users-heading">
        <h2>Users</h2>
        <button type="button" className="delete-all-users" disabled={users.length === 0 || editingId !== null} onClick={handleDeleteAll}>Delete all users</button>
      </div>
      <div className="filter-inputs">
        <input
          type="text"
          name="name"
          aria-label="Filter by name"
          placeholder="Filter by name"
          value={filters.name}
          onChange={handleFilterChange}
          onKeyDown={handleFilterKeyDown}
          aria-keyshortcuts="Escape"
          title="Press Escape to clear this filter"
        />
        <input
          type="text"
          name="username"
          aria-label="Filter by username"
          placeholder="Filter by username"
          value={filters.username}
          onChange={handleFilterChange}
          onKeyDown={handleFilterKeyDown}
          aria-keyshortcuts="Escape"
          title="Press Escape to clear this filter"
        />
        <input
          type="text"
          name="email"
          aria-label="Filter by email"
          placeholder="Filter by email"
          value={filters.email}
          onChange={handleFilterChange}
          onKeyDown={handleFilterKeyDown}
          aria-keyshortcuts="Escape"
          title="Press Escape to clear this filter"
        />
        <input
          type="text"
          name="phone"
          aria-label="Filter by phone"
          placeholder="Filter by phone"
          value={filters.phone}
          onChange={handleFilterChange}
          onKeyDown={handleFilterKeyDown}
          aria-keyshortcuts="Escape"
          title="Press Escape to clear this filter"
        />
      </div>

      <div className="table-controls">
        <button type="button" disabled={!Object.values(filters).some(Boolean)} onClick={() => dispatch(resetFilters())}>Clear filters</button>
        <button type="button" disabled={!sort} onClick={() => setSort(null)}>Clear sort</button>
        <ExportUsersButton filteredUsers={sortedUsers} disabled={editingId !== null} />
        <label className="page-size-control">Rows per page<select value={pageSize} onChange={event => setPageSize(Number(event.target.value))}>
          {[10, 25, 50].map(size => <option key={size} value={size}>{size}</option>)}
        </select></label>
      </div>
      <div className="selection-controls" aria-label="Selection actions">
        <p className="selection-help">The header checkbox selects only this page. Your selection stays across pages. Changing or clearing filters clears your selection.</p>
        <span aria-live="polite" aria-atomic="true">
          <span>Selected: {selectedIds.length}</span>
          {selectionBreakdown && <span>{selectionBreakdown}</span>}
        </span>
        {pages > 1 && (
          <button
            type="button"
            disabled={editingId !== null || selectedIds.length === filteredUsers.length}
            onClick={() => setSelectedIds(filteredUsers.map(user => user.id))}
          >
            Select all {filteredUsers.length} results
          </button>
        )}
        <button type="button" disabled={!selectedIds.length || editingId !== null} onClick={() => setSelectedIds([])}>Clear selection</button>
        <ExportUsersButton selectedUsers={users.filter(user => selected.has(user.id))} disabled={editingId !== null} />
        <button type="button" className="delete-selected-users" disabled={!selectedIds.length || editingId !== null} onClick={handleDeleteSelected}>Delete selected</button>
      </div>
      {editingUser && (
        <UserForm key={editingUser.id} user={editingUser}
          onSaved={() => { onUpdated(); closeEditor(); }}
          onCancel={closeEditor}
        />
      )}
      <div className="table-scroll"><table ref={table} tabIndex={-1} aria-label="Users">
        <thead>
          <tr>
            <th scope="col" className="selection-cell">
              <input ref={pageCheckbox} type="checkbox" aria-label="Select all users on this page"
                checked={allOnPageSelected} disabled={!visibleUsers.length || editingId !== null} onChange={togglePage} />
            </th>
            {(['name', 'username', 'email', 'phone'] as const).map(key => (
              <th key={key} aria-sort={sort?.key === key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}>
                <button type="button" className="sort-button" aria-label={`Sort by ${key}`} onClick={() => changeSort(key)}>
                  {key[0].toUpperCase() + key.slice(1)} <span aria-hidden="true">{sort?.key === key ? (sort.direction === 'asc' ? '↑' : '↓') : '↕'}</span>
                </button>
              </th>
            ))}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredUsers.length === 0 && (
            <tr>
              <td colSpan={6}>
                {users.length === 0 ? "No users yet." : "No users match your filters."}
              </td>
            </tr>
          )}
          {visibleUsers.map(user => (
            <tr key={user.id} className={selected.has(user.id) ? 'selected-row' : undefined}>
              <td className="selection-cell"><input type="checkbox" aria-label={`Select ${user.name} (${user.email})`}
                checked={selected.has(user.id)} disabled={editingId !== null} onChange={() => toggleUser(user.id)} /></td>
              <td>{user.name}</td>
              <td>{user.username}</td>
              <td>{user.email}</td>
              <td>{user.phone}</td>
              <td>
                <button type="button" aria-label={`Edit ${user.name}`} disabled={editingId !== null}
                  onClick={() => { setSelectedIds([]); setEditingId(user.id); }}>
                  Edit
                </button>
                <button type="button" className="delete-user" aria-label={`Delete ${user.name}`}
                  disabled={editingId !== null} onClick={() => handleDelete(user)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <nav className="pagination" aria-label="User table pages">
        <p aria-live="polite">Showing {sortedUsers.length ? start + 1 : 0}–{Math.min(start + pageSize, sortedUsers.length)} of {sortedUsers.length}{sortedUsers.length !== users.length ? ` (filtered from ${users.length})` : ''}</p>
        <div>
          <button type="button" disabled={currentPage === 1} onClick={() => setPage(1)}>First</button>
          <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</button>
          <span>Page {currentPage} of {pages}</span>
          <button type="button" disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>Next</button>
          <button type="button" disabled={currentPage === pages} onClick={() => setPage(pages)}>Last</button>
        </div>
      </nav>
    </section>
  );
};

export default UserTable;
