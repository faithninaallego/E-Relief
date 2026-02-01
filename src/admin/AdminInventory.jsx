import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles.css";
import { ChevronLeft, Plus, Search, Pencil, Trash2 } from "lucide-react";

export default function AdminInventory() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  // demo items (you can replace later with DB)
  const items = useMemo(
    () => [
      // example (remove if you want empty)
      // { id: "INV-001", name: "Rice (25kg)", category: "Food", stock: 45, min: 20 },
      // { id: "INV-002", name: "Canned Goods", category: "Food", stock: 10, min: 15 },
    ],
    []
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items.filter((i) => {
      if (!query) return true;
      return (
        i.name.toLowerCase().includes(query) ||
        i.category.toLowerCase().includes(query) ||
        i.id.toLowerCase().includes(query)
      );
    });
  }, [items, q]);

  // stats
  const stats = useMemo(() => {
    const total = items.length;

    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;

    items.forEach((i) => {
      if (i.stock <= 0) outOfStock += 1;
      else if (i.stock <= i.min) lowStock += 1;
      else inStock += 1;
    });

    return { total, inStock, lowStock, outOfStock };
  }, [items]);

  const statusLabel = (i) => {
    if (i.stock <= 0) return { t: "Out of stock", cls: "out" };
    if (i.stock <= i.min) return { t: "Low stock", cls: "low" };
    return { t: "In stock", cls: "ok" };
  };

  return (
    <div className="invWrap">
      {/* TOP ROW */}
      <div className="invTop">
        <div className="invLeft">
          <button className="invBack" type="button" onClick={() => navigate(-1)}>
            <ChevronLeft size={18} /> Back
          </button>

          <div className="invTitleBlock">
            <div className="invSub">Manage relief goods stock levels.</div>
          </div>
        </div>

        <button className="invAdd" type="button">
          <Plus size={18} /> Add Inventory Items
        </button>
      </div>

      {/* STATS */}
      <div className="invStats">
        <div className="invStatCard">
          <div className="invStatLabel">Total Items</div>
          <div className="invStatValue">{stats.total}</div>
          <div className="invStatHint">Different products</div>
        </div>

        <div className="invStatCard">
          <div className="invStatLabel">In Stock</div>
          <div className="invStatValue ok">{stats.inStock}</div>
          <div className="invStatHint ok">Adequate levels</div>
        </div>

        <div className="invStatCard">
          <div className="invStatLabel">Low Stock</div>
          <div className="invStatValue warn">{stats.lowStock}</div>
          <div className="invStatHint warn">Needs restocking</div>
        </div>

        <div className="invStatCard">
          <div className="invStatLabel">Out of Stock</div>
          <div className="invStatValue out">{stats.outOfStock}</div>
          <div className="invStatHint out">All available</div>
        </div>
      </div>

      {/* TABLE CARD */}
      <div className="invPanel">
        <div className="invSearch">
          <Search size={16} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search inventory items..."
          />
        </div>

        <div className="invTableWrap">
          <table className="invTable">
            <thead>
              <tr>
                <th>ITEM NAME</th>
                <th>CATEGORY</th>
                <th>CURRENT STOCK</th>
                <th>MIN. STOCK</th>
                <th>STATUS</th>
                <th className="invActionsHead">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="invEmpty">
                    No Items Found.
                  </td>
                </tr>
              ) : (
                filtered.map((i) => {
                  const s = statusLabel(i);
                  return (
                    <tr key={i.id}>
                      <td className="invNameCell">
                        <div className="invName">{i.name}</div>
                        <div className="invId">{i.id}</div>
                      </td>
                      <td>{i.category}</td>
                      <td>{i.stock}</td>
                      <td>{i.min}</td>
                      <td>
                        <span className={`invBadge ${s.cls}`}>{s.t}</span>
                      </td>
                      <td className="invActions">
                        <button className="invIconBtn" type="button" title="Edit">
                          <Pencil size={16} />
                        </button>
                        <button
                          className="invIconBtn danger"
                          type="button"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
