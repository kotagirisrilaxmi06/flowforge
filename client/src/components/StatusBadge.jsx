import React from 'react';

const MAP = {
  Pending: 'badge-pending',
  Approved: 'badge-approved',
  Rejected: 'badge-rejected',
  'Changes Requested': 'badge-changes',
};

export default function StatusBadge({ status }) {
  return <span className={`badge ${MAP[status] || 'badge-pending'}`}>{status}</span>;
}
