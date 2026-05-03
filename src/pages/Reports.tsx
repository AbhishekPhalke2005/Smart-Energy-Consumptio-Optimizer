import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Loader2 } from 'lucide-react';
import jsPDF from 'jspdf';
import { getAppliances, calculateStats, APPLIANCE_TYPES, COST_PER_KWH, CO2_PER_KWH } from '@/lib/types';
import { toast } from 'sonner';

const Reports = () => {
  const [generating, setGenerating] = useState(false);
  const appliances = getAppliances();

  const generatePDF = async () => {
    setGenerating(true);
    try {
      const doc = new jsPDF();
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();

      // Cover page
      doc.setFillColor(10, 10, 10);
      doc.rect(0, 0, pageW, pageH, 'F');

      // Gradient accent bar
      doc.setFillColor(16, 185, 129);
      doc.rect(0, 0, pageW, 4, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(28);
      doc.text('Smart Energy', pageW / 2, 80, { align: 'center' });
      doc.text('Consumption Report', pageW / 2, 95, { align: 'center' });

      doc.setFontSize(12);
      doc.setTextColor(150, 150, 150);
      doc.text('Campus Energy Optimization · SDG 7', pageW / 2, 115, { align: 'center' });
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageW / 2, 125, { align: 'center' });

      // Executive Summary
      doc.addPage();
      doc.setFillColor(10, 10, 10);
      doc.rect(0, 0, pageW, pageH, 'F');
      doc.setFillColor(16, 185, 129);
      doc.rect(0, 0, pageW, 4, 'F');

      let totalKwh = 0, totalCost = 0, totalCo2 = 0, totalCount = 0;
      appliances.forEach(a => {
        const s = calculateStats(a);
        totalKwh += s.monthlyKwh;
        totalCost += s.monthlyCost;
        totalCo2 += s.co2Emissions;
        totalCount += a.quantity;
      });

      doc.setTextColor(16, 185, 129);
      doc.setFontSize(18);
      doc.text('Executive Summary', 20, 25);

      doc.setDrawColor(40, 40, 40);
      doc.line(20, 30, pageW - 20, 30);

      const summaryItems = [
        { label: 'Total Monthly Consumption', value: `${totalKwh.toFixed(1)} kWh` },
        { label: 'Total Monthly Cost', value: `₹${totalCost.toFixed(0)}` },
        { label: 'CO₂ Emissions', value: `${totalCo2.toFixed(1)} kg/month` },
        { label: 'Trees Needed to Offset', value: `${Math.ceil(totalCo2 / 21)} trees/year` },
        { label: 'Total Appliances', value: `${totalCount}` },
        { label: 'Cost per kWh', value: `₹${COST_PER_KWH}` },
      ];

      let y = 45;
      summaryItems.forEach((item, i) => {
        doc.setFillColor(26, 26, 26);
        doc.roundedRect(20, y - 5, pageW - 40, 14, 2, 2, 'F');

        doc.setTextColor(150, 150, 150);
        doc.setFontSize(10);
        doc.text(item.label, 25, y + 3);

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(11);
        doc.text(item.value, pageW - 25, y + 3, { align: 'right' });

        y += 18;
      });

      // Appliance Details
      doc.addPage();
      doc.setFillColor(10, 10, 10);
      doc.rect(0, 0, pageW, pageH, 'F');
      doc.setFillColor(16, 185, 129);
      doc.rect(0, 0, pageW, 4, 'F');

      doc.setTextColor(16, 185, 129);
      doc.setFontSize(18);
      doc.text('Appliance Details', 20, 25);
      doc.setDrawColor(40, 40, 40);
      doc.line(20, 30, pageW - 20, 30);

      // Table header
      y = 42;
      doc.setFillColor(26, 26, 26);
      doc.rect(20, y - 5, pageW - 40, 10, 'F');
      doc.setTextColor(150, 150, 150);
      doc.setFontSize(8);
      const cols = [25, 60, 80, 100, 120, 145, 175];
      ['Appliance', 'Qty', 'Watts', 'Hrs/Day', 'Room', 'kWh/mo', 'Cost/mo'].forEach((h, i) => {
        doc.text(h, cols[i], y + 1);
      });

      y += 12;
      appliances.forEach(a => {
        if (y > pageH - 20) {
          doc.addPage();
          doc.setFillColor(10, 10, 10);
          doc.rect(0, 0, pageW, pageH, 'F');
          y = 20;
        }

        const s = calculateStats(a);
        const type = APPLIANCE_TYPES.find(t => t.value === a.name);

        doc.setTextColor(220, 220, 220);
        doc.setFontSize(8);
        doc.text(type?.label || a.name, cols[0], y);
        doc.text(String(a.quantity), cols[1], y);
        doc.text(`${a.powerWatts}W`, cols[2], y);
        doc.text(`${a.hoursPerDay}h`, cols[3], y);
        doc.text(a.room.substring(0, 15), cols[4], y);

        doc.setTextColor(16, 185, 129);
        doc.text(s.monthlyKwh.toFixed(1), cols[5], y);
        doc.text(`₹${s.monthlyCost.toFixed(0)}`, cols[6], y);

        doc.setDrawColor(30, 30, 30);
        doc.line(20, y + 3, pageW - 20, y + 3);
        y += 10;
      });

      // Footer on last page
      doc.setTextColor(80, 80, 80);
      doc.setFontSize(8);
      doc.text('Smart Energy Consumption Optimizer · SDG 7 · Affordable & Clean Energy', pageW / 2, pageH - 10, { align: 'center' });

      doc.save('energy-report.pdf');
      toast.success('PDF report downloaded!');
    } catch (e) {
      toast.error('Failed to generate report');
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <FileText className="w-6 h-6 text-primary" />
            Reports
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Generate and download energy reports</p>
        </motion.div>

        <motion.div className="glass-card p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="text-center">
            <FileText className="w-16 h-16 mx-auto mb-4 text-primary/30" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Energy Consumption Report</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Professional dark-themed PDF with executive summary, detailed appliance breakdown, and key metrics.
            </p>

            <div className="flex flex-wrap justify-center gap-3 mb-6">
              {['Executive Summary', 'Appliance Details', 'Cost Analysis', 'CO₂ Metrics'].map((section, i) => (
                <span key={i} className="text-xs px-3 py-1 rounded-full bg-secondary/50 text-muted-foreground border border-border">
                  {section}
                </span>
              ))}
            </div>

            <button
              onClick={generatePDF}
              disabled={generating || appliances.length === 0}
              className="glow-button flex items-center gap-2 mx-auto !px-8 !py-3 disabled:opacity-50"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {generating ? 'Generating...' : 'Download PDF Report'}
            </button>

            {appliances.length === 0 && (
              <p className="text-xs text-destructive mt-3">Add appliances first to generate a report</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Reports;
