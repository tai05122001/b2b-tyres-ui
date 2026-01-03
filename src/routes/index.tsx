import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import MainLayout from '@/layouts/MainLayout';
import HomePage from '@/pages/HomePage';
import LoginPage from '../pages/LoginPage';
import TyresListPage from '@/pages/TyresListPage';
import CustomersListPage from '@/pages/CustomersListPage';
import OrdersListPage from '@/pages/OrdersListPage';
import RealEstateCustomersListPage from '@/pages/RealEstateCustomersListPage';
import RealEstateFeedbackListPage from '@/pages/RealEstateFeedbackListPage';
import TyreHistoryPage from '@/pages/TyreHistoryPage';
import RealEstateHistoryPage from '@/pages/RealEstateHistoryPage';
import HistoryPage from '@/pages/HistoryPage';
import TyreDetailPage from '@/pages/TyreDetailPage';
import OrderDetailPage from '@/pages/OrderDetailPage';
import ProfilePage from '@/pages/ProfilePage';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { PublicRoute } from '@/components/auth/PublicRoute';

const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <PublicRoute>
        <LoginPage />
      </PublicRoute>
    ),
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <HomePage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tyres',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <TyresListPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tyres/history',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <TyreHistoryPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tyres/:id',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <TyreDetailPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/customers',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <CustomersListPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <OrdersListPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/:id',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <OrderDetailPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/real-estate/customers',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <RealEstateCustomersListPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/real-estate/responses',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <RealEstateFeedbackListPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/real-estate/history',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <RealEstateHistoryPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/history',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <HistoryPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/profile',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <ProfilePage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
]);

const AppRouter: React.FC = () => {
  return <RouterProvider router={router} />;
};

export default AppRouter;
