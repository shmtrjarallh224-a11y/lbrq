import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import Layout from "@/components/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Orders from "@/pages/Orders";
import Customers from "@/pages/Customers";
import Agents from "@/pages/Agents";
import Revenue from "@/pages/Revenue";
import Settings from "@/pages/Settings";
import ActivityLog from "@/pages/ActivityLog";
import Payments from "@/pages/Payments";
import Wallet from "@/pages/Wallet";
import Backup from "@/pages/Backup";
import Security from "@/pages/Security";
import Reports from "@/pages/Reports";
import Notifications from "@/pages/Notifications";
import AdminUsers from "@/pages/AdminUsers";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  // Wait for session check to finish before redirecting
  if (isLoading) return (
    <div className="flex h-screen items-center justify-center">
      <div className="w-8 h-8 border-4 border-[#1A2744] border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!isAuthenticated) return <Redirect to="/login" />;
  return <>{children}</>;
}

function Router() {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const { isAuthenticated } = useAuth();

  return (
    <WouterRouter base={base}>
      <Switch>
        <Route path="/login">
          {isAuthenticated ? <Redirect to="/" /> : <Login />}
        </Route>

        <Route>
          <ProtectedRoute>
            <Layout>
              <Switch>
                <Route path="/"              component={Dashboard}    />
                <Route path="/orders"        component={Orders}       />
                <Route path="/customers"     component={Customers}    />
                <Route path="/agents"        component={Agents}       />
                <Route path="/revenue"       component={Revenue}      />
                <Route path="/payments"      component={Payments}     />
                <Route path="/wallet"        component={Wallet}       />
                <Route path="/reports"       component={Reports}      />
                <Route path="/activity"      component={ActivityLog}  />
                <Route path="/backup"        component={Backup}       />
                <Route path="/notifications" component={Notifications}/>
                <Route path="/security"      component={Security}     />
                <Route path="/settings"      component={Settings}     />
                <Route path="/admin-users"   component={AdminUsers}   />
                <Route>
                  <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                    <p className="text-4xl mb-3">404</p>
                    <p>الصفحة غير موجودة</p>
                  </div>
                </Route>
              </Switch>
            </Layout>
          </ProtectedRoute>
        </Route>
      </Switch>
    </WouterRouter>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
      </AuthProvider>
    </QueryClientProvider>
  );
}
