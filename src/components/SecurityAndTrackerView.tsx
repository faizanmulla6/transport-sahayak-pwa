import React, { useMemo, useState } from 'react';
import { ComplaintRecord } from '../types';

interface TrackerViewProps {
  complaints: ComplaintRecord[];
  officerUnlocked: boolean;
  onUnlock: (pin: string) => boolean;
  onUpdateComplaintStatus: (id: string, status: ComplaintRecord['status'], note?: string) => Promise<void>;
}

export const TrackerView: React.FC<TrackerViewProps> = ({
  complaints,
  officerUnlocked,
  onUnlock,
  onUpdateComplaintStatus
}) => {
  const [groupMode, setGroupMode] = useState<'all' | 'vehicle' | 'outlet'>('all');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [pin, setPin] = useState('');

  const grouped = useMemo(() => {
    const map = new Map<string, ComplaintRecord[]>();
    complaints.forEach((c) => {
      const key =
        groupMode === 'vehicle'
          ? c.tlNumber || 'Unknown TL'
          : groupMode === 'outlet'
            ? c.roName || 'Unknown RO'
            : 'All';
      map.set(key, [...(map.get(key) || []), c]);
    });
    return Array.from(map.entries());
  }, [complaints, groupMode]);

  const displayedComplaints = useMemo(() => {
    if (groupMode === 'all') return complaints;
    if (!selectedGroup) return [];
    return complaints.filter((c) =>
      groupMode === 'vehicle' ? c.tlNumber === selectedGroup : c.roName === selectedGroup
    );
  }, [complaints, groupMode, selectedGroup]);

  return (
    <div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div>
          <h2 className="section-title">Complaints Register</h2>
          <p className="section-sub" style={{ marginBottom: 0 }}>
            View Date-wise, Vehicle-wise, or Outlet-wise TL &amp; RO complaints.
          </p>
        </div>

        {!officerUnlocked && (
          <div
            style={{
              marginTop: 14,
              padding: 10,
              borderRadius: 9,
              background: 'var(--surface-alt)',
              border: '1px solid var(--line)',
              display: 'flex',
              gap: 10,
              flexWrap: 'wrap',
              alignItems: 'center'
            }}
          >
            <span style={{ fontWeight: 600, fontSize: 13 }}>Officer PIN:</span>
            <input
              type="password"
              className="mono"
              placeholder="PIN to update status"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              style={{ maxWidth: 180 }}
            />
            <button
              type="button"
              className="btn-ghost btn-sm"
              onClick={() => {
                if (onUnlock(pin)) setPin('');
              }}
            >
              Unlock Officer Actions
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        <button
          type="button"
          className="btn-ghost btn-sm"
          style={groupMode === 'all' ? { background: 'var(--brand-blue)', color: '#fff' } : {}}
          onClick={() => {
            setGroupMode('all');
            setSelectedGroup(null);
          }}
        >
          Date-wise (All)
        </button>
        <button
          type="button"
          className="btn-ghost btn-sm"
          style={groupMode === 'vehicle' ? { background: 'var(--brand-blue)', color: '#fff' } : {}}
          onClick={() => {
            setGroupMode('vehicle');
            setSelectedGroup(null);
          }}
        >
          Vehicle-wise
        </button>
        <button
          type="button"
          className="btn-ghost btn-sm"
          style={groupMode === 'outlet' ? { background: 'var(--brand-blue)', color: '#fff' } : {}}
          onClick={() => {
            setGroupMode('outlet');
            setSelectedGroup(null);
          }}
        >
          Outlet-wise
        </button>
      </div>

      {groupMode !== 'all' && !selectedGroup && (
        <div className="card-grid" style={{ marginBottom: 14 }}>
          {grouped.map(([key, items]) => (
            <button
              key={key}
              type="button"
              className="dash-card"
              onClick={() => setSelectedGroup(key)}
            >
              <h3>{key}</h3>
              <p>{items.length} complaint(s) logged</p>
              <span className="dash-card-cta">View History →</span>
            </button>
          ))}
          {grouped.length === 0 && (
            <div className="card" style={{ color: 'var(--ink-faint)' }}>
              No complaints recorded yet.
            </div>
          )}
        </div>
      )}

      {(groupMode === 'all' || selectedGroup) && (
        <div style={{ display: 'grid', gap: 10 }}>
          {selectedGroup && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button type="button" className="btn-ghost btn-sm" onClick={() => setSelectedGroup(null)}>
                ← Back to {groupMode === 'vehicle' ? 'Vehicles' : 'Outlets'}
              </button>
              <strong>History: {selectedGroup}</strong>
            </div>
          )}
          {displayedComplaints.length === 0 && (
            <div className="card" style={{ textAlign: 'center', color: 'var(--ink-faint)' }}>
              No complaints logged yet.
            </div>
          )}
          {displayedComplaints.map((c) => (
            <div key={c.id} className="card" style={{ padding: '14px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <span className="slip-id">
                    {c.reqId} · {new Date(c.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                  <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--brand-blue-deep)' }}>
                    {c.tlNumber} — {c.transporterName}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 2 }}>
                    RO: <strong>{c.roCode ? `${c.roCode}-${c.roName}` : c.roName}</strong>
                    {c.salesOfficer ? ` · SO: ${c.salesOfficer}` : ''}
                  </div>
                  <div style={{ fontSize: 13.5, color: 'var(--danger)', fontWeight: 600, marginTop: 6 }}>
                    {c.category}
                  </div>
                  {c.description && <p style={{ fontSize: 13, margin: '4px 0 0', color: 'var(--ink)' }}>{c.description}</p>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                  <span className={`status-badge ${c.status}`}>{c.status}</span>
                  {officerUnlocked && (
                    <select
                      value={c.status}
                      onChange={(e) => onUpdateComplaintStatus(c.id, e.target.value as ComplaintRecord['status'])}
                      style={{ width: 150, padding: '6px 8px', fontSize: 12.5 }}
                    >
                      <option value="open">Open</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
