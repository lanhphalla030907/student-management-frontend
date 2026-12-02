import { AppProviders } from './app/providers'
import { RouterProvider } from 'react-router'
import { router } from './app/router'

function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  )
}

export default App
