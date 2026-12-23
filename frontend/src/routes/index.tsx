import {
  lazy,
} from "react";

import {
  Navigate,
  useRoutes,
} from "react-router-dom";

import ProtectedRoute from "../auth/ProtectedRoute";
import PublicRoute from "../auth/PublicRoute";

import {
  buildProtectedRoutes,
} from "./buildProtectedRoutes";

import {
  categoryRoutes,
} from "./CategoryRoutes";

import {
  dashboardRoutes,
} from "./DashboardRoutes";

import {
  inventoryRoutes,
} from "./InventoryRoutes";

import {
  noteRoutes,
} from "./NoteRoutes";

import {
  publicRoutes,
} from "./PublicRoutes";

import {
  reportRoutes,
} from "./ReportRoutes";

import {
  settingsRoutes,
} from "./SettingsRoutes";

import {
  storeRoutes,
} from "./StoreRoutes";

import {
  ticketRoutes,
} from "./TicketRoutes";

import {
  userRoutes,
} from "./UserRoutes";

const ForbiddenPage = lazy(
  () =>
    import(
      "../pages/Forbidden/ForbiddenPage"
    )
);

const PharmacyPopularPage = lazy(() => import("../pages/PharmacyPopular/PharmacyPopularPage"));

const ChangePasswordPage = lazy(
  () =>
    import(
      "../pages/Auth/ChangePasswordPage"
    )
);

function AppRoutes() {
  const protectedRoutes =
    buildProtectedRoutes([
      ...dashboardRoutes,
      ...ticketRoutes,
      ...userRoutes,
      ...categoryRoutes,
      ...storeRoutes,
      ...reportRoutes,
      ...settingsRoutes,
      ...inventoryRoutes,
      ...noteRoutes,
    ]);

  return useRoutes([
    {
      path: "/",
      element: (
        <Navigate
          to="/dashboard"
          replace
        />
      ),
    },

    {
      element: <PublicRoute />,
      children: publicRoutes,
    },

    {
      element: <ProtectedRoute />,
      children: [
        {
          path: "/alterar-senha",
          element: <ChangePasswordPage />,
        },

        {
          path: "/403",
          element: <ForbiddenPage />,
        },

        {
          path: "/farmacia-popular",
          element: <PharmacyPopularPage />,
        },

        ...protectedRoutes,
      ],
    },

    {
      path: "*",
      element: (
        <Navigate
          to="/dashboard"
          replace
        />
      ),
    },
  ]);
}

export default AppRoutes;
