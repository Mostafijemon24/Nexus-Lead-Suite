import * as b from "react";
import * as e from "react/jsx-runtime";
import {
  CircleCheck as nlsSentIcon,
  ClipboardList as im,
  Download as Ol,
  Eye as Rt,
  FileText as Xs,
  RefreshCw as ad,
  Search as Yn,
  Trash2 as yt,
  TriangleAlert as nlsFailIcon,
  X as _t,
} from "lucide-react";
import { PageFrame, StickyFooter, confirmDialog, restFetch } from "../shared/common.js";

const nlsEmailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/* Who sent it: the first e-mail address in the entry, and the field(s) labelled as a name. */
function nlsVisitor(row) {
  const fields = (Array.isArray(row.fields) ? row.fields : []).map((f) => ({
    label: String(f.label || ""),
    value: String(f.value || "").trim(),
  }));
  const mailField = fields.find((f) => nlsEmailRe.test(f.value));
  const named = fields.filter(
    (f) => f.value && /\bname\b/i.test(f.label) && !/company|business|user|file|clinic|practice|organi[sz]ation/i.test(f.label),
  );
  const first = named.find((f) => /first|given/i.test(f.label)),
    last = named.find((f) => /last|family|sur/i.test(f.label));
  const name = first && last ? `${first.value} ${last.value}` : named.length ? named[0].value : "";
  const email = mailField ? mailField.value : "";
  return { name: name || email || "Visitor", email: name ? email : "", emailLabel: mailField ? mailField.label : "" };
}
/* "2026-12-26 10:42:00" (site time) → "Dec 26, 10:42"; the year is added when it is not the current one. */
function nlsWhen(value) {
  const m = /^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)/.exec(String(value || ""));
  if (!m) return value || "—";
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m[2]) - 1];
  const year = Number(m[1]) === new Date().getFullYear() ? "" : ` ${m[1]}`;
  return `${month} ${Number(m[3])}${year}, ${m[4]}:${m[5]}`;
}
/* Same-site links read as a path ("/book-a-visit/"); anything else keeps its host. */
function nlsPagePath(url) {
  try {
    const u = new URL(url);
    return u.host === window.location.host ? u.pathname + u.search : u.host + u.pathname;
  } catch {
    return url;
  }
}

