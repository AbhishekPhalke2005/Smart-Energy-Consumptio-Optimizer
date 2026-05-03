export interface Appliance {
  id: string;
  name: string;
  icon: string;
  quantity: number;
  powerWatts: number;
  hoursPerDay: number;
  daysPerMonth: number;
  room: string;
  department: string;
  createdAt: string;
}

export interface ApplianceStats {
  dailyKwh: number;
  monthlyKwh: number;
  monthlyCost: number;
  co2Emissions: number;
}

export const APPLIANCE_TYPES = [
  { value: 'tube_light', label: 'Tube Light', icon: '💡', defaultWatts: 40 },
  { value: 'led_light', label: 'LED Light', icon: '💡', defaultWatts: 12 },
  { value: 'ceiling_fan', label: 'Ceiling Fan', icon: '🌀', defaultWatts: 75 },
  { value: 'bldc_fan', label: 'BLDC Fan', icon: '🌀', defaultWatts: 30 },
  { value: 'air_conditioner', label: 'Air Conditioner', icon: '❄️', defaultWatts: 1500 },
  { value: 'computer', label: 'Computer', icon: '💻', defaultWatts: 300 },
  { value: 'projector', label: 'Projector', icon: '📽️', defaultWatts: 250 },
  { value: 'printer', label: 'Printer', icon: '🖨️', defaultWatts: 500 },
] as const;

export const DEPARTMENTS = [
  'Computer Science',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Physics',
  'Chemistry',
  'Mathematics',
  'Administration',
  'Library',
  'Hostel',
] as const;

export const COST_PER_KWH = 6; // ₹6
export const CO2_PER_KWH = 0.82; // kg

export function calculateStats(appliance: Appliance): ApplianceStats {
  const dailyKwh = (appliance.powerWatts * appliance.hoursPerDay * appliance.quantity) / 1000;
  const monthlyKwh = dailyKwh * appliance.daysPerMonth;
  const monthlyCost = monthlyKwh * COST_PER_KWH;
  const co2Emissions = monthlyKwh * CO2_PER_KWH;
  return { dailyKwh, monthlyKwh, monthlyCost, co2Emissions };
}

export function getAppliances(): Appliance[] {
  const data = localStorage.getItem('energy-appliances');
  return data ? JSON.parse(data) : [];
}

export function saveAppliances(appliances: Appliance[]) {
  localStorage.setItem('energy-appliances', JSON.stringify(appliances));
}
