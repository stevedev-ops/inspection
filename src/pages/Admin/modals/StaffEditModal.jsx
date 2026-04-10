import React, { useState, useEffect } from 'react';
import { apiFetch } from '/src/lib/api.js';
import Modal from '../../../components/common/Modal';

export default function StaffEditModal({ staff, isOpen, onClose, onComplete }) {
  const [formData, setFormData] = useState({ zone: '', assigned_nccg_id: '' });
  const [nccgs, setNccgs] = useState([]);
  const [saving, setSaving] = useState(false);

  const zones = ["Dagoretti North", "Dagoretti South", "Embakasi Central", "Embakasi East", "Embakasi North", "Embakasi South", "Embakasi West", "Kamkunji", "Kasarani", "Kibra", "Langata", "Makadara", "Mathare", "Roysambu", "Ruaraka", "Starehe", "Westlands"].sort();

  useEffect(() => {
    if (staff) {
      setFormData({ 
        subcounty: staff.subcounty || '', 
        assigned_nccg: staff.assigned_nccg || '' 
      });
      
      const fetchNccgs = async () => {
        try {
          const data = await apiFetch('/users/?role=nccg_inspector');
          setNccgs(data.results || data || []);
        } catch (e) {
          console.error("Failed to fetch NCCG Officers:", e);
        }
      };
      fetchNccgs();
    }
  }, [staff]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const subcountyChanged = formData.subcounty !== (staff.subcounty || '');

      // Transfer subcounty via dedicated endpoint (handles role/permission checks)
      if (subcountyChanged && formData.subcounty && ['pho', 'nccg_inspector'].includes(staff.role)) {
        await apiFetch('/users/transfer-subcounty/', {
          method: 'POST',
          body: JSON.stringify({ user_id: staff.id, subcounty: formData.subcounty })
        });
      } else if (subcountyChanged) {
        // For other roles (e.g. admin), use PATCH directly
        await apiFetch(`/users/${staff.id}/`, {
          method: 'PATCH',
          body: JSON.stringify({ subcounty: formData.subcounty })
        });
      }

      // Update NCCG assignment separately if changed
      if (staff.role === 'pho' && formData.assigned_nccg !== (staff.assigned_nccg || '')) {
        await apiFetch(`/users/${staff.id}/`, {
          method: 'PATCH',
          body: JSON.stringify({ assigned_nccg: formData.assigned_nccg || null })
        });
      }

      onComplete();
      onClose();
    } catch (e) {
      alert('Update failed: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit Staff: ${staff?.full_name}`}>
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Assigned Subcounty</label>
          <select 
            value={formData.subcounty}
            onChange={e => setFormData({ ...formData, subcounty: e.target.value })}
            className="w-full border border-slate-200 rounded p-2 bg-white"
          >
            <option value="">-- No Specific Subcounty --</option>
            {zones.map(z => <option key={z} value={z}>{z}</option>)}
          </select>
        </div>

        {staff?.role === 'pho' && (
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Assigned NCCG Officer</label>
            <select 
              value={formData.assigned_nccg}
              onChange={e => setFormData({ ...formData, assigned_nccg: e.target.value })}
              className="w-full border border-slate-200 rounded p-2 bg-white"
            >
              <option value="">-- Unassigned --</option>
              {nccgs.map(n => <option key={n.id} value={n.id}>{n.full_name}</option>)}
            </select>
          </div>
        )}

        <button 
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-xl shadow-lg transition disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Update Staff Details'}
        </button>
      </div>
    </Modal>
  );
}