export function nlsFormSubmissionsPage() {
  const [items, setItems] = b.useState([]);
  const [total, setTotal] = b.useState(0);
  const loadSeq = b.useRef(0);
  const [loading, setLoading] = b.useState(!0);
  const [err, setErr] = b.useState("");
  const [q, setQ] = b.useState("");
  const [qDeb, setQDeb] = b.useState("");
  const [from, setFrom] = b.useState("");
  const [to, setTo] = b.useState("");
  const [formKey, setFormKey] = b.useState("all");
  const [mail, setMail] = b.useState("all");
  const [openId, setOpenId] = b.useState(null);
  const [selected, setSelected] = b.useState({});
  const [busy, setBusy] = b.useState(!1);
  const nlsUid = b.useId();
  b.useEffect(() => {
    const t = window.setTimeout(() => setQDeb(q.trim()), 300);
    return () => window.clearTimeout(t);
  }, [q]);
  const fetchPage = b.useCallback(
    async (limit, offset) => {
      const params = new URLSearchParams();
      qDeb && params.set("search", qDeb);
      from && params.set("from", from);
      to && params.set("to", to);
      params.set("limit", String(limit));
      offset && params.set("offset", String(offset));
      const res = await restFetch("/nexulesuite_/v1/form-submissions?" + params.toString());
      const list = Array.isArray(res?.data?.items) ? res.data.items : [];
      return { list, total: Number(res?.data?.total) || list.length };
    },
    [qDeb, from, to],
  );
  const load = b.useCallback(async () => {
    // A slow answer to an earlier search must not replace the newer one.
    const seq = ++loadSeq.current;
    (setLoading(!0), setErr(""));
    try {
      const page = await fetchPage(500, 0);
      if (seq !== loadSeq.current) return;
      (setItems(page.list), setTotal(page.total));
    } catch (e) {
      if (seq !== loadSeq.current) return;
      (setErr((e && e.message) || "Could not load submissions."), setItems([]), setTotal(0));
    } finally {
      seq === loadSeq.current && setLoading(!1);
    }
  }, [fetchPage]);
  b.useEffect(() => {
    load();
  }, [load]);
  const formOptions = b.useMemo(() => {
    const map = new Map();
    items.forEach((r) => {
      if (r.formKey) map.set(r.formKey, r.formName || r.formKey);
    });
    return Array.from(map.entries()).sort((a, c) => String(a[1]).localeCompare(String(c[1])));
  }, [items]);
  const matches = b.useCallback(
    (r) => {
      if (formKey !== "all" && r.formKey !== formKey) return !1;
      if (mail === "sent" && r.mailSent !== !0) return !1;
      if (mail === "failed" && r.mailSent !== !1) return !1;
      if (mail === "unknown" && r.mailSent != null) return !1;
      return !0;
    },
    [formKey, mail],
  );
  const rows = b.useMemo(() => items.filter(matches), [items, matches]);
  const stats = b.useMemo(() => {
    let sent = 0,
      failed = 0;
    const forms = new Set();
    rows.forEach((r) => {
      (r.mailSent === !0 && sent++, r.mailSent === !1 && failed++, r.formKey && forms.add(r.formKey));
    });
    return {
      total: rows.length,
      sent,
      failed,
      forms: forms.size,
    };
  }, [rows]);
  // Only rows on screen: a tick on a row that a filter hides now must not delete it.
  const selectedIds = b.useMemo(() => rows.filter((r) => selected[r.id]).map((r) => Number(r.id)), [rows, selected]);
  const allChecked = rows.length > 0 && rows.every((r) => selected[r.id]);
  const toggleAll = () => {
    if (allChecked) {
      setSelected({});
      return;
    }
    const n = {};
    rows.forEach((r) => {
      n[r.id] = !0;
    });
    setSelected(n);
  };
  const toggleOne = (id) =>
    setSelected((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  const exportCsv = async () => {
    let all = rows;
    // The screen holds the newest rows only; the file holds every row that matches.
    if (total > items.length) {
      (setBusy(!0), setErr(""));
      try {
        const seen = new Map();
        for (let offset = 0; ; offset += 1000) {
          const page = await fetchPage(1000, offset);
          page.list.forEach((r) => seen.set(r.id, r));
          if (page.list.length < 1000) break;
        }
        all = Array.from(seen.values()).filter(matches);
      } catch (e) {
        setErr("The CSV was not created: " + ((e && e.message) || "the submissions could not be loaded."));
        return;
      } finally {
        setBusy(!1);
      }
    }
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const headers = ["ID", "Date", "Form", "Form Key", "Page", "Email Status", "Fields"];
    const lines = [headers.join(",")];
    all.forEach((r) => {
      const fields = (Array.isArray(r.fields) ? r.fields : []).map((f) => `${f.label}: ${f.value}`).join(" | ");
      const st = r.mailSent === !0 ? "Sent" : r.mailSent === !1 ? "Failed" : "";
      lines.push([r.id, r.submittedAt, r.formName, r.formKey, r.pageUrl, st, fields].map(esc).join(","));
    });
    // The mark at the start tells Excel the file is UTF-8, so names keep their letters.
    const blob = new Blob(["\ufeff" + lines.join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob),
      a = document.createElement("a");
    ((a.href = url),
      (a.download = "form-submissions.csv"),
      document.body.appendChild(a),
      a.click(),
      a.remove(),
      URL.revokeObjectURL(url));
  };
  const detailRef = b.useRef(null);
  const focusView = (id) =>
    window.requestAnimationFrame(() => {
      const el = document.getElementById(nlsUid + "view-" + id) || document.getElementById(nlsUid + "list");
      el && el.focus();
    });
  const closeDetail = () => {
    const id = openId;
    (setOpenId(null), focusView(id));
  };
  // On a narrow screen the details stand below the list, out of sight.
  b.useEffect(() => {
    const el = openId && detailRef.current;
    el && (el.scrollIntoView({ block: "nearest" }), el.focus({ preventScroll: !0 }));
  }, [openId]);
  const deleteIds = async (ids) => {
    if (
      !ids.length ||
      !(await confirmDialog({
        title: ids.length > 1 ? `Delete ${ids.length} submissions?` : "Delete this submission?",
        message: "It is removed from this site for good. This cannot be undone.",
      }))
    )
      return;
    const gone = ids.map(Number),
      isGone = (r) => gone.includes(Number(r.id)),
      at = rows.findIndex(isGone),
      next = rows.slice(at).find((r) => !isGone(r)) || rows.slice(0, at).reverse().find((r) => !isGone(r));
    (setBusy(!0), setErr(""));
    try {
      await restFetch("/nexulesuite_/v1/form-submissions/delete", {
        method: "POST",
        body: JSON.stringify({
          ids,
        }),
      });
      (setSelected({}), setOpenId(null), await load());
      focusView(next ? next.id : "");
    } catch (e) {
      setErr((e && e.message) || "Delete failed.");
    } finally {
      setBusy(!1);
    }
  };
  const openRow = rows.find((r) => r.id === openId) || null;
  const stat = ({ icon, label, value, tone }) =>
    e.jsxs("div", {
      className: ["nls-stat", tone || ""].filter(Boolean).join(" "),
      children: [
        e.jsxs("div", { className: "nls-stat__label", children: [e.jsx(icon, { "aria-hidden": "true" }), label] }),
        e.jsx("div", { className: "nls-stat__value", children: value }),
      ],
    });
  const field = (id, label, grow, control) =>
    e.jsxs("div", {
      className: "nls-field nls-sub-filters__field" + (grow ? " nls-sub-filters__field--wide" : ""),
      children: [
        e.jsx("label", { className: "nls-field__label", htmlFor: nlsUid + id, children: label }),
        control(nlsUid + id),
      ],
    });
  const mailBadge = (v) =>
    v === !0
      ? e.jsx("span", { className: "nls-badge nls-badge--success", children: "Sent" })
      : v === !1
        ? e.jsx("span", { className: "nls-badge nls-badge--danger", children: "Failed" })
        : e.jsx("span", { className: "nls-badge nls-badge--muted", children: "—" });
  const openVisitor = openRow ? nlsVisitor(openRow) : null;
  const openFields = openRow && Array.isArray(openRow.fields) ? openRow.fields : [];
  const fileLinks = (f) => {
    const files = (Array.isArray(openRow.files) ? openRow.files : []).filter((x) => x.label === f.label);
    return files.length
      ? files.map((x, i) =>
          e.jsxs(
            "div",
            {
              children: [
                x.url ? e.jsx("a", { href: x.url, className: "nls-sub-dl__link", children: x.name }) : x.name,
                x.url ? ` (${x.size})` : " (file no longer available)",
              ],
            },
            i,
          ),
        )
      : null;
  };
  const detail = (key, label, value) =>
    e.jsxs("div", { children: [e.jsx("dt", { children: label }), e.jsx("dd", { children: value })] }, key);
  return e.jsxs(PageFrame, {
    title: "Form Submissions",
    subtitle: "Everything visitors sent through your forms",
    icon: e.jsx(im, { size: 20 }),
    footer: e.jsx(StickyFooter, {}),
    headerRight: e.jsxs(e.Fragment, {
      children: [
        e.jsxs("button", {
          type: "button",
          disabled: loading || busy,
          onClick: () => load(),
          className: "nls-btn nls-btn--secondary",
          children: [e.jsx(ad, { "aria-hidden": "true", className: loading ? "animate-spin" : "" }), "Refresh"],
        }),
        e.jsxs("button", {
          type: "button",
          disabled: !rows.length || busy,
          onClick: exportCsv,
          className: "nls-btn nls-btn--primary",
          children: [e.jsx(Ol, { "aria-hidden": "true" }), "Export CSV"],
        }),
      ],
    }),
    children: e.jsxs("div", {
      className: "nls-submissions-report nls-stack nls-stack--tight",
      children: [
        e.jsxs("div", {
          className: "nls-stats",
          children: [
            stat({ icon: im, label: "Total shown", value: stats.total }),
            stat({ icon: nlsSentIcon, label: "Email sent", value: stats.sent }),
            stat({
              icon: nlsFailIcon,
              label: "Email failed",
              value: stats.failed,
              tone: stats.failed ? "nls-stat--danger" : "",
            }),
            stat({ icon: Xs, label: "Forms", value: stats.forms }),
          ],
        }),
        total > items.length
          ? e.jsx("div", {
              className: "nls-notice nls-notice--info",
              role: "status",
              children: `Showing the newest ${items.length} of ${total} submissions. Use the search and dates to find older ones; the CSV export includes all of them.`,
            })
          : null,
        e.jsxs("div", {
          className: "nls-sub-filters",
          role: "search",
          "aria-label": "Submission filters",
          children: [
            field("-q", "Search", !0, (id) =>
              e.jsxs("span", {
                className: "nls-input-icon",
                children: [
                  e.jsx(Yn, { "aria-hidden": "true" }),
                  e.jsx("input", {
                    id,
                    type: "search",
                    value: q,
                    onChange: (ev) => setQ(ev.target.value),
                    placeholder: "Name, email or page",
                  }),
                ],
              }),
            ),
            field("-form", "Form", !1, (id) =>
              e.jsxs("select", {
                id,
                value: formKey,
                onChange: (ev) => setFormKey(ev.target.value),
                children: [
                  e.jsx("option", { value: "all", children: "All forms" }),
                  formOptions.map(([k, n]) => e.jsx("option", { value: k, children: n }, k)),
                ],
              }),
            ),
            field("-mail", "Email status", !1, (id) =>
              e.jsxs("select", {
                id,
                value: mail,
                onChange: (ev) => setMail(ev.target.value),
                children: [
                  e.jsx("option", { value: "all", children: "All" }),
                  e.jsx("option", { value: "sent", children: "Sent" }),
                  e.jsx("option", { value: "failed", children: "Failed" }),
                  e.jsx("option", { value: "unknown", children: "Unknown" }),
                ],
              }),
            ),
            field("-from", "From", !1, (id) =>
              e.jsx("input", { id, type: "date", value: from, max: to || void 0, onChange: (ev) => setFrom(ev.target.value) }),
            ),
            field("-to", "To", !1, (id) =>
              e.jsx("input", { id, type: "date", value: to, min: from || void 0, onChange: (ev) => setTo(ev.target.value) }),
            ),
          ],
        }),
        selectedIds.length
          ? e.jsxs("div", {
              className: "nls-notice nls-notice--info nls-sub-bulk",
              role: "status",
              children: [
                e.jsx("strong", { children: `${selectedIds.length} selected` }),
                e.jsxs("button", {
                  type: "button",
                  disabled: busy,
                  onClick: () => deleteIds(selectedIds),
                  className: "nls-btn nls-btn--danger",
                  children: [e.jsx(yt, { "aria-hidden": "true" }), "Delete selected"],
                }),
              ],
            })
          : null,
        err ? e.jsx("div", { className: "nls-notice nls-notice--danger", role: "alert", children: err }) : null,
        e.jsxs("div", {
          className: "nls-sub-layout" + (openRow ? " has-detail" : ""),
          children: [
            e.jsxs("div", {
              id: nlsUid + "list",
              tabIndex: -1,
              className: "nls-table-wrap nls-sub-table-wrap",
              children: [
                loading ? e.jsx("div", { className: "nls-empty-inline", children: "Loading submissions…" }) : null,
                !loading && rows.length === 0
                  ? e.jsxs("div", {
                      className: "nls-empty-inline nls-sub-empty",
                      children: [
                        e.jsx("p", { className: "nls-sub-empty__title", children: "No submissions match" }),
                        e.jsx("p", { children: "Try clearing filters or submit a form on the site." }),
                      ],
                    })
                  : null,
                rows.length
                  ? e.jsxs("table", {
                      className: "nls-table nls-sub-table",
                      children: [
                        e.jsx("thead", {
                          children: e.jsxs("tr", {
                            children: [
                              e.jsx("th", {
                                scope: "col",
                                className: "nls-sub-table__check",
                                children: e.jsx("input", {
                                  type: "checkbox",
                                  checked: allChecked,
                                  onChange: toggleAll,
                                  "aria-label": "Select all",
                                }),
                              }),
                              e.jsx("th", { scope: "col", children: "Visitor" }),
                              e.jsx("th", { scope: "col", children: "Form" }),
                              e.jsx("th", { scope: "col", children: "Email" }),
                              e.jsx("th", { scope: "col", children: "Date" }),
                              e.jsx("th", { scope: "col", children: "Details" }),
                            ],
                          }),
                        }),
                        e.jsx("tbody", {
                          children: rows.map((r) => {
                            const who = nlsVisitor(r);
                            const active = openId === r.id;
                            return e.jsxs(
                              "tr",
                              {
                                className: active ? "is-active" : "",
                                children: [
                                  e.jsx("td", {
                                    className: "nls-sub-table__check",
                                    children: e.jsx("input", {
                                      type: "checkbox",
                                      checked: !!selected[r.id],
                                      onChange: () => toggleOne(r.id),
                                      "aria-label": `Select ${who.name}`,
                                    }),
                                  }),
                                  e.jsxs("th", {
                                    scope: "row",
                                    className: "nls-sub-table__who",
                                    children: [
                                      who.name,
                                      who.email ? e.jsx("span", { children: who.email }) : null,
                                    ],
                                  }),
                                  e.jsx("td", { children: r.formName || r.formKey || "—" }),
                                  e.jsx("td", { children: mailBadge(r.mailSent) }),
                                  e.jsx("td", {
                                    className: "nls-sub-table__date",
                                    title: r.submittedAt || void 0,
                                    children: nlsWhen(r.submittedAt),
                                  }),
                                  e.jsx("td", {
                                    children: e.jsxs("button", {
                                      type: "button",
                                      id: nlsUid + "view-" + r.id,
                                      onClick: () => setOpenId(active ? null : r.id),
                                      className: "nls-btn nls-btn--ghost",
                                      "aria-pressed": active,
                                      "aria-label": `View ${who.name}`,
                                      children: [e.jsx(Rt, { "aria-hidden": "true" }), "View"],
                                    }),
                                  }),
                                ],
                              },
                              r.id,
                            );
                          }),
                        }),
                      ],
                    })
                  : null,
              ],
            }),
            openRow
              ? e.jsxs("aside", {
                  ref: detailRef,
                  tabIndex: -1,
                  className: "nls-card nls-sub-detail",
                  "aria-labelledby": "nls-sub-detail-title",
                  children: [
                    e.jsxs("div", {
                      className: "nls-card__header",
                      children: [
                        e.jsxs("div", {
                          className: "min-w-0",
                          children: [
                            e.jsx("h3", {
                              id: "nls-sub-detail-title",
                              className: "nls-card__title",
                              children: openVisitor.name,
                            }),
                            e.jsx("p", {
                              className: "nls-card__desc",
                              children: openRow.formName || openRow.formKey || "—",
                            }),
                          ],
                        }),
                        e.jsx("button", {
                          type: "button",
                          className: "nls-icon-btn",
                          "aria-label": "Close details",
                          onClick: closeDetail,
                          children: e.jsx(_t, { "aria-hidden": "true" }),
                        }),
                      ],
                    }),
                    e.jsxs("dl", {
                      className: "nls-sub-dl",
                      children: [
                        openFields.length
                          ? openFields.map((f, idx) => detail("f" + idx, f.label || "Field", fileLinks(f) || f.value || "—"))
                          : detail("none", "Fields", "No fields"),
                        openRow.pageUrl
                          ? detail(
                              "page",
                              "Page",
                              e.jsx("a", {
                                href: openRow.pageUrl,
                                target: "_blank",
                                rel: "noopener noreferrer",
                                className: "nls-sub-dl__link",
                                title: openRow.pageUrl,
                                children: nlsPagePath(openRow.pageUrl),
                              }),
                            )
                          : null,
                        detail("when", "Date", openRow.submittedAt || "—"),
                        detail("mail", "Email status", mailBadge(openRow.mailSent)),
                      ],
                    }),
                    e.jsx("div", {
                      className: "nls-card__footer",
                      children: e.jsxs("button", {
                        type: "button",
                        disabled: busy,
                        onClick: () => deleteIds([openRow.id]),
                        className: "nls-btn nls-btn--danger",
                        children: [e.jsx(yt, { "aria-hidden": "true" }), "Delete"],
                      }),
                    }),
                  ],
                })
              : null,
          ],
        }),
        e.jsx("p", {
          className: "nls-muted nls-text-xs",
          children: `Showing ${rows.length} of ${items.length} loaded submission(s). Entries older than the retention window are removed automatically.`,
        }),
      ],
    }),
  });
}
