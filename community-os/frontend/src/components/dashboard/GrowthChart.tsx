
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"

import type {
  GrowthData,
} from "@/features/dashboard/types/dashboard.types"

interface GrowthChartProps {
  data: GrowthData[]
}

export default function GrowthChart({
  data,
}: GrowthChartProps) {
  return (
    <section className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">

      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white">
          Community Growth
        </h2>

        <p className="mt-1 text-sm text-zinc-400">
          Student and mentor growth over time
        </p>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 10,
              left: -15,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient
                id="studentGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="#6366f1"
                  stopOpacity={0.35}
                />
                <stop
                  offset="95%"
                  stopColor="#6366f1"
                  stopOpacity={0}
                />
              </linearGradient>

              <linearGradient
                id="mentorGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="#10b981"
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor="#10b981"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#27272a"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              stroke="#71717a"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              yAxisId="students"
              stroke="#71717a"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              yAxisId="mentors"
              orientation="right"
              stroke="#10b981"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#18181b",
                border: "1px solid #3f3f46",
                borderRadius: "10px",
                color: "#ffffff",
              }}
              labelStyle={{ color: "#ffffff" }}
            />

            <Legend />

            <Area
              yAxisId="students"
              type="monotone"
              dataKey="students"
              name="Students"
              stroke="#818cf8"
              strokeWidth={3}
              fill="url(#studentGradient)"
            />

            <Area
              yAxisId="mentors"
              type="monotone"
              dataKey="mentors"
              name="Mentors"
              stroke="#10b981"
              strokeWidth={2}
              fill="url(#mentorGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

    </section>
  )
}
