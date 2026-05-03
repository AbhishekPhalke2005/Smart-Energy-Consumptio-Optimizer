import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Zap, TrendingUp, Clock, DollarSign, TreePine, ArrowRight } from 'lucide-react';
import { getAppliances, calculateStats, APPLIANCE_TYPES } from '@/lib/types';

interface Recommendation {
  title: string;
  description: string;
  savings: string;
  investment: string;
  priority: 'quick-win' | 'high-impact' | 'long-term';
  icon: string;
}

const priorityConfig = {
  'quick-win': { label: 'Quick Win', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  'high-impact': { label: 'High Impact', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  'long-term': { label: 'Long Term', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
};

const Recommendations = () => {
  const appliances = getAppliances();

  const recommendations = useMemo(() => {
    const recs: Recommendation[] = [];

    const tubes = appliances.filter(a => a.name === 'tube_light');
    const tubeCount = tubes.reduce((s, a) => s + a.quantity, 0);
    const fans = appliances.filter(a => a.name === 'ceiling_fan');
    const fanCount = fans.reduce((s, a) => s + a.quantity, 0);
    const acs = appliances.filter(a => a.name === 'air_conditioner');
    const computers = appliances.filter(a => a.name === 'computer');
    const computerCount = computers.reduce((s, a) => s + a.quantity, 0);
    const lights = appliances.filter(a => ['tube_light', 'led_light'].includes(a.name));

    if (tubeCount > 0) {
      const monthlyKwh = tubes.reduce((s, a) => s + calculateStats(a).monthlyKwh, 0);
      const ledKwh = monthlyKwh * (12 / 40);
      const saved = monthlyKwh - ledKwh;
      recs.push({
        title: `Replace ${tubeCount} Tube Lights with LEDs`,
        description: 'LED lights consume 70% less energy than tube lights with better light quality and longer lifespan.',
        savings: `${saved.toFixed(0)} kWh/mo (₹${(saved * 6).toFixed(0)}/mo)`,
        investment: `₹${(tubeCount * 150).toLocaleString()}`,
        priority: 'high-impact',
        icon: '💡',
      });
    }

    if (fanCount > 10) {
      const monthlyKwh = fans.reduce((s, a) => s + calculateStats(a).monthlyKwh, 0);
      const bldcKwh = monthlyKwh * (30 / 75);
      const saved = monthlyKwh - bldcKwh;
      recs.push({
        title: `Upgrade ${fanCount} Ceiling Fans to BLDC`,
        description: 'BLDC fans use 60% less energy than regular ceiling fans while providing the same airflow.',
        savings: `${saved.toFixed(0)} kWh/mo (₹${(saved * 6).toFixed(0)}/mo)`,
        investment: `₹${(fanCount * 2500).toLocaleString()}`,
        priority: 'high-impact',
        icon: '🌀',
      });
    }

    acs.forEach(a => {
      if (a.hoursPerDay > 6) {
        const s = calculateStats(a);
        const reducedHours = 2;
        const saved = (a.powerWatts * reducedHours * a.daysPerMonth * a.quantity) / 1000;
        recs.push({
          title: `Reduce AC hours in ${a.room}`,
          description: `AC runs ${a.hoursPerDay}h/day. Reducing by 2h would save significant energy. Consider setting timers.`,
          savings: `${saved.toFixed(0)} kWh/mo (₹${(saved * 6).toFixed(0)}/mo)`,
          investment: 'Free',
          priority: 'quick-win',
          icon: '❄️',
        });
      }
    });

    if (computerCount > 20) {
      const monthlyKwh = computers.reduce((s, a) => s + calculateStats(a).monthlyKwh, 0);
      const saved = monthlyKwh * 0.3;
      recs.push({
        title: `Enable sleep mode on ${computerCount} computers`,
        description: 'Configure power management to automatically sleep after 10 minutes of inactivity.',
        savings: `${saved.toFixed(0)} kWh/mo (₹${(saved * 6).toFixed(0)}/mo)`,
        investment: 'Free',
        priority: 'quick-win',
        icon: '💻',
      });
    }

    if (lights.length > 0) {
      const monthlyKwh = lights.reduce((s, a) => s + calculateStats(a).monthlyKwh, 0);
      const saved = monthlyKwh * 0.2;
      const rooms = new Set(lights.map(a => a.room));
      recs.push({
        title: `Install motion sensors in ${rooms.size} rooms`,
        description: 'Corridor and common area lights can be automated with motion sensors to reduce wastage.',
        savings: `${saved.toFixed(0)} kWh/mo (₹${(saved * 6).toFixed(0)}/mo)`,
        investment: `₹${(rooms.size * 800).toLocaleString()}`,
        priority: 'long-term',
        icon: '🔦',
      });
    }

    // Detect anomalies
    const byRoom = new Map<string, number>();
    appliances.forEach(a => {
      const s = calculateStats(a);
      byRoom.set(a.room, (byRoom.get(a.room) || 0) + s.monthlyKwh);
    });
    const roomEntries = Array.from(byRoom.entries());
    if (roomEntries.length > 1) {
      const avg = roomEntries.reduce((s, [_, v]) => s + v, 0) / roomEntries.length;
      roomEntries.forEach(([room, kwh]) => {
        if (kwh > avg * 2) {
          recs.push({
            title: `Investigate high usage in ${room}`,
            description: `${room} consumes ${kwh.toFixed(0)} kWh/mo — more than 2x the average (${avg.toFixed(0)} kWh). Check for inefficient equipment or excessive usage.`,
            savings: 'Potentially significant',
            investment: 'Free (audit)',
            priority: 'quick-win',
            icon: '🔍',
          });
        }
      });
    }

    // Solar recommendation
    const totalKwh = appliances.reduce((s, a) => s + calculateStats(a).monthlyKwh, 0);
    if (totalKwh > 500) {
      recs.push({
        title: 'Consider rooftop solar panels',
        description: `With ${totalKwh.toFixed(0)} kWh/mo consumption, a 5kW solar system could offset 40-60% of your energy needs.`,
        savings: `${(totalKwh * 0.5).toFixed(0)} kWh/mo (₹${(totalKwh * 0.5 * 6).toFixed(0)}/mo)`,
        investment: '₹3,00,000 - ₹5,00,000',
        priority: 'long-term',
        icon: '☀️',
      });
    }

    return recs;
  }, [appliances]);

  const grouped = {
    'quick-win': recommendations.filter(r => r.priority === 'quick-win'),
    'high-impact': recommendations.filter(r => r.priority === 'high-impact'),
    'long-term': recommendations.filter(r => r.priority === 'long-term'),
  };

  if (appliances.length === 0) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto glass-card p-16 text-center">
          <Lightbulb className="w-12 h-12 mx-auto mb-4 text-primary/30" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No data for recommendations</h3>
          <p className="text-muted-foreground">Add appliances to get smart energy-saving recommendations</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <Lightbulb className="w-6 h-6 text-primary" />
            Smart Recommendations
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {recommendations.length} recommendations based on your energy data
          </p>
        </motion.div>

        {(['quick-win', 'high-impact', 'long-term'] as const).map((priority) => (
          grouped[priority].length > 0 && (
            <div key={priority} className="mb-8">
              <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-full text-xs border ${priorityConfig[priority].color}`}>
                  {priorityConfig[priority].label}
                </span>
                <span className="text-muted-foreground">({grouped[priority].length})</span>
              </h2>
              <div className="space-y-3">
                {grouped[priority].map((rec, i) => (
                  <motion.div
                    key={i}
                    className="glass-card-hover p-5"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-2xl">{rec.icon}</span>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-foreground mb-1">{rec.title}</h4>
                        <p className="text-xs text-muted-foreground mb-3">{rec.description}</p>
                        <div className="flex flex-wrap gap-4 text-xs">
                          <span className="flex items-center gap-1 text-primary">
                            <TrendingUp className="w-3 h-3" /> {rec.savings}
                          </span>
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <DollarSign className="w-3 h-3" /> Investment: {rec.investment}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )
        ))}
      </div>
    </div>
  );
};

export default Recommendations;
