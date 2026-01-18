import { useMemo, useState } from "react";

import "./App.css";

import { seedAssets, makePendingAsset } from "./data.js";

function badgeFor(a) {

  // return ONLY the suffix: pending / high / med / low

  if (a.pending || a.confidence === null) {

    return { cls: "pending", text: "Pending" };

  }

  const c = a.confidence;

  if (c >= 80) return { cls: "high", text: `High - ${c}%` };

  if (c >= 60) return { cls: "med", text: `Medium - ${c}%` };

  return { cls: "low", text: `Low - ${c}%` };

}

function money(n) {

  return n.toLocaleString("en-US", {

    style: "currency",

    currency: "USD",

    maximumFractionDigits: 0,

  });

}

function Topbar() {

  return (
<header className="topbar">
<div className="topbar__left">
<div className="title">AI Classification Review System</div>
<div className="subtitle">

          Human-in-the-Loop interface for reviewing and overriding AI equipment

          classifications
</div>
</div>
<div className="topbar__right">
<div className="project-pill">
<span className="dot"></span>
<span>FAM ADNOC</span>
<span className="chev">▾</span>
</div>
<button className="btn btn--dark btn--pill">Push to SAP</button>
</div>
</header>

  );

}

export default function App() {

  const [assets, setAssets] = useState([...seedAssets]);

  const [selectedId, setSelectedId] = useState(null);

  const [isClassifying, setIsClassifying] = useState(false);

  const [tab, setTab] = useState("review");

  const [q, setQ] = useState("");

  const [filter, setFilter] = useState("all");

  // NEW (as discussed)

  const [manualOverride, setManualOverride] = useState("");

  const [equalDistribution, setEqualDistribution] = useState(false);

  const pendingCount = useMemo(

    () => assets.filter((a) => a.pending || a.confidence === null).length,

    [assets]

  );

  const kpis = useMemo(() => {

    const total = assets.length;

    if (pendingCount > 0) {

      return {

        total,

        ai: { label: "Pending", sub: `${pendingCount} awaiting processing` },

        review: { label: "Pending", sub: "Will update after classification" },

        pending: { label: String(pendingCount), sub: "Awaiting processing" },

      };

    }

    const classified = assets.filter((a) => a.confidence !== null).length;

    const lowOrMed = assets.filter(

      (a) => a.confidence !== null && a.confidence < 80

    ).length;

    return {

      total,

      ai: { label: `${Math.round((classified / total) * 100)}%`, sub: `${classified} assets` },

      review: { label: `${Math.round((lowOrMed / total) * 100)}%`, sub: `${lowOrMed} assets` },

      pending: { label: "0", sub: "All processed" },

    };

  }, [assets, pendingCount]);

  const filtered = useMemo(() => {

    const qq = q.trim().toLowerCase();

    return assets.filter((a) => {

      const matchesQ =

        !qq ||

        a.name.toLowerCase().includes(qq) ||

        a.desc.toLowerCase().includes(qq);

      const b =

        a.pending || a.confidence === null

          ? "pending"

          : a.confidence >= 80

          ? "high"

          : a.confidence >= 60

          ? "medium"

          : "low";

      const matchesF = filter === "all" ? true : b === filter;

      return matchesQ && matchesF;

    });

  }, [assets, q, filter]);

  const selected = useMemo(

    () => assets.find((a) => a.id === selectedId) || null,

    [assets, selectedId]

  );

  function uploadAddTen() {

    const newOnes = Array.from({ length: 10 }, (_, i) => makePendingAsset(i));

    setAssets((prev) => [...newOnes, ...prev]); // add on top

  }

  function runClassification() {

    if (pendingCount === 0 || isClassifying) return;

    setIsClassifying(true);

    setTimeout(() => {

      setAssets((prev) =>

        prev.map((a) => {

          if (!(a.pending || a.confidence === null)) return a;

          const pick = (a.id.charCodeAt(0) + a.id.length) % 6;

          const map = [

            ["Machinery", "Pumps & Compressors", "Centrifugal Pumps", 82],

            ["Machinery", "Pumps & Compressors", "Air Compressors", 78],

            ["Instrumentation", "Sensors", "Temperature Sensors", 86],

            ["Equipment", "Pressure Vessels", "Storage Tanks", 64],

            ["Instrumentation", "Control Valves", "Pneumatic Valves", 59],

            ["Electrical", "Motors", "Induction Motors", 90],

          ];

          const [l1, l2, l3, c] = map[pick];

          return { ...a, l1, l2, l3, confidence: c, pending: false };

        })

      );

      setIsClassifying(false);

    }, 10000);

  }

  // NEW: Top 10 + approve/reject logic (as discussed)

  function top10Predictions(asset) {

    const base = [

      ["Pumps & Compressors → Centrifugal Pumps", 62],

      ["Pumps & Compressors → Air Compressors", 58],

      ["Heat Transfer Equipment → Shell & Tube Exchangers", 55],

      ["Valves → Control Valves", 53],

      ["Filtration Equipment → Particle Filters", 49],

      ["Motors → Induction Motors", 47],

      ["Pressure Vessels → Storage Tanks", 44],

      ["Sensors → Temperature Sensors", 42],

      ["Process Equipment → Mixing Tanks", 39],

      ["Valves → Safety Valves", 36],

    ];

    const tweak = asset.id.length % 5;

    return base.map(([label, pct], i) => ({

      id: `${asset.id}-p${i}`,

      label,

      pct: Math.max(25, Math.min(95, pct - tweak)),

    }));

  }

  function applyOverride(asset, label) {

    const parts = label.split("→").map((x) => x.trim());

    const next = { ...asset, pending: false };

    if (parts.length === 2) {

      next.l2 = parts[0];

      next.l3 = parts[1];

    } else {

      next.l3 = label;

    }

    next.confidence = Math.max(asset.confidence ?? 0, 85);

    return next;

  }

  function onApprove() {

    if (!selected) return;

    if (selected.pending || selected.confidence === null) return;

    const isLow = selected.confidence < 60;

    setAssets((prev) =>

      prev.map((a) => {

        if (a.id !== selected.id) return a;

        if (!isLow) {

          // Approve as-is

          return a;

        }

        // Low confidence: use selected radio OR manual input

        const picked =

          document.querySelector('input[name="top10pick"]:checked')?.value || "";

        const manual = manualOverride.trim();

        const finalLabel = manual || picked;

        return finalLabel ? applyOverride(a, finalLabel) : a;

      })

    );

    setManualOverride("");

  }

  function onReject() {

    if (!selected) return;

    if (selected.pending || selected.confidence === null) return;

    // Reject: force low so Top 10 appears

    setAssets((prev) =>

      prev.map((a) => {

        if (a.id !== selected.id) return a;

        return { ...a, confidence: 58 };

      })

    );

  }

  // NEW: allocation logic

  const totalCost = useMemo(() => {

    return assets.reduce((sum, a) => sum + (a.cost || 0), 0);

  }, [assets]);

  const allocationRows = useMemo(() => {

    const list = assets.filter((a) => !(a.pending || a.confidence === null));

    const n = list.length || 1;

    if (equalDistribution) {

      const each = totalCost / n;

      return list.map((a) => ({

        id: a.id,

        name: a.name,

        l3: a.l3,

        allocated: each,

        pct: totalCost ? (each / totalCost) * 100 : 0,

      }));

    }

    // weighted: allocated = original cost

    return list.map((a) => ({

      id: a.id,

      name: a.name,

      l3: a.l3,

      allocated: a.cost || 0,

      pct: totalCost ? ((a.cost || 0) / totalCost) * 100 : 0,

    }));

  }, [assets, totalCost, equalDistribution]);

  return (
<div className="page">
<Topbar />
<section className="actions">
<div className="actions__left">
<button className="btn btn--dark" onClick={uploadAddTen}>

            Upload Asset List
</button>
<button

            className="btn btn--light"

            onClick={runClassification}

            disabled={isClassifying || pendingCount === 0}
>
<span className="icon">▶</span>
<span>{isClassifying ? "Classifying…" : "Run Classification"}</span>
</button>
<button

            className="btn btn--light"

            onClick={() => alert("Export (prototype)")}
>
<span className="icon">⭳</span> Export Report
</button>
</div>
</section>
<section className="kpis">
<div className="kpi">
<div>
<div className="kpiLabel">Total Assets</div>
<div className="kpiValue">{kpis.total}</div>
</div>
<div className="kpiIcon">📄</div>
</div>
<div className="kpi">
<div>
<div className="kpiLabel">AI Classified</div>
<div className="kpiValue">{kpis.ai.label}</div>
<div className="kpiSmall">{kpis.ai.sub}</div>
</div>
<div className="kpiIcon">✅</div>
</div>
<div className="kpi">
<div>
<div className="kpiLabel">Manual Review Required</div>
<div className="kpiValue">{kpis.review.label}</div>
<div className="kpiSmall">{kpis.review.sub}</div>
</div>
<div className="kpiIcon">⚠️</div>
</div>
<div className="kpi">
<div>
<div className="kpiLabel">Pending Classification</div>
<div className="kpiValue">{kpis.pending.label}</div>
<div className="kpiSmall">{kpis.pending.sub}</div>
</div>
<div className="kpiIcon">🕒</div>
</div>
</section>
<section className="tabs">
<button

          className={`tab ${tab === "review" ? "tab--active" : ""}`}

          onClick={() => setTab("review")}
>

          Review & Override
</button>
<button

          className={`tab ${tab === "alloc" ? "tab--active" : ""}`}

          onClick={() => setTab("alloc")}
>

          Value Allocation
</button>
</section>

      {tab === "review" ? (
<main className="content content--active">
<div className="workspace">
<div className="leftPane">
<div className="toolbar">
<div className="searchWrap">
<div className="label">Search Assets</div>
<input

                    className="input"

                    placeholder="Search by equipment name or description..."

                    value={q}

                    onChange={(e) => setQ(e.target.value)}

                  />
</div>
<div className="filterWrap">
<div className="label">Confidence Filter</div>
<select

                    className="select"

                    value={filter}

                    onChange={(e) => setFilter(e.target.value)}
>
<option value="all">All Confidence Levels</option>
<option value="high">High (≥ 80%)</option>
<option value="medium">Medium (60–79%)</option>
<option value="low">Low (&lt; 60%)</option>
<option value="pending">Pending</option>
</select>
</div>
</div>
<div className="tableWrap">
<table className="table">
<thead>
<tr>
<th>Equipment Name</th>
<th>Description</th>
<th>L1 Classification</th>
<th>L2 Classification</th>
<th>L3 Classification</th>
<th>Confidence</th>
<th className="num">Project Cost</th>
</tr>
</thead>
<tbody>

                    {filtered.map((a) => {

                      const b = badgeFor(a);

                      const selectedRow = a.id === selectedId;

                      return (
<tr

                          key={a.id}

                          onClick={() => setSelectedId(a.id)}

                          style={

                            selectedRow ? { background: "#f7f7ff" } : undefined

                          }
>
<td>
<b>{a.name}</b>
</td>
<td>{a.desc}</td>
<td>{a.l1}</td>
<td>{a.l2}</td>
<td>{a.l3}</td>
<td>
<span className={`badge badge--${b.cls}`}>

                              {b.text}
</span>
</td>
<td className="num">{money(a.cost)}</td>
</tr>

                      );

                    })}
</tbody>
</table>
</div>
</div>
<aside className="rightPane">

              {!selected ? (
<div className="inspectorEmpty">
<div className="hintTitle">Select an asset from the table to review</div>
<div className="hintSub">Focus on items with low confidence scores</div>
</div>

              ) : (
<div className="inspectorCard">
<div className="inspectorHeader">
<div>
<div className="inspectorTitle">Asset Inspector</div>
<div className="inspectorSub">Review and override AI classification</div>
</div>
<div>
<span className={`badge badge--${badgeFor(selected).cls}`}>

                        {badgeFor(selected).text}
</span>
</div>
</div>
<div className="section">
<div className="sectionTitle">Equipment Details</div>
<div className="kv">
<div className="k">Name:</div>
<div className="v">{selected.name}</div>
<div className="k">Description:</div>
<div className="v">{selected.desc}</div>
<div className="k">Project Cost:</div>
<div className="v">{money(selected.cost)}</div>
</div>
</div>
<div className="section">
<div className="sectionTitle">Current AI Classification</div>
<div className="kv">
<div className="k">Level 1:</div>
<div className="v">{selected.l1}</div>
<div className="k">Level 2:</div>
<div className="v">{selected.l2}</div>
<div className="k">Level 3:</div>
<div className="v">{selected.l3}</div>
</div>
</div>

                  {selected &&

                    !selected.pending &&

                    selected.confidence !== null &&

                    selected.confidence < 60 && (
<div className="section">
<div className="sectionTitle">Top 10 Predictions</div>
<div className="sectionHint">

                          Select the best match or type a manual override
</div>
<div className="suggestions">

                          {top10Predictions(selected).map((s, idx) => (
<div className="suggestion" key={s.id}>
<div className="suggestionLeft">
<input

                                  className="radio"

                                  type="radio"

                                  name="top10pick"

                                  value={s.label}

                                  defaultChecked={idx === 0}

                                />
<div>
<div className="suggestionTitle">{s.label}</div>
<div className="suggestionSub">{s.pct}% match</div>
</div>
</div>
<span className="badge badge--med">Select</span>
</div>

                          ))}
<div className="manualSearch">
<div className="label">Other / Manual Search</div>
<input

                              className="input"

                              placeholder="e.g., Pumps & Compressors → Centrifugal Pumps"

                              value={manualOverride}

                              onChange={(e) => setManualOverride(e.target.value)}

                            />
</div>
</div>
</div>

                    )}
<div className="actionsRow">
<button

                      className="btn btn--dark btn--wide"

                      onClick={onApprove}

                      disabled={

                        selected.pending ||

                        selected.confidence === null ||

                        isClassifying

                      }
>

                      ✓ Approve
</button>
<button

                      className="btn btn--ghost btn--wide"

                      onClick={onReject}

                      disabled={

                        selected.pending ||

                        selected.confidence === null ||

                        isClassifying

                      }
>

                      ✕ Reject
</button>
</div>
</div>

              )}
</aside>
</div>
</main>

      ) : (
<main className="content content--active">
<div className="allocation">
<div className="allocationHeader">
<div>
<div className="allocationTitle">Value Allocation</div>
<div className="allocationSub">

                  Distribute the total project cost across classified assets
</div>
</div>
<div className="toggle">
<span className="toggleLabel">Equal Distribution</span>
<label className="switch">
<input

                    type="checkbox"

                    checked={equalDistribution}

                    onChange={(e) => setEqualDistribution(e.target.checked)}

                  />
<span className="slider"></span>
</label>
</div>
</div>
<div className="tableWrap">
<table className="table">
<thead>
<tr>
<th>Equipment Name</th>
<th>Classification (L3)</th>
<th className="num">Allocated Value ($)</th>
<th className="num">Percentage</th>
</tr>
</thead>
<tbody>

                  {allocationRows.map((r) => (
<tr key={r.id}>
<td>
<b>{r.name}</b>
</td>
<td>{r.l3}</td>
<td className="num">{money(Math.round(r.allocated))}</td>
<td className="num">{r.pct.toFixed(1)}%</td>
</tr>

                  ))}
</tbody>
</table>
</div>
<div className="allocFooter">
<div className="row">
<span>Total Project Cost</span>
<span className="money">{money(Math.round(totalCost))}</span>
</div>
<div className="row">
<span>Allocated Amount</span>
<span className="money">{money(Math.round(totalCost))}</span>
</div>
<div className="row">
<span>Remaining Balance</span>
<span className="money greenOk">{money(0)}</span>
</div>
</div>
</div>
</main>

      )}
<footer className="footerNote">

        Prototype UI (hardcoded). Classification + SAP integration can be wired later.
</footer>
</div>

  );

}
 