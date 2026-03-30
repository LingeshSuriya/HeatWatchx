import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard  from './pages/Dashboard'
import Alert      from './pages/Alert'
import Map        from './pages/Map'
import Emergency  from './pages/Emergency'
import Supervisor from './pages/Supervisor'

function Root() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Root />,
    children: [
      { index: true,          element: <Dashboard /> },
      { path: 'alert',        element: <Alert /> },
      { path: 'map',          element: <Map /> },
      { path: 'emergency',    element: <Emergency /> },
      { path: 'supervisor',   element: <Supervisor /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}