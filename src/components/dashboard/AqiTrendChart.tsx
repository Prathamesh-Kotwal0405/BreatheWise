import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { HourlyAqiPoint } from '../../types';

interface AqiTrendChartProps {
  data: HourlyAqiPoint[];
  cityName: string;
}

export function AqiTrendChart({ data, cityName }: AqiTrendChartProps) {
  return (
    <div
      role="img"
      aria-label={`24-hour AQI and PM2.5 trend chart for ${cityName}`}
      className="h-64 w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0d9488" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: '#475569' }}
            axisLine={{ stroke: '#cbd5e1' }}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#475569' }}
            axisLine={{ stroke: '#cbd5e1' }}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '12px',
              borderColor: '#cbd5e1',
              fontSize: '12px',
            }}
          />
          <Area
            type="monotone"
            dataKey="aqi"
            name="AQI"
            stroke="#0d9488"
            strokeWidth={2.5}
            fill="url(#aqiGradient)"
          />
          <Area
            type="monotone"
            dataKey="pm25"
            name="PM2.5 (µg/m³)"
            stroke="#0284c7"
            strokeWidth={2}
            fillOpacity={0}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
