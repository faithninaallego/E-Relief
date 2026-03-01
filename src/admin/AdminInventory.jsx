import React, { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../styles.css";
import { ChevronLeft, Plus, Search, Pencil, Trash2, X, MoreVertical, Package } from "lucide-react";

import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase";

// ✅ Action dropdown per row
function ActionMenu({ onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const action = (fn) => { setOpen(false); fn(); };

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        className="invIconBtn"
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Actions"
      >
        <MoreVertical size={16} />
      </button>

      {open && (
        <div style={{
          position: "absolute", right: 0, top: "110%",
          background: "#fff", border: "1px solid #e5e7eb",
          borderRadius: 10, boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
          zIndex: 100, minWidth: 140, overflow: "hidden",
        }}>
          <button type="button" onClick={() => action(onEdit)} style={menuStyle(false)}>
            <Pencil size={14} /> Edit
          </button>
          <div style={{ height: 1, background: "#f0f0f0" }} />
          <button type="button" onClick={() => action(onDelete)} style={menuStyle(true)}>
            <Trash2 size={14} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

const menuStyle = (isDanger) => ({
  display: "flex", alignItems: "center", gap: 8,
  width: "100%", padding: "9px 16px",
  background: "none", border: "none", cursor: "pointer",
  fontSize: 13, color: isDanger ? "#dc2626" : "#1a1a2e",
  textAlign: "left", fontWeight: isDanger ? 600 : 400,
});

const statusLabel = (stock, min) => {
  if (stock <= 0) return { t: "Out of stock", cls: "out" };
  if (stock <= min) return { t: "Low stock", cls: "low" };
  return { t: "In stock", cls: "ok" };
};

export default function AdminInventory() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ADD MODAL
  const [openAdd, setOpenAdd] = useState(false);
  const closeAdd = () => setOpenAdd(false);

  // EDIT MODAL
  const [openEdit, setOpenEdit] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // FORM STATE (shared for add/edit)
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("Food");
  const [unit, setUnit] = useState("pcs");
  const [stock, setStock] = useState("");
  const [minStock, setMinStock] = useState("");
  const [expiry, setExpiry] = useState("");
  const [notes, setNotes] = useState("");

  const resetForm = () => {
    setItemName(""); setCategory("Food"); setUnit("pcs");
    setStock(""); setMinStock(""); setExpiry(""); setNotes("");
  };

  // ✅ Load from Firestore real-time
  useEffect(() => {
    setLoading(true);
    const qy = query(collection(db, "inventory"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(qy, (snap) => {
      setRows(snap.docs.map((d) => {
        const data = d.data() || {};
        return {
          docId: d.id,
          id: data.itemId || d.id,
          name: data.name || "—",
          category: data.category || "—",
          unit: data.unit || "pcs",
          stock: Number(data.stock ?? 0),
          min: Number(data.minStock ?? 0),
          expiry: data.expiry || "",
          notes: data.notes || "",
        };
      }));
      setLoading(false);
    }, (err) => {
      console.error(err);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rows.filter((i) => !query ? true : (
      i.name.toLowerCase().includes(query) ||
      i.category.toLowerCase().includes(query) ||
      i.id.toLowerCase().includes(query)
    ));
  }, [rows, q]);

  const stats = useMemo(() => {
    let inStock = 0, lowStock = 0, outOfStock = 0;
    rows.forEach((i) => {
      if (i.stock <= 0) outOfStock += 1;
      else if (i.stock <= i.min) lowStock += 1;
      else inStock += 1;
    });
    return { total: rows.length, inStock, lowStock, outOfStock };
  }, [rows]);

  // ✅ Add item to Firestore
  const submitAdd = async (e) => {
    e.preventDefault();
    if (!itemName.trim()) return alert("Enter item name.");
    if (Number(stock) < 0) return alert("Stock must be 0 or higher.");
    if (Number(minStock) < 0) return alert("Min stock must be 0 or higher.");

    const itemId = `INV-${Date.now().toString().slice(-6)}`;

    try {
      setSaving(true);
      await setDoc(doc(db, "inventory", itemId), {
        itemId,
        name: itemName.trim(),
        category,
        unit,
        stock: Number(stock),
        minStock: Number(minStock),
        expiry: expiry || "",
        notes: notes.trim(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      closeAdd();
      resetForm();
    } catch (err) {
      console.error(err);
      alert("Failed to add item.");
    } finally {
      setSaving(false);
    }
  };

  // ✅ Open edit modal prefilled
  const openEditModal = (item) => {
    setEditingItem(item);
    setItemName(item.name);
    setCategory(item.category);
    setUnit(item.unit);
    setStock(String(item.stock));
    setMinStock(String(item.min));
    setExpiry(item.expiry);
    setNotes(item.notes);
    setOpenEdit(true);
  };

  const closeEdit = () => {
    setOpenEdit(false);
    setEditingItem(null);
    resetForm();
  };

  // ✅ Update item in Firestore
  const submitEdit = async (e) => {
    e.preventDefault();
    if (!itemName.trim()) return alert("Enter item name.");
    if (Number(stock) < 0) return alert("Stock must be 0 or higher.");
    if (Number(minStock) < 0) return alert("Min stock must be 0 or higher.");

    try {
      setSaving(true);
      await setDoc(doc(db, "inventory", editingItem.docId), {
        name: itemName.trim(),
        category,
        unit,
        stock: Number(stock),
        minStock: Number(minStock),
        expiry: expiry || "",
        notes: notes.trim(),
        updatedAt: serverTimestamp(),
      }, { merge: true });
      closeEdit();
    } catch (err) {
      console.error(err);
      alert("Failed to update item.");
    } finally {
      setSaving(false);
    }
  };

  // ✅ Delete item from Firestore
  const deleteItem = async (docId) => {
    if (!window.confirm("Delete this inventory item?")) return;
    try {
      await deleteDoc(doc(db, "inventory", docId));
    } catch (err) {
      console.error(err);
      alert("Failed to delete item.");
    }
  };

  // Shared modal form fields
  const FormFields = () => (
    <div className="modalGrid">
      <label className="mField">
        <span className="mLabel">Item Name *</span>
        <input className="mInput" value={itemName} onChange={(e) => setItemName(e.target.value)} placeholder="e.g., Rice (5kg)" />
      </label>
      <label className="mField">
        <span className="mLabel">Category *</span>
        <select className="mInput" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="Food">Food</option>
          <option value="Hygiene">Hygiene</option>
          <option value="Medical">Medical</option>
          <option value="Clothing">Clothing</option>
          <option value="Other">Other</option>
        </select>
      </label>
      <div className="mRow2">
        <label className="mField">
          <span className="mLabel">Current Stock *</span>
          <input type="number" min="0" className="mInput" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="0" />
        </label>
        <label className="mField">
          <span className="mLabel">Min. Stock *</span>
          <input type="number" min="0" className="mInput" value={minStock} onChange={(e) => setMinStock(e.target.value)} placeholder="10" />
        </label>
      </div>
      <div className="mRow2">
        <label className="mField">
          <span className="mLabel">Unit *</span>
          <select className="mInput" value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option value="pcs">pcs</option>
            <option value="packs">packs</option>
            <option value="boxes">boxes</option>
            <option value="sacks">sacks</option>
            <option value="kg">kg</option>
            <option value="liters">liters</option>
          </select>
        </label>
        <label className="mField">
          <span className="mLabel">Expiry Date (optional)</span>
          <input type="date" className="mInput" value={expiry} onChange={(e) => setExpiry(e.target.value)} />
        </label>
      </div>
      <label className="mField mFull">
        <span className="mLabel">Notes (optional)</span>
        <textarea className="mTextarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g., donated batch, supplier, etc." />
      </label>
    </div>
  );

  /* ── Shared dark navy modal header ── */
  const ModalHeader = ({ title, subtitle, onClose }) => (
    <div className="modalHead" style={{
      background: "#1e293b",
      borderRadius: "12px 12px 0 0",
      padding: "18px 22px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: "rgba(255,255,255,0.12)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#f59e0b",
        }}>
          <Package size={20} />
        </div>
        <div>
          <div className="modalTitle" style={{ color: "#fff", fontSize: 16, fontWeight: 700 }}>{title}</div>
          <div className="modalSub" style={{ color: "rgba(255,255,255,0.55)", fontSize: 13 }}>{subtitle}</div>
        </div>
      </div>
      <button
        className="modalX"
        type="button"
        onClick={onClose}
        style={{
          color: "rgba(255,255,255,0.6)",
          background: "rgba(255,255,255,0.10)",
          border: "none", borderRadius: 8,
          width: 32, height: 32,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", fontSize: 16,
        }}
      >
        <X size={16} />
      </button>
    </div>
  );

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
        <button className="invAdd" type="button" onClick={() => { resetForm(); setOpenAdd(true); }}>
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

      {/* TABLE */}
      <div className="invPanel">
        <div className="invSearch">
          <Search size={16} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search inventory items..." />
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
              {loading ? (
                <tr><td colSpan={6} className="invEmpty">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="invEmpty">No Items Found.</td></tr>
              ) : (
                filtered.map((i) => {
                  const s = statusLabel(i.stock, i.min);
                  return (
                    <tr key={i.docId}>
                      <td className="invNameCell">
                        <div className="invName">{i.name}</div>
                        <div className="invId">{i.id} • {i.unit}</div>
                        {i.expiry && (
                          <div className="invId" style={{ color: "#f59e0b" }}>
                            Exp: {i.expiry}
                          </div>
                        )}
                      </td>
                      <td>{i.category}</td>
                      <td><b>{i.stock}</b> {i.unit}</td>
                      <td>{i.min} {i.unit}</td>
                      <td><span className={`invBadge ${s.cls}`}>{s.t}</span></td>
                      <td className="invActions">
                        <ActionMenu
                          onEdit={() => openEditModal(i)}
                          onDelete={() => deleteItem(i.docId)}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD MODAL */}
      {openAdd && (
        <>
          <div className="modalBackdrop" onClick={closeAdd} />
          <div className="modalWrap" role="dialog" aria-modal="true">
            <div className="modalCard" style={{ padding: 0, overflow: "hidden" }}>
              <ModalHeader
                title="Add Inventory Item"
                subtitle="Add a new relief goods item to your stock list."
                onClose={closeAdd}
              />
              <form className="modalBody" onSubmit={submitAdd}>
                <FormFields />
                <div className="modalFoot">
                  <button type="button" className="modalGhost" onClick={closeAdd} disabled={saving}>Cancel</button>
                  <button type="submit" className="modalPrimary" disabled={saving}>
                    {saving ? "Saving..." : "Add Item"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}

      {/* EDIT MODAL */}
      {openEdit && editingItem && (
        <>
          <div className="modalBackdrop" onClick={closeEdit} />
          <div className="modalWrap" role="dialog" aria-modal="true">
            <div className="modalCard" style={{ padding: 0, overflow: "hidden" }}>
              <ModalHeader
                title="Edit Inventory Item"
                subtitle={editingItem.id}
                onClose={closeEdit}
              />
              <form className="modalBody" onSubmit={submitEdit}>
                <FormFields />
                <div className="modalFoot">
                  <button type="button" className="modalGhost" onClick={closeEdit} disabled={saving}>Cancel</button>
                  <button type="submit" className="modalPrimary" disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}