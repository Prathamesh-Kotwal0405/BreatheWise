import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '../common/Card';

const PIE_COLORS = ['#0d9488', '#059669', '#0284c7', '#64748b'];

interface ImpactChartsGridProps {
  weeklyData: Array<{ day: string; co2Kg: number; actions: number }>;
  distributionData: Array<{ name: string; count: number; co2Kg: number }>;
  monthlyData: Array<{ week: string; co2Kg: number }>;
}

/**
 * Renders Weekly CO2 BarChart, Category Distribution PieChart, and Monthly Progress AreaChart.
 */
export function ImpactChartsGrid({
  weeklyData,
  distributionData,
  monthlyData,
}: ImpactChartsGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card as="section" ariaLabel="Weekly environmental impact chart">
        <h2 className="text-base font-bold text-slate-900">Weekly Environmental Impact</h2>
        <p className="mt-0.5 text-xs text-slate-600">
          Estimated kg CO2 avoided over the past 7 days
        </p>
        <div
          role="img"
          aria-label="Bar chart showing estimated kg of CO2 avoided across the past 7 days"
          className="mt-4 h-56 w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Bar dataKey="co2Kg" name="Est. kg CO2" fill="#0d9488" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card as="section" ariaLabel="Sustainable action distribution chart">
        <h2 className="text-base font-bold text-slate-900">Action Distribution</h2>
        <p className="mt-0.5 text-xs text-slate-600">Share of completed actions by category</p>
        <div
          role="img"
          aria-label="Pie chart showing distribution of sustainable actions across categories"
          className="mt-4 h-56 w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={distributionData}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={42}
                outerRadius={72}
                paddingAngle={3}
              >
                {distributionData.map((entry, idx) => (
                  <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px] text-slate-600">
          {distributionData.map((item, idx) => (
            <div key={item.name} className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
              />
              <span className="truncate">
                {item.name} ({item.count})
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card as="section" ariaLabel="Monthly progress chart">
        <h2 className="text-base font-bold text-slate-900">Monthly Progress</h2>
        <p className="mt-0.5 text-xs text-slate-600">
          Weekly estimated CO2 avoided over 4 weeks
        </p>
        <div
          role="img"
          aria-label="Area chart showing 4-week monthly progress of estimated CO2 avoided"
          className="mt-4 h-56 w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="co2Kg"
                name="Est. kg CO2"
                stroke="#059669"
                fill="#a7f3d0"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
