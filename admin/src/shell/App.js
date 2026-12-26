import mi from "react";
import * as b from "react";
import * as e from "react/jsx-runtime";
import * as Kh from "react-dom/client";
import {
  AdminErrorBoundary,
  AdminHeader,
  AdminSidebar,
  ConfirmHost,
  DEFAULT_ROUTE,
  Em,
  NAV_GROUPS,
  Ti,
  Tm,
  confirmLeave,
  forgetRevisions,
  nlsNavLeaves,
} from "../shared/common.js";
import { ActivitiesPage } from "../pages/ActivitiesPage.js";
import { FormBuilderPage } from "../pages/FormBuilderPage.js";
import { nlsFormTemplatesPage } from "../pages/FormTemplatesPage.js";
import { nlsFormSubmissionsPage } from "../pages/FormSubmissionsPage.js";
import { PopupsPage } from "../pages/PopupsPage.js";
import { MenuItemsPage } from "../pages/MenuItemsPage.js";
import { EmailsPage } from "../pages/EmailsPage.js";
import { AccessibilityPage } from "../pages/AccessibilityPage.js";
import { SettingsPage } from "../pages/SettingsPage.js";

function useNexusCommands() {
  return Em.map((a) => ({
    name: `nexus/open-${a.route}`,
    label: `Nexus: Open ${a.label}`,
    route: a.route,
  }));
}
function Fm(a, o) {
  const i = Ti();
  if (!i) return () => {};
  const d = [];
  for (const u of a)
    try {
      (i.registerCommand({
        name: u.name,
        label: u.label,
        searchLabel: u.label,
        callback: ({ close: p } = {}) => {
          (o(u.route), typeof p == "function" && p());
        },
      }),
        d.push(u.name));
    } catch {}
  return () => {
    if (typeof i.unregisterCommand == "function")
      for (const u of d)
        try {
          i.unregisterCommand(u);
        } catch {}
  };
}
const ROUTE_COMPONENTS = {
  activities: ActivitiesPage,
  "form-builder": FormBuilderPage,
  "form-templates": nlsFormTemplatesPage,
  "form-submissions": nlsFormSubmissionsPage,
  popups: PopupsPage,
  "menu-items": MenuItemsPage,
  emails: EmailsPage,
  accessibility: AccessibilityPage,
  settings: SettingsPage,
};
/* WordPress prints the tab title and the current menu item once; moving between screens has to keep them true. */
function showPlace(route) {
  const { adminTitles: titles = {}, adminPages: pages = {} } = window.nexulesuite_Admin || {};
  if (titles[route]) {
    const end = document.title.indexOf(" ‹ ");
    document.title = titles[route] + (end < 0 ? "" : document.title.slice(end));
  }
  const slug = (u) => new URL(u, window.location.href).searchParams.get("page"),
    links = Array.from(document.querySelectorAll("#adminmenu .toplevel_page_nexus-lead-suite .wp-submenu a")),
    find = (r) => links.find((l) => pages[r] && slug(l.href) === slug(pages[r]));
  const here = find(route) || (/^form-/.test(route) ? links.find((l) => slug(l.href) === "nexus-lead-suite") : null);
  if (!here) return;
  links.forEach((l) => {
    const on = l === here;
    (l.classList.toggle("current", on), l.parentElement.classList.toggle("current", on));
    on ? l.setAttribute("aria-current", "page") : l.removeAttribute("aria-current");
  });
}
function App() {
  var u;
  const [a, o] = b.useState(
      ((u = window == null ? void 0 : window.nexulesuite_Admin) == null ? void 0 : u.initialRoute) || DEFAULT_ROUTE,
    ),
    nlsRoute = b.useRef(a),
    i = b.useCallback(async (p) => {
      var x, f;
      if (p !== nlsRoute.current && !(await confirmLeave())) return;
      p !== nlsRoute.current && forgetRevisions();
      nlsRoute.current = p;
      o(p);
      const h =
        (f = (x = window == null ? void 0 : window.nexulesuite_Admin) == null ? void 0 : x.adminPages) == null
          ? void 0
          : f[p];
      typeof history < "u" && h && history.pushState(null, "", h);
    }, []);
  (b.useEffect(() => {
    async function p() {
      var f;
      const h = (f = window == null ? void 0 : window.nexulesuite_Admin) == null ? void 0 : f.adminPages;
      if (!h) return;
      // Compare the page slug: the address can carry more parameters, and the plugin's own top-level slug is Forms.
      const slug = (u) => new URL(u, window.location.href).searchParams.get("page"),
        x = slug(window.location.href),
        S = Object.keys(h).find((k) => slug(h[k]) === x) || DEFAULT_ROUTE;
      if (S === nlsRoute.current) return;
      if (!(await confirmLeave())) {
        history.pushState(null, "", h[nlsRoute.current]);
        return;
      }
      forgetRevisions();
      nlsRoute.current = S;
      o(S);
    }
    return (window.addEventListener("popstate", p), () => window.removeEventListener("popstate", p));
  }, []),
    b.useEffect(() => Fm(useNexusCommands(), i), [i]));
  b.useEffect(() => showPlace(a), [a]);
  const d = ROUTE_COMPONENTS[a] || null;
  return e.jsx(AdminErrorBoundary, {
    children: e.jsxs("div", {
      className: "nexulesuite_admin-app",
      children: [
        e.jsx(AdminSidebar, {
          activeId: a,
          onNavigate: i,
        }),
        e.jsxs("div", {
          className: "nls-main",
          children: [
            e.jsx(AdminHeader, {
              route: a,
              onNavigate: i,
            }),
            e.jsx("main", {
              className: "nls-main__content flex min-h-0 flex-1 flex-col",
              children: d
                ? e.jsx(d, {
                    onNavigate: i,
                  })
                : e.jsxs("div", {
                    className: "nls-page__body",
                    children: [
                      e.jsx("h1", {
                        className: "nls-page__title",
                        children: "Coming soon",
                      }),
                      e.jsxs("p", {
                        className: "nls-page__subtitle",
                        children: [
                          "This section will be implemented next: ",
                          e.jsx("span", {
                            className: "font-mono",
                            children: a,
                          }),
                          ".",
                        ],
                      }),
                    ],
                  }),
            }),
          ],
        }),
        e.jsx(ConfirmHost, {}),
      ],
    }),
  });
}
const rootEl = document.getElementById("nexulesuite_admin-root");
rootEl &&
  Kh.createRoot(rootEl).render(
    e.jsx(mi.StrictMode, {
      children: e.jsx(App, {}),
    }),
  );
