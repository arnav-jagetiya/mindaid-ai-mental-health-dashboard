import React, { useMemo } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DashboardChartData } from '../types/dashboard';

interface DashboardChartProps {
  data: DashboardChartData[];
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
};

export const DashboardChart: React.FC<DashboardChartProps> = ({ data }) => {
  const hasData = data && data.length > 0;
  const hasSufficientData = data && data.length >= 2;

  const chartData = useMemo(() => {
    return (data || []).map(item => ({
      ...item,
      displayDate: formatDate(item.date),
      mood_score: item.mood_score || null,
      stress_level: item.stress_level || null,
    }));
  }, [data]);

  return (
    <div className="flex flex-col h-[400px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pl-2">
        <div>
          <h3 className="text-xl font-bold text-text-primary tracking-tight">Mood & Stress</h3>
          <p className="text-sm font-medium text-text-secondary mt-1">Your emotional trends over time.</p>
        </div>
        
        {hasData && (
          <div className="flex items-center gap-4 text-[13px] font-semibold bg-surface-subtle px-3 py-1.5 rounded-full border border-border/40">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[var(--color-accent, #0D9488)] shadow-[0_0_8px_var(--color-accent)]" />
              <span className="text-text-primary">Mood</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-border-strong" />
              <span className="text-text-primary">Stress</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 w-full min-h-0 relative">
        {!hasSufficientData ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-surface-subtle/50 rounded-3xl border border-border/40 border-dashed">
            <p className="text-text-secondary font-semibold">Your trend will appear here</p>
            <p className="text-text-muted text-sm mt-1 max-w-[250px] mb-4">
              Log at least two check-ins to start seeing patterns.
            </p>
            <button 
              onClick={() => window.location.href = '/mood'}
              className="px-4 py-2 bg-text-primary text-page font-bold text-sm rounded-full hover:scale-105 transition-transform"
            >
              Log mood
            </button>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-accent, #0D9488)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--color-accent, #0D9488)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="currentColor" className="text-border/60" />
              <XAxis 
                dataKey="displayDate" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'currentColor', fontSize: 12, fontWeight: 500 }} 
                className="text-text-muted"
                dy={10}
                minTickGap={30}
              />
              <YAxis 
                domain={[1, 5]} 
                ticks={[1, 2, 3, 4, 5]} 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'currentColor', fontSize: 12, fontWeight: 500 }}
                className="text-text-muted"
              />
              <Tooltip
                contentStyle={{ 
                  borderRadius: '16px', 
                  border: '1px solid var(--color-border)',
                  boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
                  backgroundColor: 'var(--bg-surface-elevated)'
                }}
                itemStyle={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '14px' }}
                labelStyle={{ color: 'var(--text-secondary)', marginBottom: '8px', fontSize: '12px', fontWeight: 600 }}
                formatter={(value: number, name: string) => {
                  if (name === 'mood_score') {
                    const labels: Record<number, string> = {
                      5: "😌 Very Good",
                      4: "🙂 Good",
                      3: "😐 Neutral",
                      2: "🙁 Sad",
                      1: "😞 Very Sad",
                    };
                    return [labels[value] || value, 'Mood'];
                  }
                  return [value, 'Stress'];
                }}
              />
              <Area 
                type="monotone" 
                dataKey="stress_level" 
                stroke="var(--color-border-strong)" 
                strokeWidth={2}
                strokeDasharray="4 4"
                fillOpacity={0} 
                connectNulls
                activeDot={{ r: 4, strokeWidth: 0, fill: "var(--color-border-strong)" }}
              />
              <Area 
                type="monotone" 
                dataKey="mood_score" 
                stroke="var(--color-accent, #0D9488)" 
                strokeWidth={3}
                fill="url(#colorMood)"
                connectNulls
                activeDot={{ r: 6, stroke: 'var(--bg-page)', strokeWidth: 3, fill: "var(--color-accent, #0D9488)" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
