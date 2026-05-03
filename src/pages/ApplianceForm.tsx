import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Upload, Save, ArrowLeft, ChevronDown } from 'lucide-react';
import { Appliance, APPLIANCE_TYPES, DEPARTMENTS, getAppliances, saveAppliances } from '@/lib/types';
import { v4 } from '@/lib/uuid';

interface FormRow {
  id: string;
  name: string;
  icon: string;
  quantity: number;
  powerWatts: number;
  hoursPerDay: number;
  daysPerMonth: number;
  room: string;
  department: string;
  errors: Record<string, string>;
}

const emptyRow = (): FormRow => ({
  id: v4(),
  name: '',
  icon: '',
  quantity: 1,
  powerWatts: 0,
  hoursPerDay: 8,
  daysPerMonth: 25,
  room: '',
  department: '',
  errors: {},
});

const ApplianceForm = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<FormRow[]>([emptyRow()]);
  const [saving, setSaving] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const updateRow = (id: string, updates: Partial<FormRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates, errors: {} } : r)));
  };

  const selectAppliance = (id: string, value: string) => {
    const type = APPLIANCE_TYPES.find((t) => t.value === value);
    if (type) {
      updateRow(id, { name: type.value, icon: type.icon, powerWatts: type.defaultWatts });
    }
  };

  const addRow = () => setRows((prev) => [...prev, emptyRow()]);

  const removeRow = (id: string) => {
    if (rows.length > 1) setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const validate = (): boolean => {
    let valid = true;
    setRows((prev) =>
      prev.map((r) => {
        const errors: Record<string, string> = {};
        if (!r.name) { errors.name = 'Select appliance'; valid = false; }
        if (r.quantity < 1) { errors.quantity = 'Min 1'; valid = false; }
        if (r.powerWatts <= 0) { errors.powerWatts = 'Required'; valid = false; }
        if (!r.room.trim()) { errors.room = 'Required'; valid = false; }
        if (!r.department) { errors.department = 'Required'; valid = false; }
        return { ...r, errors };
      })
    );
    return valid;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    const existing = getAppliances();
    const newAppliances: Appliance[] = rows.map((r) => ({
      id: r.id,
      name: r.name,
      icon: r.icon,
      quantity: r.quantity,
      powerWatts: r.powerWatts,
      hoursPerDay: r.hoursPerDay,
      daysPerMonth: r.daysPerMonth,
      room: r.room,
      department: r.department,
      createdAt: new Date().toISOString(),
    }));
    saveAppliances([...existing, ...newAppliances]);
    setSaving(false);
    navigate('/dashboard');
  };

  const handleCSV = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').slice(1).filter(Boolean);
      const parsed: FormRow[] = lines.map((line) => {
        const [name, qty, watts, hours, days, room, dept] = line.split(',').map((s) => s.trim());
        const type = APPLIANCE_TYPES.find((t) => t.value === name || t.label.toLowerCase() === name.toLowerCase());
        return {
          id: v4(),
          name: type?.value || name,
          icon: type?.icon || '⚡',
          quantity: parseInt(qty) || 1,
          powerWatts: parseInt(watts) || 0,
          hoursPerDay: parseFloat(hours) || 8,
          daysPerMonth: parseInt(days) || 25,
          room: room || '',
          department: dept || '',
          errors: {},
        };
      });
      if (parsed.length) setRows(parsed);
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith('.csv')) handleCSV(file);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          className="flex items-center justify-between mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/')} className="glass-card p-2 hover:bg-card/70 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Add Appliances</h1>
              <p className="text-sm text-muted-foreground">Enter your campus appliance data</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={addRow} className="glass-card px-4 py-2 flex items-center gap-2 hover:bg-card/70 transition-colors text-sm">
              <Plus className="w-4 h-4" /> Add Row
            </button>
            <button onClick={handleSave} disabled={saving} className="glow-button flex items-center gap-2 text-sm !px-6 !py-2">
              {saving ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? 'Saving...' : 'Save & Continue'}
            </button>
          </div>
        </motion.div>

        {/* CSV Drop Zone */}
        <motion.div
          className={`glass-card p-6 mb-6 border-2 border-dashed text-center transition-colors cursor-pointer ${
            dragOver ? 'border-primary bg-primary/5' : 'border-border'
          }`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.csv';
            input.onchange = (e) => {
              const file = (e.target as HTMLInputElement).files?.[0];
              if (file) handleCSV(file);
            };
            input.click();
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Drag & drop a CSV file or <span className="text-primary">click to upload</span>
          </p>
          <p className="text-xs text-muted-foreground/60 mt-1">
            Format: name, quantity, watts, hours, days, room, department
          </p>
        </motion.div>

        {/* Form Rows */}
        <div className="space-y-4">
          <AnimatePresence>
            {rows.map((row, index) => (
              <motion.div
                key={row.id}
                className="glass-card p-5"
                initial={{ opacity: 0, x: -20, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-start justify-between mb-4">
                  <span className="text-xs text-muted-foreground font-mono">#{index + 1}</span>
                  {rows.length > 1 && (
                    <button onClick={() => removeRow(row.id)} className="text-destructive/60 hover:text-destructive transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Appliance Type */}
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Appliance Type</label>
                    <div className="relative">
                      <select
                        value={row.name}
                        onChange={(e) => selectAppliance(row.id, e.target.value)}
                        className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground appearance-none focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="">Select...</option>
                        {APPLIANCE_TYPES.map((t) => (
                          <option key={t.value} value={t.value}>{t.icon} {t.label}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    </div>
                    {row.errors.name && <p className="text-xs text-destructive mt-1">{row.errors.name}</p>}
                  </div>

                  {/* Quantity */}
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Quantity</label>
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateRow(row.id, { quantity: Math.max(1, row.quantity - 1) })} className="bg-secondary/50 border border-border rounded-lg w-8 h-8 flex items-center justify-center text-foreground hover:bg-secondary transition-colors">−</button>
                      <input
                        type="number"
                        value={row.quantity}
                        onChange={(e) => updateRow(row.id, { quantity: parseInt(e.target.value) || 0 })}
                        className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-1.5 text-sm text-center font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <button onClick={() => updateRow(row.id, { quantity: row.quantity + 1 })} className="bg-secondary/50 border border-border rounded-lg w-8 h-8 flex items-center justify-center text-foreground hover:bg-secondary transition-colors">+</button>
                    </div>
                    {row.errors.quantity && <p className="text-xs text-destructive mt-1">{row.errors.quantity}</p>}
                  </div>

                  {/* Power Rating */}
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Power (Watts)</label>
                    <input
                      type="number"
                      value={row.powerWatts}
                      onChange={(e) => updateRow(row.id, { powerWatts: parseInt(e.target.value) || 0 })}
                      className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    {row.errors.powerWatts && <p className="text-xs text-destructive mt-1">{row.errors.powerWatts}</p>}
                  </div>

                  {/* Room */}
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Room</label>
                    <input
                      type="text"
                      value={row.room}
                      onChange={(e) => updateRow(row.id, { room: e.target.value })}
                      placeholder="e.g., Lab 101"
                      className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    {row.errors.room && <p className="text-xs text-destructive mt-1">{row.errors.room}</p>}
                  </div>

                  {/* Hours per day */}
                  <div className="md:col-span-2">
                    <label className="text-xs text-muted-foreground mb-1 flex justify-between">
                      <span>Hours per Day</span>
                      <span className="font-mono text-primary">{row.hoursPerDay}h</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="24"
                      step="0.5"
                      value={row.hoursPerDay}
                      onChange={(e) => updateRow(row.id, { hoursPerDay: parseFloat(e.target.value) })}
                      className="w-full accent-primary h-1.5"
                    />
                  </div>

                  {/* Days per month */}
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 flex justify-between">
                      <span>Days per Month</span>
                      <span className="font-mono text-primary">{row.daysPerMonth}d</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="31"
                      value={row.daysPerMonth}
                      onChange={(e) => updateRow(row.id, { daysPerMonth: parseInt(e.target.value) })}
                      className="w-full accent-primary h-1.5"
                    />
                  </div>

                  {/* Department */}
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Department</label>
                    <div className="relative">
                      <select
                        value={row.department}
                        onChange={(e) => updateRow(row.id, { department: e.target.value })}
                        className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground appearance-none focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="">Select...</option>
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    </div>
                    {row.errors.department && <p className="text-xs text-destructive mt-1">{row.errors.department}</p>}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default ApplianceForm;
