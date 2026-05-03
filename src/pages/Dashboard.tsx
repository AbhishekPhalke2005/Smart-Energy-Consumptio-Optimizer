import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Zap, DollarSign, Cloud, Cpu, ArrowLeft, Plus, Trash2, ArrowUpDown, TreePine } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { getAppliances, calculateStats, APPLIANCE_TYPES, COST_PER_KWH, saveAppliances } from '@/lib/types';
import AnimatedCounter from '@/components/AnimatedCounter';

const COLORS = ['#10B981', '#34D399', '#6EE7B7', '#A7F3D0', '#059669', '#047857', '#065F46', '#064E3B'];

const Dashboard = () => {
  const navigate = useNavigate();
  const [appliances, setAppliancesState] = useState(getAppliances());
  const [sortKey, setSortKey] = useState<string>('name');
  const [sortAsc, setSortAsc] = useState(true);

  const stats = useMemo(() => {
    let totalKwh = 0, totalCost = 0, totalCo2 = 0, totalAppliances = 0;
    appliances.forEach((a) => {
      const s = calculateStats(a);
      totalKwh += s.monthlyKwh;
      totalCost += s.monthlyCost;
      totalCo2 += s.co2Emissions;
      totalAppliances += a.quantity;
    });
    return { totalKwh, totalCost, totalCo2, totalAppliances, treesNeeded: Math.ceil(totalCo2 / 21) };
  }, [appliances]);

  const barData = useMemo(() => {
    const map = new Map<string, number>();
    appliances.forEach((a) => {
      const s = calculateStats(a);
      const type = APPLIANCE_TYPES.find((t) => t.value === a.name);
      const label = type ? type.label : a.name;
      map.set(label, (map.get(label) || 0) + s.monthlyKwh);
    });
    return Array.from(map.entries()).map(([name, kwh]) => ({ name, kwh: +kwh.toFixed(2) }));
  }, [appliances]);

  const pieData = useMemo(() => {
    const total = barData.reduce((s, d) => s + d.kwh, 0);
    return barData.map((d) => ({ ...d, percent: total > 0 ? +((d.kwh / total) * 100).toFixed(1) : 0 }));
  }, [barData]);

  const trendData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((m, i) => ({
      month: m,
      kwh: +(stats.totalKwh * (0.7 + Math.random() * 0.6)).toFixed(0),
    }));
  }, [stats.totalKwh]);

  const sortedAppliances = useMemo(() => {
    return [...appliances].sort((a, b) => {
      const aVal = (a as any)[sortKey] ?? '';
      const bVal = (b as any)[sortKey] ?? '';
      const cmp = typeof aVal === 'number' ? aVal - bVal : String(aVal).localeCompare(String(bVal));
      return sortAsc ? cmp : -cmp;
    });
  }, [appliances, sortKey, sortAsc]);

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  const deleteAppliance = (id: string) => {
    const updated = appliances.filter((a) => a.id !== id);
    saveAppliances(updated);
    setAppliancesState(updated);
  };

  const heroCards = [
    { icon: Zap, label: 'Monthly Consumption', value: stats.totalKwh, suffix: ' kWh', decimals: 1, color: 'text-primary' },
    { icon: DollarSign, label: 'Monthly Cost', value: stats.totalCost, prefix: '₹', decimals: 0, color: 'text-emerald-400' },
    { icon: Cloud, label: 'CO₂ Emissions', value: stats.totalCo2, suffix: ' kg', decimals: 1, sub: `≈ ${stats.treesNeeded} trees/year`, color: 'text-teal-400' },
    { icon: Cpu, label: 'Total Appliances', value: stats.totalAppliances, decimals: 0, color: 'text-green-300' },
  ];

  const chartTooltipStyle = {
    contentStyle: { backgroundColor: '#1A1A1A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff' },
    itemStyle: { color: '#10B981' },
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div className="flex items-center justify-between mb-8" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/')} className="glass-card p-2 hover:bg-card/70 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Energy Dashboard</h1>
              <p className="text-sm text-muted-foreground">{appliances.length} appliance entries tracked</p>
            </div>
          </div>
          <button onClick={() => navigate('/form')} className="glow-button flex items-center gap-2 text-sm !px-6 !py-2">
            <Plus className="w-4 h-4" /> Add Appliances
          </button>
        </motion.div>

        {/* Hero Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {heroCards.map((card, i) => (
            <motion.div
              key={i}
              className="stat-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
            >
              <card.icon className={`w-5 h-5 ${card.color} mb-3`} />
              <p className="text-xs text-muted-foreground mb-1">{card.label}</p>
              <AnimatedCounter value={card.value} decimals={card.decimals} prefix={card.prefix} suffix={card.suffix} className="text-2xl font-bold text-foreground" />
              {card.sub && (
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <TreePine className="w-3 h-3" /> {card.sub}
                </p>
              )}
            </motion.div>
          ))}
        </div>

        {appliances.length === 0 ? (
          <motion.div className="glass-card p-16 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Zap className="w-12 h-12 mx-auto mb-4 text-primary/30" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No appliances added yet</h3>
            <p className="text-muted-foreground mb-6">Start by adding your campus appliances to see energy analytics</p>
            <button onClick={() => navigate('/form')} className="glow-button">Get Started</button>
          </motion.div>
        ) : (
          <>
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Bar Chart */}
              <motion.div className="glass-card p-6" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                <h3 className="text-sm font-semibold text-foreground mb-4">Energy by Appliance Type (kWh)</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={barData}>
                    <XAxis dataKey="name" tick={{ fill: '#888', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#888', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip {...chartTooltipStyle} />
                    <Bar dataKey="kwh" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>

              {/* Pie Chart */}
              <motion.div className="glass-card p-6" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
                <h3 className="text-sm font-semibold text-foreground mb-4">Consumption Breakdown</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="kwh" nameKey="name" stroke="none">
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip {...chartTooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-3 mt-2 justify-center">
                  {pieData.map((d, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      {d.name} ({d.percent}%)
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Area Chart */}
              <motion.div className="glass-card p-6 lg:col-span-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <h3 className="text-sm font-semibold text-foreground mb-4">Monthly Trend (kWh)</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" tick={{ fill: '#888', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#888', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip {...chartTooltipStyle} />
                    <Area type="monotone" dataKey="kwh" stroke="#10B981" strokeWidth={2} fill="url(#grad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </motion.div>
            </div>

            {/* Data Table */}
            <motion.div className="glass-card overflow-hidden" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
              <div className="p-4 border-b border-border">
                <h3 className="text-sm font-semibold text-foreground">All Appliances</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      {[
                        { key: 'name', label: 'Appliance' },
                        { key: 'quantity', label: 'Qty' },
                        { key: 'powerWatts', label: 'Watts' },
                        { key: 'hoursPerDay', label: 'Hrs/Day' },
                        { key: 'room', label: 'Room' },
                        { key: 'department', label: 'Dept' },
                        { key: '_kwh', label: 'kWh/mo' },
                        { key: '_cost', label: 'Cost/mo' },
                      ].map((col) => (
                        <th
                          key={col.key}
                          onClick={() => toggleSort(col.key)}
                          className="px-4 py-3 text-left text-xs text-muted-foreground font-medium cursor-pointer hover:text-foreground transition-colors"
                        >
                          <span className="flex items-center gap-1">
                            {col.label}
                            <ArrowUpDown className="w-3 h-3" />
                          </span>
                        </th>
                      ))}
                      <th className="px-4 py-3 w-10" />
                    </tr>
                  </thead>
                  <tbody>
                    {sortedAppliances.map((a) => {
                      const s = calculateStats(a);
                      const type = APPLIANCE_TYPES.find((t) => t.value === a.name);
                      return (
                        <tr key={a.id} className="border-b border-border/50 hover:bg-secondary/20 transition-colors">
                          <td className="px-4 py-3 font-medium">{type?.icon} {type?.label || a.name}</td>
                          <td className="px-4 py-3 font-mono">{a.quantity}</td>
                          <td className="px-4 py-3 font-mono">{a.powerWatts}W</td>
                          <td className="px-4 py-3 font-mono">{a.hoursPerDay}h</td>
                          <td className="px-4 py-3">{a.room}</td>
                          <td className="px-4 py-3 text-muted-foreground">{a.department}</td>
                          <td className="px-4 py-3 font-mono text-primary">{s.monthlyKwh.toFixed(1)}</td>
                          <td className="px-4 py-3 font-mono">₹{s.monthlyCost.toFixed(0)}</td>
                          <td className="px-4 py-3">
                            <button onClick={() => deleteAppliance(a.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
