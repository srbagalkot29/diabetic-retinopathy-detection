import {
  RadialBarChart, RadialBar, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell,
} from 'recharts'
import { DR_CLASSES } from '../config.js'

function formatPct(v) { return `${(v * 100).toFixed(2)}%` }

export default function ProbabilityChart({ probabilities }) {
  if (!probabilities) return null

  const data = DR_CLASSES.map(c => ({
    name:  `G${c.grade}: ${c.label}`,
    full:  c.label,
    value: probabilities[c.label] ?? 0,
    fill:  c.color,
  }))

  return (
    <div>
      <h4 className="text-sm font-semibold text-slate-700 mb-3">Class Probability Distribution</h4>

      {/* Horizontal bar chart */}
      <div className="space-y-2">
        {DR_CLASSES.map(c => {
          const pct = (probabilities[c.label] ?? 0) * 100
          return (
            <div key={c.grade}>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Grade {c.grade}: {c.label}</span>
                <span>{pct.toFixed(2)}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width:      `${Math.min(pct, 100)}%`,
                    background: c.color,
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Recharts bar chart for visual comparison */}
      <div className="mt-5 h-40">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} />
            <YAxis tickFormatter={v => `${(v * 100).toFixed(0)}%`} tick={{ fontSize: 10, fill: '#64748b' }} domain={[0, 1]} />
            <Tooltip
              formatter={(v) => [formatPct(v), 'Probability']}
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {data.map((d, i) => <Cell key={i} fill={d.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
