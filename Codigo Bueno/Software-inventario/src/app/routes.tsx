import { createBrowserRouter } from "react-router";
import { Root } from "./components/Root";
import { Login } from "./components/Login";
import { Dashboard } from "./components/Dashboard";
import { Products } from "./components/Products";
import { Categories } from "./components/Categories";
import { Movements } from "./components/Movements";
import { Reports } from "./components/Reports";
import { NotFound } from "./components/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Login },
      { path: "dashboard", Component: Dashboard },
      { path: "products", Component: Products },
      { path: "categories", Component: Categories },
      { path: "movements", Component: Movements },
      { path: "reports", Component: Reports },
      { path: "*", Component: NotFound },
    ],
  },
]);

