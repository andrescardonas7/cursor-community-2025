'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { topCities } from '@/lib/data';

const COLORS = [
  '#00d4ff',
  '#a855f7',
  '#ec4899',
  '#22c55e',
  '#f97316',
  '#3b82f6',
  '#14b8a6',
  '#f43f5e',
  '#8b5cf6',
  '#06b6d4',
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      city: string;
      country: string;
      events: number;
      registered: number;
    };
  }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="glass-card p-3 border border-white/20">
        <p className="text-foreground font-medium">{data.city}</p>
        <p className="text-foreground/60 text-sm">{data.country}</p>
        <p className="text-accent-cyan mt-1">
          {data.registered.toLocaleString()} registered
        </p>
        <p className="text-accent-purple">
          {data.events} events
        </p>
      </div>
    );
  }
  return null;
}

export function AnimatedBarChart() {
  const data = topCities.slice(0, 10);

  return (
    <div className="w-full h-[500px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 20, right: 30, left: 100, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" horizontal={false} />
          <XAxis
            type="number"
            stroke="rgba(255,255,255,0.5)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => value.toLocaleString()}
          />
          <YAxis
            type="category"
            dataKey="city"
            stroke="rgba(255,255,255,0.5)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            width={90}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
          <Bar
            dataKey="registered"
            radius={[0, 4, 4, 0]}
            animationDuration={1500}
            animationBegin={200}
          >
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                fillOpacity={0.8}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
