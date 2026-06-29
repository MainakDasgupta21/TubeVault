import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { WATCH_STATUS } from '@/lib/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { PieChart as PieIcon } from 'lucide-react';

const tooltipStyle = {
  backgroundColor: 'var(--card-solid)',
  border: '1px solid var(--border-strong)',
  borderRadius: '0.6rem',
  color: 'var(--foreground)',
  fontSize: 12,
};

const ChartSkeleton = () => <Skeleton className="h-[260px] w-full rounded-lg" />;

export function CategoryPie({ data = [], isLoading = false }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Videos by Category</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <ChartSkeleton />
        ) : data.length ? (
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={95}
                paddingAngle={3}
                stroke="none"
              >
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend
                iconType="circle"
                wrapperStyle={{ fontSize: 12, color: 'var(--muted-foreground)' }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <EmptyState icon={PieIcon} title="No data yet" className="border-0 py-10" />
        )}
      </CardContent>
    </Card>
  );
}

export function StatusBar({ data = [], isLoading = false }) {
  const chartData = data.map((d) => ({
    name: WATCH_STATUS[d.status]?.label || d.status,
    count: d.count,
    color: WATCH_STATUS[d.status]?.color || '#7c3aed',
  }));
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Watch Status Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <ChartSkeleton />
        ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis allowDecimals={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--surface-2)' }} />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export function SavedLine({ data = [], isLoading = false }) {
  const chartData = data.map((d) => ({
    date: d.date,
    label: format(parseISO(d.date), 'MMM d'),
    saved: d.saved,
  }));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Videos Saved (last 30 days)</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <ChartSkeleton />
        ) : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="savedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#7c3aed" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              interval={4}
            />
            <YAxis allowDecimals={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: 'var(--primary)' }} />
            <Line
              type="monotone"
              dataKey="saved"
              stroke="#7c3aed"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5 }}
              fill="url(#savedGradient)"
            />
          </LineChart>
        </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
