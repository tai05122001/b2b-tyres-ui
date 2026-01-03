import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ToastContainer } from 'react-toastify';
import { store, persistor } from '@/store';
import { queryClient } from '@/lib/react-query';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import AppRouter from '@/routes';

function App() {
  return (
    <ThemeProvider>
      <Provider store={store}>
        <PersistGate loading={<div>Loading...</div>} persistor={persistor}>
          <QueryClientProvider client={queryClient}>
            <AppRouter />
            {/* React Query DevTools - only in development */}
            {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
            {/* Toast Container for react-toastify */}
            <ToastContainer
              position="top-right"
              autoClose={5000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              // pauseOnFocusLoss
              // draggable
              // pauseOnHover
              theme="light"
              className="toast-container"
            />
            {/* Toaster for sonner */}
            {/* <Toaster /> */}
          </QueryClientProvider>
        </PersistGate>
      </Provider>
    </ThemeProvider>
  );
}

export default App;
