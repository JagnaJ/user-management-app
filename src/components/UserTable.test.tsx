import React from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { fireEvent, render, screen, within } from '@testing-library/react';
import UserTable from './UserTable';
import reducer from '../redux/userSlice';
function setup(count = 26, onBulkDeleted = jest.fn()) {
 const users = Array.from({ length: count }, (_, i) => ({ id: i + 1, name: `User ${i + 1}`, username: `u${i + 1}`, email: `u${i + 1}@example.com`, phone: `${i + 1}` }));
 const store = configureStore({ reducer: { users: reducer }, preloadedState: { users: { users, filters: { name: '', username: '', email: '', phone: '' } } } });
 render(<Provider store={store}><UserTable onUpdated={() => {}} onDeleted={() => {}} onBulkDeleted={onBulkDeleted} /></Provider>);
 return store;
}
test('paginates filtered results and resets page on filters, size and clear', () => {
 setup();
 expect(screen.getByText('Showing 1–10 of 26')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button', { name: 'Next' }));
 expect(screen.getByText('Showing 11–20 of 26')).toBeInTheDocument();
 fireEvent.change(screen.getByLabelText('Filter by name'), { target: { value: 'User 26' } });
 expect(screen.getByText('Showing 1–1 of 1 (filtered from 26)')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
 fireEvent.change(screen.getByLabelText('Rows per page'), { target: { value: '25' } });
 expect(screen.getByText('Showing 1–25 of 26')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button', { name: 'Next' }));
 expect(screen.getByText('Showing 26–26 of 26')).toBeInTheDocument();
 fireEvent.change(screen.getByLabelText('Rows per page'), { target: { value: '50' } });
 expect(screen.getByText('Showing 1–26 of 26')).toBeInTheDocument();
});
test('sorts the full result set both ways without mutating stored order', () => {
 const store = setup(); const before = store.getState().users.users;
 fireEvent.click(screen.getByRole('button', { name: 'Next' }));
 fireEvent.click(screen.getByRole('button', { name: 'Sort by name' }));
 expect(screen.getByText('Showing 1–10 of 26')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button', { name: 'Sort by name' }));
 const rows = within(screen.getByRole('table', { name: 'Users' })).getAllByRole('row');
 expect(within(rows[1]).getByText('User 26')).toBeInTheDocument();
 expect(screen.getByRole('button', { name: 'Sort by name' }).closest('th')).toHaveAttribute('aria-sort','descending');
 expect(store.getState().users.users).toBe(before);
});
test('clamps page after deleting its last row and handles empty results', () => {
 setup(11); jest.spyOn(window, 'confirm').mockReturnValue(true);
 fireEvent.click(screen.getByRole('button', { name: 'Next' }));
 fireEvent.click(screen.getByRole('button', { name: 'Delete User 11' }));
 expect(screen.getByText('Showing 1–10 of 10')).toBeInTheDocument();
 fireEvent.change(screen.getByLabelText('Filter by name'), { target: { value: 'missing' } });
 expect(screen.getByText('Showing 0–0 of 0 (filtered from 10)')).toBeInTheDocument();
 expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
 expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
 jest.restoreAllMocks();
});

test('cancel keeps all records; confirmation deletes hidden users and clears filters', () => {
 const onBulkDeleted = jest.fn();
 const store = setup(26, onBulkDeleted);
 const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
 fireEvent.change(screen.getByLabelText('Filter by name'), { target: { value: 'missing' } });
 fireEvent.click(screen.getByRole('button', { name: 'Delete all users' }));
 expect(confirm).toHaveBeenCalledWith('Delete all 26 users? This includes users hidden by filters and on other pages. This cannot be undone.');
 expect(store.getState().users.users).toHaveLength(26);
 expect(screen.getByLabelText('Filter by name')).toHaveValue('missing');
 expect(onBulkDeleted).not.toHaveBeenCalled();
 confirm.mockReturnValue(true);
 fireEvent.click(screen.getByRole('button', { name: 'Delete all users' }));
 expect(store.getState().users.users).toEqual([]);
 expect(screen.getByLabelText('Filter by name')).toHaveValue('');
 expect(screen.getByText('No users yet.')).toBeInTheDocument();
 expect(screen.getByText('Showing 0–0 of 0')).toBeInTheDocument();
 expect(screen.getByRole('button', { name: 'Delete all users' })).toBeDisabled();
 expect(screen.getByRole('table', { name: 'Users' })).toHaveFocus();
 expect(onBulkDeleted).toHaveBeenCalledWith(26);
 jest.restoreAllMocks();
});

test('bulk deletion is disabled while editing and resets the last page', () => {
 setup(11);
 jest.spyOn(window, 'confirm').mockReturnValue(true);
 fireEvent.click(screen.getByRole('button', { name: 'Next' }));
 fireEvent.click(screen.getByRole('button', { name: 'Edit User 11' }));
 expect(screen.getByRole('button', { name: 'Delete all users' })).toBeDisabled();
 fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
 fireEvent.click(screen.getByRole('button', { name: 'Delete all users' }));
 expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
 expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
 expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
 jest.restoreAllMocks();
});

test('selects only the current page and preserves selection through navigation and sorting', () => {
 setup(15);
 const header = screen.getByRole('checkbox', { name: 'Select all users on this page' });
 fireEvent.click(screen.getByRole('checkbox', { name: 'Select User 1 (u1@example.com)' }));
 expect(header).toBePartiallyChecked();
 fireEvent.click(header);
 expect(header).toBeChecked();
 expect(screen.getByText('Selected: 10')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button', { name: 'Next' }));
 expect(header).not.toBeChecked();
 fireEvent.click(header);
 expect(screen.getByText('Selected: 15')).toBeInTheDocument();
 fireEvent.click(header);
 expect(screen.getByText('Selected: 10')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button', { name: 'Sort by name' }));
 expect(header).toBeChecked();
 fireEvent.change(screen.getByLabelText('Rows per page'), { target: { value: '25' } });
 expect(header).toBePartiallyChecked();
 fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }));
 expect(screen.getByText('Selected: 0')).toBeInTheDocument();
 expect(header).not.toBePartiallyChecked();
 expect(screen.getByRole('button', { name: 'Delete selected' })).toBeDisabled();
});

test('cancel preserves selection; confirmation removes only selected users across pages', () => {
 const notify = jest.fn();
 const store = setup(11, notify);
 const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
 fireEvent.click(screen.getByRole('checkbox', { name: 'Select User 1 (u1@example.com)' }));
 fireEvent.click(screen.getByRole('button', { name: 'Next' }));
 fireEvent.click(screen.getByRole('checkbox', { name: 'Select User 11 (u11@example.com)' }));
 fireEvent.click(screen.getByRole('button', { name: 'Delete selected' }));
 expect(confirm).toHaveBeenCalledWith('Delete 2 selected users? This includes selected users on other pages. This cannot be undone.');
 expect(store.getState().users.users).toHaveLength(11);
 expect(screen.getByText('Selected: 2')).toBeInTheDocument();
 expect(notify).not.toHaveBeenCalled();
 confirm.mockReturnValue(true);
 fireEvent.click(screen.getByRole('button', { name: 'Delete selected' }));
 expect(store.getState().users.users.map(user => user.id)).toEqual([2,3,4,5,6,7,8,9,10]);
 expect(screen.getByText('Selected: 0')).toBeInTheDocument();
 expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
 expect(screen.getByRole('table', { name: 'Users' })).toHaveFocus();
 expect(notify).toHaveBeenCalledWith(2);
 jest.restoreAllMocks();
});

test('clears selection on filter changes and editing; preserves filters when deleting selected', () => {
 const store = setup(15);
 jest.spyOn(window, 'confirm').mockReturnValue(true);
 const header = screen.getByRole('checkbox', { name: 'Select all users on this page' });
 fireEvent.click(header);
 fireEvent.change(screen.getByLabelText('Filter by name'), { target: { value: 'User 15' } });
 expect(screen.getByText('Selected: 0')).toBeInTheDocument();
 fireEvent.click(header);
 fireEvent.click(screen.getByRole('button', { name: 'Edit User 15' }));
 expect(screen.getByText('Selected: 0')).toBeInTheDocument();
 expect(header).toBeDisabled();
 expect(screen.getByRole('button', { name: 'Delete selected' })).toBeDisabled();
 fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
 fireEvent.click(header);
 fireEvent.click(screen.getByRole('button', { name: 'Delete selected' }));
 expect(store.getState().users.users).toHaveLength(14);
 expect(screen.getByLabelText('Filter by name')).toHaveValue('User 15');
 expect(header).toBeDisabled();
 expect(screen.getByText('No users match your filters.')).toBeInTheDocument();
 jest.restoreAllMocks();
});
