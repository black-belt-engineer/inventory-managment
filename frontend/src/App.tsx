import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/contexts/auth-context';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import Layout from '@/pages/Layout';
import Login from '@/pages/Login';
import Inventory from '@/pages/Inventory';
import AssetDetail from '@/pages/AssetDetail';
import AssetCreate from '@/pages/AssetCreate';
import Scanner from '@/pages/Scanner';
import Risk from '@/pages/Risk';
import Analytics from '@/pages/Analytics';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/assets" replace />} />
              <Route path="assets" element={<Inventory />} />
              <Route path="assets/new" element={<AssetCreate />} />
              <Route path="assets/:id" element={<AssetDetail />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="risk" element={<Risk />} />
              <Route path="scan" element={<Scanner />} />
            </Route>
            <Route path="*" element={<Navigate to="/assets" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
