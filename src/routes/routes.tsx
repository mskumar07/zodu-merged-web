import Layout from "@layouts/index"; // Adjust the import to your Layout file
import Dashboard from "@pages/Dashboard/index.tsx";
import RestaurantSetup from "@pages/RestaurantSetup/index.tsx";
import MenuItemsScreen from "@pages/MenuItemScreen/MenuItemScreen";
import RportsScreen from "@pages/ReportsScreen/index.tsx";
import PurchaseScreen from "@pages/PurchaseScreen";
import ExpenseScreen from "@pages/ExpenseScreen";
import AccountingScreen from "@pages/AccountingScreen";


import ReportDashboard from "@components/Reports/ReportDashboard";

import RetailPOS from "@pages/POS/pos";
import RestaurantPOS from "@pages/restaurant/pos/RestaurantPOS";
import RestaurantMenuList from "@pages/restaurant/menu/RestaurantMenuList";
import SalesHistoryScreen from "@pages/SalesHistory/SalesHistory";
import KDSScreen from "@pages/restaurant/kds/KDSScreen";
import CustomerManagement from "@pages/Customer/Customermanagement";
import EmployeeManagement from "@pages/Employee/EmployeeManagement";
import InventoryManagement from "../pages/InventoryScreen/InventoryManagement";
import ZoduLoginPage from "@pages/auth/Login";
import ZoduSignupPage from "@pages/auth/Signup";
import SelectBranch from "@pages/auth/SelectBranch";
import MyApps from "@pages/auth/MyApps";
import { Navigate } from "react-router-dom";
import { MY_APPS_ENABLED } from "@config/apps";
import ProtectedRoute from "./ProtectedRoute";
import ZoduLandingPage from "@pages/landingPage/ZodulandingPage";
import Setting from "@pages/Settings/Setting";
import SalesReport from "@pages/ReportsScreen/SaleReport";
import CategoryItemSalesReport from "@pages/ReportsScreen/CategoryItemSalesReport";
import DatewiseSaleReport from "@pages/ReportsScreen/DatewiseSaleReport";
import DatewisePurchaseReport from "@pages/ReportsScreen/PurchaseReport/DatewisePurchaseReport";
import MonthWisePurchaseReport from "@pages/ReportsScreen/PurchaseReport/MonthWisePurchaseReport";
import DatewiseExpenseReport from "@pages/ReportsScreen/ExpenseReport/DatewiseExpenseReport";
import CategorywiseExpenseReport from "@pages/ReportsScreen/ExpenseReport/CategorywiseExpenseReport";
import MonthWiseExpenseReport from "@pages/ReportsScreen/ExpenseReport/MonthWiseExpenseReport";
import MonthWiseProfitReport from "@pages/ReportsScreen/ProfitReport/MonthWiseProfitReport";
import YearWiseProfitReport  from "@pages/ReportsScreen/ProfitReport/YearWiseProfitReport";
import Gstr1Report from "@pages/ReportsScreen/GstReport/Gstr1Report";
import ChecklistDashboard from "@pages/Checklist/ChecklistDashboard";
import AttendanceDashboard from "@pages/Attendance/AttendanceDashboard";

export const routes = [
  {
    path: "/",
    element: <ZoduLandingPage />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ), // Layout as the shell for all (nested) routes
    children: [
      { path: "dashboard", element: <Dashboard /> },
      { path: "restaurant-setup", element: <RestaurantSetup /> },
      { path: "menu", element: <MenuItemsScreen /> },
      { path: "restaurant-menu", element: <RestaurantMenuList /> },
      { path: "stock", element: <InventoryManagement /> },
      { path: "purchase", element: <PurchaseScreen /> },
      { path: "expense", element: <ExpenseScreen /> },
      { path: "accounting", element: <AccountingScreen /> },
      {path: "customer-details", element: <CustomerManagement/>},
      {path: "employee-management", element: <EmployeeManagement/>},
      {path: "checklist", element: <ChecklistDashboard/>},
      {path: "attendance", element: <AttendanceDashboard/>},
   
      {
        path: "reports",
        element: <RportsScreen />,
        children: [
          { index: true, element: <ReportDashboard /> },
          { path: "sales", element: <SalesReport /> },
          { path: "sales/category-item", element: <CategoryItemSalesReport /> },
          { path: "sales/datewise", element: <DatewiseSaleReport /> },
          { path: "purchase/datewise", element: <DatewisePurchaseReport /> },
          { path: "purchase/monthwise", element: <MonthWisePurchaseReport /> },
          { path: "expenses/datewise", element: <DatewiseExpenseReport /> },
          { path: "expenses/monthwise", element: <MonthWiseExpenseReport /> },
          { path: "expenses/category", element: <CategorywiseExpenseReport /> },
          { path: "profit/monthwise", element: <MonthWiseProfitReport /> },
          { path: "profit/yearwise",  element: <YearWiseProfitReport /> },
          { path: "gst/gstr1",        element: <Gstr1Report /> },
          // { path: "inventory", element: <InventoryReport /> },
        ],
      },
       {
    path:"sales-history",
    element: <SalesHistoryScreen/>
  },
   {
    path:"kds",
    element: <KDSScreen/>
  },
   {
    path: "/pos",
    element: <RetailPOS />,
    // children: [{ path: "pos", element: <POSScreen /> }],
  },
  {
    path:"/settings",
    element: <Setting />
  },
  {
    path: "/restaurant-pos",
    element: <RestaurantPOS />,
  },
      // add more child routes as needed ...
    ],
  },
 
  {
    path:"/menu-items",
    element: <MenuItemsScreen />
  },
  { path: "/login", element: <ZoduLoginPage /> },
  { path: "/signup", element: <ZoduSignupPage /> },
  // After signing in: zodu POS (this app) or zodu Attendance (its own subdomain).
  // Production has no My Apps: an old bookmark or typed URL lands on the dashboard.
  {
    path: "/apps",
    element: (
      <ProtectedRoute>
        {MY_APPS_ENABLED ? <MyApps /> : <Navigate to="/dashboard" replace />}
      </ProtectedRoute>
    ),
  },
  {
    path: "/select-branch",
    element: (
      <ProtectedRoute>
        <SelectBranch />
      </ProtectedRoute>
    ),
  },
];
