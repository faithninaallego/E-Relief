import React, { useEffect, useMemo, useState } from "react";
import "../styles.css";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend,
} from "recharts";
import {
  collection, onSnapshot, query, orderBy,
} from "firebase/firestore";
import { db } from "../firebase";

const formatDateShort = (ts) => {
  try {
    if (!ts) return "—";
    const d = ts?.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString(undefined, {
      month: "short", day: "2-digit", year: "numeric",
    });
  } catch { return "—"; }
};

export default function AdminReports() {
  const [range, setRange] = useState("7d");
  const [statusFilter, setStatusFilter] = useState("all");
  const [distributions, setDistributions] = useState([]);
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Load distributions from Firestore
  useEffect(() => {
    const qy = query(collection(db, "distributions"), orderBy("date", "desc"));
    const unsub = onSnapshot(qy, (snap) => {
      setDistributions(snap.docs.map((d) => {
        const data = d.data() || {};
        return {
          docId: d.id,
          title: data.title || "Distribution",
          location: data.location || "—",
          status: String(data.status || "scheduled").toLowerCase(),
          dateTs: data.date || null,
          claimed: Number(data.claimed ?? 0),
          total: Number(data.total ?? 0),
        };
      }));
      setLoading(false);
    }, (err) => { console.error(err); setLoading(false); });
    return () => unsub();
  }, []);

  // ✅ Load residents to get pending count
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "residents"), (snap) => {
      setResidents(snap.docs.map((d) => ({ status: d.data()?.status || "pending" })));
    });
    return () => unsub();
  }, []);

  // ✅ KPIs from real Firestore data
  const kpis = useMemo(() => {
    const totalDistributions = distributions.length;
    const totalClaimed = distributions.reduce((sum, d) => sum + d.claimed, 0);
    const totalTarget = distributions.reduce((sum, d) => sum + d.total, 0);
    const pendingClaims = totalTarget - totalClaimed;
    const completionRate = totalTarget > 0
      ? ((totalClaimed / totalTarget) * 100).toFixed(1)
      : "0.0";

    return { totalDistributions, totalClaimed, pendingClaims, completionRate };
  }, [distributions]);

  // ✅ Filter distributions by date range
  const rangeFiltered = useMemo(() => {
    const now = new Date();
    const days = range === "30d" ? 30 : 7;
    const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    return distributions.filter((d) => {
      if (!d.dateTs) return false;
      const date = d.dateTs?.toDate ? d.dateTs.toDate() : new Date(d.dateTs);
      return date >= cutoff;
    });
  }, [distributions, range]);

  // ✅ Filter by status
  const statusFiltered = useMemo(() => {
    if (statusFilter === "all") return rangeFiltered;
    return rangeFiltered.filter((d) => d.status === statusFilter);
  }, [rangeFiltered, statusFilter]);

  // ✅ Build chart data from real distributions
  const chartData = useMemo(() => {
    return statusFiltered.map((d) => ({
      day: formatDateShort(d.dateTs),
      claimed: statusFilter === "pending" ? 0 : d.claimed,
      pending: statusFilter === "claimed" ? 0 : d.total - d.claimed,
    })).reverse();
  }, [statusFiltered, statusFilter]);

  // ✅ Export CSV
  const exportCSV = () => {
    const headers = ["Title", "Location", "Date", "Claimed", "Total", "Status"];
    const rows = distributions.map((d) => [
      d.title,
      d.location,
      formatDateShort(d.dateTs),
      d.claimed,
      d.total,
      d.status,
    ]);

    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `distributions-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ✅ Export PDF (print)
  const exportPDF = () => window.print();

  const pillClass = (claimed, total) => {
    if (claimed >= total && total > 0) return "ok";
    if (claimed === 0) return "warn";
    return "warn";
  };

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

          <select className="repSelect" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All status</option>
            <option value="scheduled">Scheduled</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </select>

          {/* ✅ Working export buttons */}
          <button className="repBtnGhost" type="button" onClick={exportCSV}>
            Export CSV
          </button>
          <button className="repBtnPrimary" type="button" onClick={exportPDF}>
            Export PDF
          </button>
        </div>
      </div>

      {/* ✅ KPI cards - real data */}
      <div className="repKpis">
        <div className="repKpiCard">
          <div className="repKpiLabel">Total Distributions</div>
          <div className="repKpiValue">{kpis.totalDistributions}</div>
          <div className="repKpiHint">Across selected range</div>
        </div>
        <div className="repKpiCard">
          <div className="repKpiLabel">Total Claimed</div>
          <div className="repKpiValue" style={{ color: "#f97316" }}>{kpis.totalClaimed}</div>
          <div className="repKpiHint">Verified successful claims</div>
        </div>
        <div className="repKpiCard">
          <div className="repKpiLabel">Pending Claims</div>
          <div className="repKpiValue" style={{ color: "#f97316" }}>
            {kpis.pendingClaims < 0 ? 0 : kpis.pendingClaims}
          </div>
          <div className="repKpiHint">Not yet claimed / queued</div>
        </div>
        <div className="repKpiCard">
          <div className="repKpiLabel">Completion Rate</div>
          <div className="repKpiValue" style={{ color: "#f97316" }}>{kpis.completionRate}%</div>
          <div className="repKpiHint">Claimed vs target</div>
        </div>
      </div>

      {/* Chart + Recent Distributions */}
      <div className="repGrid">
        {/* ✅ Chart - real data */}
        <section className="repPanel">
          <div className="repPanelHead">
            <div>
              <div className="repPanelTitle">Claims Trend</div>
              <div className="repPanelHint">Claimed vs Pending over time</div>
            </div>
            <div className="repBadge">Range: {range.toUpperCase()}</div>
          </div>

          <div className="repChartBox">
            {loading ? (
              <div style={{ textAlign: "center", padding: 40, opacity: 0.5 }}>
                Loading chart...
              </div>
            ) : chartData.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40, opacity: 0.5 }}>
                No distribution data for this range.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={chartData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone" dataKey="claimed"
                    stroke="#f97316" strokeWidth={3} dot={false}
                    name="Claimed"
                  />
                  <Line
                    type="monotone" dataKey="pending"
                    stroke="#94a3b8" strokeWidth={3} dot={false}
                    name="Pending"
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* ✅ Recent Distributions - real data */}
        <section className="repPanel">
          <div className="repPanelHead">
            <div>
              <div className="repPanelTitle">Recent Distributions</div>
              <div className="repPanelHint">Quick view of latest activity</div>
            </div>
            <div className="repBadge">Status: {statusFilter}</div>
          </div>

          <div className="repList">
            {loading ? (
              <div style={{ padding: 20, opacity: 0.5 }}>Loading...</div>
            ) : statusFiltered.length === 0 ? (
              <div style={{ padding: 20, opacity: 0.5 }}>No distributions found.</div>
            ) : (
              statusFiltered.slice(0, 6).map((d) => (
                <div className="repRow" key={d.docId}>
                  <div>
                    <div className="repRowTitle">{d.title}</div>
                    <div className="repRowMeta">
                      {formatDateShort(d.dateTs)} • {d.location}
                    </div>
                  </div>
                  <span className={`repPill ${pillClass(d.claimed, d.total)}`}>
                    {d.claimed}/{d.total} claimed
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}