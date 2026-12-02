import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { User } from '../types';
import { RootState } from '../redux/store';
import { downloadUsersCsv } from '../utils/exportUsers';

const ExportUsersButton: React.FC<{ selectedUsers?: User[]; disabled?: boolean }> = ({ selectedUsers, disabled = false }) => {
  const allUsers = useSelector((state: RootState) => state.users.users);
  const users = selectedUsers ?? allUsers;
  const [error, setError] = useState('');
  const handleExport = () => {
    setError('');
    try {
      if (selectedUsers) downloadUsersCsv(users, 'selected-users.csv');
      else downloadUsersCsv(users);
    } catch {
      setError('Could not start the download. Please try again.');
    }
  };
  return (
    <div>
      <button type="button" disabled={disabled || users.length === 0} onClick={handleExport}>
        {selectedUsers ? `Export selected (${users.length})` : 'Export all users (CSV)'}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
};

export default ExportUsersButton;
