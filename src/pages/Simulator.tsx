import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FlaskConical, TrendingDown, DollarSign, TreePine, Clock, Zap } from 'lucide-react';
import { getAppliances, calculateStats, APPLIANCE_TYPES, COST_PER_KWH, CO2_PER_KWH } from '@/lib/types';
import AnimatedCounter from '@/components/AnimatedCounter';

const Simulator = () => {
  const appliances = getAppliances();

  const [ledReplace, setLedReplace] = useState(0);
  const [bldcReplace, setBldcReplace] = useState(0);
  const [acReduction, setAcReduction] = useState(0);
  const [computerSleep, setComputerSleep] = useState(false);
  const [motionSensors, setMotionSensors] = useState(false);

  const tubeCount = appliances.filter(a => a.name === 'tube_light').reduce((s, a) => s + a.quantity, 0);
  const fanCount = appliances.filter(a => a.name === 'ceiling_fan').reduce((s, a) => s + a.quantity, 0);
  const acAppliances = appliances.filter(a => a.name === 'air_conditioner');
  const computerAppliances = appliances.filter(a => a.name === 'computer');

  const currentStats = useMemo(() => {
    let kwh = 0, cost = 0, co2 = 0;
    appliances.forEach(a => {
      const s = calculateStats(a);
      kwh += s.monthlyKwh;
      cost += s.monthlyCost;
      co2 += s.co2Emissions;
    });
    return { kwh, cost, co2 };
  }, [appliances]);

  const optimizedStats = useMemo(() => {
    let savedKwh = 0;

    // LED replacement: tube light 40W -> LED 12W
    if (ledReplace > 0) {
      appliances.filter(a => a.name === 'tube_light').forEach(a => {
        const replaced = Math.min(ledReplace, a.quantity);
        const savingsPerUnit = ((40 - 12) * a.hoursPerDay * a.daysPerMonth) / 1000;
        savedKwh += savingsPerUnit * replaced;
      });
    }

    // BLDC replacement: ceiling fan 75W -> BLDC 30W
    if (bldcReplace > 0) {
      appliances.filter(a => a.name === 'ceiling_fan').forEach(a => {
        const replaced = Math.min(bldcReplace, a.quantity);
        const savingsPerUnit = ((75 - 30) * a.hoursPerDay * a.daysPerMonth) / 1000;
        savedKwh += savingsPerUnit * replaced;
      });
    }

    // AC hours reduction
    if (acReduction > 0) {
      acAppliances.forEach(a => {
        const savingsPerUnit = (a.powerWatts * acReduction * a.daysPerMonth * a.quantity) / 1000;
        savedKwh += savingsPerUnit;
      });
    }

    // Computer sleep mode (saves ~30% energy)
    if (computerSleep) {
      computerAppliances.forEach(a => {
        const s = calculateStats(a);
        savedKwh += s.monthlyKwh * 0.3;
      });
    }

    // Motion sensors (saves ~20% on lights)
    if (motionSensors) {
      appliances.filter(a => ['tube_light', 'led_light'].includes(a.name)).forEach(a => {
        const s = calculateStats(a);
        savedKwh += s.monthlyKwh * 0.2;
      });
    }

    const newKwh = currentStats.kwh - savedKwh;
    const newCost = newKwh * COST_PER_KWH;
    const newCo2 = newKwh * CO2_PER_KWH;

    // Investment calculations
    let investment = 0;
    investment += ledReplace * 150; // ₹150 per LED bulb
    investment += bldcReplace * 2500; // ₹2500 per BLDC fan
    if (motionSensors) investment += 5000; // ₹5000 for sensors

    const monthlySaving = currentStats.cost - newCost;
    const paybackMonths = monthlySaving > 0 ? Math.ceil(investment / monthlySaving) : 0;

    return { kwh: Math.max(0, newKwh), cost: Math.max(0, newCost), co2: Math.max(0, newCo2), savedKwh, savedCost: currentStats.cost - newCost, savedCo2: currentStats.co2 - newCo2, investment, paybackMonths };
  }, [appliances, ledReplace, bldcReplace, acReduction, computerSleep, motionSensors, currentStats]);

  const sliderClass = "w-full h-2 bg-secondary rounded-full appearance-none cursor-pointer accent-primary [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-lg";

  if (appliances.length === 0) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto glass-card p-16 text-center">
          <FlaskConical className="w-12 h-12 mx-auto mb-4 text-primary/30" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No appliances to simulate</h3>
          <p className="text-muted-foreground">Add appliances first to use the What-If Simulator</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <FlaskConical className="w-6 h-6 text-primary" />
            What-If Scenario Simulator
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Compare current vs optimized energy scenarios</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Current Scenario */}
          <motion.div className="glass-card p-6" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-destructive" /> Current Scenario
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-secondary/30 rounded-lg">
                <span className="text-sm text-muted-foreground">Monthly kWh</span>
                <span className="font-mono text-foreground">{currentStats.kwh.toFixed(1)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-secondary/30 rounded-lg">
                <span className="text-sm text-muted-foreground">Monthly Cost</span>
                <span className="font-mono text-foreground">₹{currentStats.cost.toFixed(0)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-secondary/30 rounded-lg">
                <span className="text-sm text-muted-foreground">CO₂ Emissions</span>
                <span className="font-mono text-foreground">{currentStats.co2.toFixed(1)} kg</span>
              </div>
            </div>
          </motion.div>

          {/* Optimized Scenario */}
          <motion.div className="glass-card p-6 border-primary/20" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary" /> Optimized Scenario
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-primary/5 rounded-lg border border-primary/10">
                <span className="text-sm text-muted-foreground">Monthly kWh</span>
                <AnimatedCounter value={optimizedStats.kwh} decimals={1} className="font-mono text-primary" />
              </div>
              <div className="flex justify-between items-center p-3 bg-primary/5 rounded-lg border border-primary/10">
                <span className="text-sm text-muted-foreground">Monthly Cost</span>
                <AnimatedCounter value={optimizedStats.cost} decimals={0} prefix="₹" className="font-mono text-primary" />
              </div>
              <div className="flex justify-between items-center p-3 bg-primary/5 rounded-lg border border-primary/10">
                <span className="text-sm text-muted-foreground">CO₂ Emissions</span>
                <AnimatedCounter value={optimizedStats.co2} decimals={1} suffix=" kg" className="font-mono text-primary" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Savings Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: Zap, label: 'Energy Saved', value: optimizedStats.savedKwh, suffix: ' kWh', decimals: 1, color: 'text-primary' },
            { icon: DollarSign, label: 'Cost Saved/mo', value: optimizedStats.savedCost, prefix: '₹', decimals: 0, color: 'text-emerald-400' },
            { icon: TreePine, label: 'CO₂ Reduced', value: optimizedStats.savedCo2, suffix: ' kg', decimals: 1, color: 'text-teal-400' },
            { icon: Clock, label: 'Payback Period', value: optimizedStats.paybackMonths, suffix: ' mo', decimals: 0, color: 'text-green-300' },
          ].map((card, i) => (
            <motion.div key={i} className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i }}>
              <card.icon className={`w-4 h-4 ${card.color} mb-2`} />
              <p className="text-xs text-muted-foreground mb-1">{card.label}</p>
              <AnimatedCounter value={card.value} decimals={card.decimals} prefix={card.prefix} suffix={card.suffix} className="text-lg font-bold text-foreground" />
            </motion.div>
          ))}
        </div>

        {/* Investment & Payback */}
        {optimizedStats.investment > 0 && (
          <motion.div className="glass-card p-6 mb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h3 className="text-sm font-semibold text-foreground mb-3">Investment & Payback</h3>
            <div className="flex items-center gap-4 mb-3">
              <span className="text-sm text-muted-foreground">Total Investment:</span>
              <span className="font-mono text-foreground font-semibold">₹{optimizedStats.investment.toLocaleString()}</span>
            </div>
            <div className="w-full bg-secondary/30 rounded-full h-3 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary to-emerald-400 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (12 / Math.max(1, optimizedStats.paybackMonths)) * 100)}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Yearly savings: ₹{(optimizedStats.savedCost * 12).toLocaleString()} · ROI in {optimizedStats.paybackMonths} months
            </p>
          </motion.div>
        )}

        {/* Controls */}
        <motion.div className="glass-card p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h3 className="text-sm font-semibold text-foreground mb-6">Simulation Controls</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* LED Replacement */}
            <div>
              <label className="text-sm text-muted-foreground block mb-2">
                Replace tube lights with LEDs: <span className="font-mono text-primary">{ledReplace}</span> / {tubeCount}
              </label>
              <input type="range" min={0} max={tubeCount} value={ledReplace} onChange={e => setLedReplace(+e.target.value)} className={sliderClass} />
            </div>

            {/* BLDC Replacement */}
            <div>
              <label className="text-sm text-muted-foreground block mb-2">
                Replace fans with BLDC: <span className="font-mono text-primary">{bldcReplace}</span> / {fanCount}
              </label>
              <input type="range" min={0} max={fanCount} value={bldcReplace} onChange={e => setBldcReplace(+e.target.value)} className={sliderClass} />
            </div>

            {/* AC Hours Reduction */}
            <div>
              <label className="text-sm text-muted-foreground block mb-2">
                Reduce AC hours by: <span className="font-mono text-primary">{acReduction}h</span>
              </label>
              <input type="range" min={0} max={8} value={acReduction} onChange={e => setAcReduction(+e.target.value)} className={sliderClass} />
            </div>

            {/* Toggles */}
            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={computerSleep} onChange={e => setComputerSleep(e.target.checked)} className="w-4 h-4 rounded border-border bg-secondary accent-primary" />
                <span className="text-sm text-muted-foreground">Enable computer sleep mode (-30%)</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={motionSensors} onChange={e => setMotionSensors(e.target.checked)} className="w-4 h-4 rounded border-border bg-secondary accent-primary" />
                <span className="text-sm text-muted-foreground">Install motion sensors for lights (-20%)</span>
              </label>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Simulator;
