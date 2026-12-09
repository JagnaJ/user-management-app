import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createAppStore } from '../redux/store';
import { addUser } from '../redux/userSlice';
import ImportUsers from './ImportUsers';
const csv = 'name,username,email,phone\nJana,jana,jana@example.com,00123';
function setup() {
  const storage = { getItem: () => null, setItem: jest.fn() };
  const store = createAppStore(() => storage);
  const onImported = jest.fn();
  render(<Provider store={store}><ImportUsers onImported={onImported} /></Provider>);
  return { store, storage, onImported };
}
function upload(text = csv, filename = 'users.csv') {
  fireEvent.change(screen.getByLabelText('CSV file'), { target: { files: [new File([text], filename, { type: 'text/csv' })] } });
}
test('previews without writes, confirms once and persists the batch', async () => {
  const { store, storage, onImported } = setup();
  upload();
  await screen.findByText('1 user ready to add. Table filters will be cleared.');
  expect(store.getState().users.users).toHaveLength(0);
  expect(storage.setItem).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Import users' }));
  expect(store.getState().users.users[0].phone).toBe('00123');
  expect(storage.setItem).toHaveBeenCalledTimes(1);
  expect(onImported).toHaveBeenCalledWith(1);
  expect(screen.getByRole('button', { name: 'Import users' })).toBeDisabled();
});
test('cancel discards preview; an invalid file changes no data', async () => {
  const { store } = setup(); upload();
  await screen.findByText('1 user ready to add. Table filters will be cleared.');
  fireEvent.click(screen.getByRole('button', { name: 'Cancel import' }));
  expect(screen.queryByText(/ready to add/)).not.toBeInTheDocument();
  upload(csv + '\nBad,bad,invalid,123');
  await screen.findByRole('alert');
  expect(screen.getByRole('button', { name: 'Import users' })).toBeDisabled();
  expect(store.getState().users.users).toHaveLength(0);
});
test('revalidates preview when users change', async () => {
  const { store } = setup(); upload();
  await screen.findByText(/ready to add/);
  act(() => { store.dispatch(addUser({ name: 'Other', username: 'jana', email: 'other@example.com', phone: '1' })); });
  await waitFor(() => expect(screen.getByRole('button', { name: 'Import users' })).toBeDisabled());
  expect(screen.getByRole('alert')).toHaveTextContent('username');
});
test('rejects oversized files before reading', () => {
  setup();
  fireEvent.change(screen.getByLabelText('CSV file'), { target: { files: [new File(['x'.repeat(1024 * 1024 + 1)], 'large.csv')] } });
  expect(screen.getByRole('alert')).toHaveTextContent('1 MB');
});
test('reports read failure and ignores a stale read after cancellation', () => {
  setup();
  const readers: FileReader[] = [];
  const read = jest.spyOn(FileReader.prototype, 'readAsText').mockImplementation(function (this: FileReader) { readers.push(this); });
  try {
    upload();
    const first = readers[0];
    act(() => { first.onerror?.(new ProgressEvent('error') as ProgressEvent<FileReader>); });
    expect(screen.getByRole('alert')).toHaveTextContent('Could not read');
    upload();
    const second = readers[1];
    fireEvent.click(screen.getByRole('button', { name: 'Cancel import' }));
    Object.defineProperty(second, 'result', { value: csv });
    act(() => { second.onload?.(new ProgressEvent('load') as ProgressEvent<FileReader>); });
    expect(screen.queryByText(/ready to add/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Import users' })).toBeDisabled();
  } finally { read.mockRestore(); }
});

test('lets users map arbitrary columns, preview and import', async () => {
  const { store } = setup();
  upload('Contact;Address;Account;Number;Company\nJana;jana@example.com;jana;00123;Acme');
  await screen.findByRole('table', { name: 'Column mapping' });
  expect(screen.getByLabelText('Delimiter')).toHaveValue(';');
  const fields = ['name', 'email', 'username', 'phone'];
  fields.forEach((field, index) => fireEvent.change(screen.getByLabelText(new RegExp(`Map column ${index + 1}:`)), { target: { value: field } }));
  expect(screen.getByRole('table', { name: 'Import preview' })).toHaveTextContent('00123');
  fireEvent.click(screen.getByRole('button', { name: 'Import users' }));
  expect(store.getState().users.users[0]).toEqual({ id: 1, name: 'Jana', email: 'jana@example.com', username: 'jana', phone: '00123' });
});
test('allows delimiter correction and blocks duplicate mappings', async () => {
  setup(); upload('name\tusername\temail\tphone\nJana\tjana\tjana@example.com\t00123');
  await screen.findByRole('table', { name: 'Column mapping' });
  expect(screen.getByLabelText('Delimiter')).toHaveValue('\t');
  fireEvent.change(screen.getByLabelText('Delimiter'), { target: { value: ',' } });
  expect(screen.getByRole('button', { name: 'Import users' })).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Delimiter'), { target: { value: '\t' } });
  expect(screen.getByRole('button', { name: 'Import users' })).toBeEnabled();
  fireEvent.change(screen.getByLabelText('Map column 2: username'), { target: { value: 'name' } });
  expect(screen.getByRole('button', { name: 'Import users' })).toBeDisabled();
});


test('offers a sample without replacing an active import preview', async () => {
  const { store, storage, onImported } = setup();
  upload();
  await screen.findByText('1 user ready to add. Table filters will be cleared.');
  const link = screen.getByRole('link', { name: 'Download sample CSV' });
  expect(link).toHaveAttribute('href', `${process.env.PUBLIC_URL}/sample-users.csv`);
  expect(link).toHaveAttribute('download', 'sample-users.csv');
  link.addEventListener('click', event => event.preventDefault());
  fireEvent.click(link);
  expect(screen.getByRole('table', { name: 'Import preview' })).toHaveTextContent('jana@example.com');
  expect(store.getState().users.users).toHaveLength(0);
  expect(storage.setItem).not.toHaveBeenCalled();
  expect(onImported).not.toHaveBeenCalled();
});

test('imports the shipped sample and rejects a repeat without adding partial records', async () => {
  const { readFileSync } = require('fs');
  const sample = readFileSync(`${process.cwd()}/public/sample-users.csv`, 'utf8');
  const { store, onImported } = setup();
  upload(sample);
  await screen.findByText('3 users ready to add. Table filters will be cleared.');
  expect(screen.getByLabelText('Delimiter')).toHaveValue(',');
  fireEvent.click(screen.getByRole('button', { name: 'Import users' }));
  expect(store.getState().users.users).toHaveLength(3);
  expect(store.getState().users.users[0]).toMatchObject({ name: 'Anna Example', username: 'sample_anna', email: 'sample.anna@example.com', phone: '+48 000 100 001' });
  upload(sample);
  await screen.findByRole('alert');
  expect(screen.getByRole('button', { name: 'Import users' })).toBeDisabled();
  expect(store.getState().users.users).toHaveLength(3);
  expect(onImported).toHaveBeenCalledTimes(1);
});


test('summarizes parsed records independently of mapping and field validation', async () => {
  setup();
  upload(csv + '\nBad,bad,invalid,123');
  const summary = await screen.findByRole('region', { name: 'Import file summary' });
  expect(summary).toHaveTextContent('File: users.csv');
  expect(summary).toHaveTextContent('Selected delimiter: Comma');
  expect(summary).toHaveTextContent('Parsed data records: 2 (header excluded).');
  expect(screen.getByRole('button', { name: 'Import users' })).toBeDisabled();
  expect(screen.queryByText(/ready to add/)).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Map column 1: name'), { target: { value: '' } });
  expect(summary).toHaveTextContent('Parsed data records: 2');
  expect(screen.queryByRole('table', { name: 'Import preview' })).not.toBeInTheDocument();
});

test('updates file details and delimiter, then clears on cancel or successful import', async () => {
  setup(); upload();
  await screen.findByRole('region', { name: 'Import file summary' });
  upload('name;username;email;phone\nAnna;anna;anna@example.com;123', 'contacts.csv');
  await screen.findByText('File: contacts.csv');
  const summary = screen.getByRole('region', { name: 'Import file summary' });
  expect(summary).toHaveTextContent('Selected delimiter: Semicolon');
  expect(summary).toHaveTextContent('Parsed data records: 1');
  expect(summary).not.toHaveTextContent('users.csv');
  fireEvent.change(screen.getByLabelText('Delimiter'), { target: { value: ',' } });
  expect(summary).toHaveTextContent('Selected delimiter: Comma');
  expect(screen.getByRole('button', { name: 'Import users' })).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Delimiter'), { target: { value: ';' } });
  fireEvent.click(screen.getByRole('button', { name: 'Cancel import' }));
  expect(screen.queryByRole('region', { name: 'Import file summary' })).not.toBeInTheDocument();
  upload();
  await screen.findByText(/ready to add/);
  fireEvent.click(screen.getByRole('button', { name: 'Import users' }));
  expect(screen.queryByRole('region', { name: 'Import file summary' })).not.toBeInTheDocument();
});

test('counts records rather than physical lines and preserves the five-user preview', async () => {
  setup();
  const records = Array.from({ length: 6 }, (_, index) => `"User\n${index}",user${index},user${index}@example.com,123`);
  upload('name,username,email,phone\n\n' + records.join('\n') + '\n\n');
  await screen.findByText('6 users ready to add. Table filters will be cleared.');
  expect(screen.getByRole('region', { name: 'Import file summary' })).toHaveTextContent('Parsed data records: 6');
  expect(within(screen.getByRole('table', { name: 'Import preview' })).getAllByRole('row')).toHaveLength(6);
});

test('shows an unavailable count for malformed CSV without keeping the previous count', async () => {
  setup(); upload();
  await screen.findByText(/ready to add/);
  upload('name,username,email,phone\n"unclosed', 'broken.csv');
  await screen.findByText('File: broken.csv');
  const summary = screen.getByRole('region', { name: 'Import file summary' });
  expect(summary).toHaveTextContent('Parsed data records: unavailable.');
  expect(summary).not.toHaveTextContent('Parsed data records: 1');
  expect(screen.getByRole('button', { name: 'Import users' })).toBeDisabled();
});
