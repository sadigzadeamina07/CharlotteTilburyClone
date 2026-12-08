import "./App.css"
import Header from "./Component/Header"
import AppRouter from "./Router/AppRouter"
import Footer from "./Component/Footer"
import { BasketProvider } from "./Context/BasketContext"
import { DataProvider } from "./Context/DataContext"
import { WishlistProvider } from "./Context/WishlistContext"
import { NavProvider } from "./Context/NavContext"
import { AuthProvider } from "./Context/AuthContext"

function App() {
  return (
    <>
      <DataProvider>
        <AuthProvider>
          <BasketProvider>
            <WishlistProvider>
              <NavProvider>
                <Header />
              </NavProvider>

              <AppRouter />
              <Footer />
            </WishlistProvider>
          </BasketProvider>
        </AuthProvider>
      </DataProvider>
    </>
  )
}

export default App
