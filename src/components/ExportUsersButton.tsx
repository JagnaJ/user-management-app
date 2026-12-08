import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { User } from '../types';
import { RootState } from '../redux/store';
import { downloadUsersCsv } from '../utils/exportUsers';

type ExportUsersButtonProps = { disabled?: boolean } & (
  | { selectedUsers?: User[]; filteredUsers?: never }
  | { selectedUsers?: never; filteredUsers: User[] }
);

const ExportUsersButton: React.FC<ExportUsersButtonProps> = ({ selectedUsers, filteredUsers, disabled = false }) => {
  const allUsers = useSelector((state: RootState) => state.users.users);
  const users = filteredUsers ?? selectedUsers ?? allUsers;
  const [error, setError] = useState('');
  const handleExport = () => {
    setError('');
    try {
      if (filteredUsers) downloadUsersCsv(users, 'filtered-users.csv');
      else if (selectedUsers) downloadUsersCsv(users, 'selected-users.csv');
      else downloadUsersCsv(users);
    } catch {
      setError('Could not start the download. Please try again.');
    }
  };
  return (
    <div>
      <button type="button" disabled={disabled || users.length === 0} onClick={handleExport}>
        {filteredUsers ? `Export filtered (${users.length})` : selectedUsers ? `Export selected (${users.length})` : 'Export all users (CSV)'}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
};

export default ExportUsersButton;
