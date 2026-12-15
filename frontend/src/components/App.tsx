
import { Outlet } from 'react-router-dom'
import { DarkModeProvider } from '../context/DarkModeProvider'
import { AuthProvider } from '../context/AuthProvider'

function App() {
  return (
    <>
      <main>
        <AuthProvider>
          <DarkModeProvider>
            <Outlet />
          </DarkModeProvider>
        </AuthProvider>
      </main>
    </>
  )
}

export default App
