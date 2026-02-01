import React, { useMemo, useState } from "react";
import "../styles.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function AdminReports() {
  const [range, setRange] = useState("7d");
  const [status, setStatus] = useState("all");

  // mock KPIs
  const kpis = useMemo(
    () => ({
      totalDistributions: 12,
      totalClaimed: 845,
      pendingClaims: 75,
      completionRate: 91.8,
    }),
    []
  );

  // mock chart data
  const chartData7d = useMemo(
    () => [
      { day: "Jan 21", claimed: 80, pending: 15 },
      { day: "Jan 22", claimed: 120, pending: 18 },
      { day: "Jan 23", claimed: 95, pending: 12 },
      { day: "Jan 24", claimed: 140, pending: 20 },
      { day: "Jan 25", claimed: 110, pending: 14 },
      { day: "Jan 26", claimed: 160, pending: 22 },
      { day: "Jan 27", claimed: 140, pending: 19 },
    ],
    []
  );

  const chartData30d = useMemo(
    () => [
      { day: "Week 1", claimed: 420, pending: 60 },
      { day: "Week 2", claimed: 520, pending: 70 },
      { day: "Week 3", claimed: 610, pending: 80 },
      { day: "Week 4", claimed: 480, pending: 55 },
    ],
    []
  );

  const data = range === "30d" ? chartData30d : chartData7d;

  // filter based on status dropdown
  const filtered = useMemo(() => {
    if (status === "claimed") return data.map((d) => ({ ...d, pending: 0 }));
    if (status === "pending") return data.map((d) => ({ ...d, claimed: 0 }));
    return data;
  }, [data, status]);

  return (
    <div className="repWrap">
      <div className="repTop">
        <div>
          <div className="repSub">Track distributions, claims, and completion trends.</div>
        </div>

        <div className="repTools">
          <select className="repSelect" value={range} onChange={(e) => setRange(e.target.value)}>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>

          <select className="repSelect" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All status</option>
            <option value="claimed">Claimed</option>
            <option value="pending">Pending</option>
          </select>

          <button className="repBtnGhost" type="button">Export CSV</button>
          <button className="repBtnPrimary" type="button">Export PDF</button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="repKpis">
        <div className="repKpiCard">
          <div className="repKpiLabel">Total Distributions</div>
          <div className="repKpiValue">{kpis.totalDistributions}</div>
          <div className="repKpiHint">Across selected range</div>
        </div>

        <div className="repKpiCard">
          <div className="repKpiLabel">Total Claimed</div>
          <div className="repKpiValue">{kpis.totalClaimed}</div>
          <div className="repKpiHint">Verified successful claims</div>
        </div>

        <div className="repKpiCard">
          <div className="repKpiLabel">Pending Claims</div>
          <div className="repKpiValue">{kpis.pendingClaims}</div>
          <div className="repKpiHint">Not yet claimed / queued</div>
        </div>

        <div className="repKpiCard">
          <div className="repKpiLabel">Completion Rate</div>
          <div className="repKpiValue">{kpis.completionRate}%</div>
          <div className="repKpiHint">Claimed vs target</div>
        </div>
      </div>

      {/* Chart + Recent distributions layout */}
      <div className="repGrid">
        <section className="repPanel">
          <div className="repPanelHead">
            <div>
              <div className="repPanelTitle">Claims Trend</div>
              <div className="repPanelHint">Claimed vs Pending over time</div>
            </div>
            <div className="repBadge">Range: {range.toUpperCase()}</div>
          </div>

          <div className="repChartBox">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={filtered} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="claimed" strokeWidth={3} dot={false} />
                <Line type="monotone" dataKey="pending" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="repPanel">
          <div className="repPanelHead">
            <div>
              <div className="repPanelTitle">Recent Distributions</div>
              <div className="repPanelHint">Quick view of latest activity</div>
            </div>
            <div className="repBadge">Status: {status}</div>
          </div>

          <div className="repList">
            <div className="repRow">
              <div>
                <div className="repRowTitle">Rice & Canned Goods</div>
                <div className="repRowMeta">Jan 28, 2026 • Barangay Hall</div>
              </div>
              <span className="repPill warn">0/120 claimed</span>
            </div>

            <div className="repRow">
              <div>
                <div className="repRowTitle">Hygiene Kits</div>
                <div className="repRowMeta">Jan 20, 2026 • Covered Court</div>
              </div>
              <span className="repPill ok">95/95 claimed</span>
            </div>

            <div className="repRow">
              <div>
                <div className="repRowTitle">Relief Pack A</div>
                <div className="repRowMeta">Jan 15, 2026 • Barangay Hall</div>
              </div>
              <span className="repPill ok">180/200 claimed</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
