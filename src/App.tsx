import './App.css'
import { ConnectWallet } from './components/ConnectWallet'
import { PriceChart } from './components/PriceChart'

function App() {
  return (
    <div className="app-root">
      <div className="app-device">
        <header className="app-header">
          <div className="app-status-bar">
            <span className="app-status-bar__time">9:41</span>
            <div className="app-status-bar__icons">
              <span className="app-status-bar__dot" />
              <span className="app-status-bar__dot" />
              <span className="app-status-bar__dot" />
            </div>
          </div>

          <div className="app-top-row">
            <button className="pair-button">
              <span className="pair-button__avatar">₿</span>
              <span className="pair-button__title">BTCDEGEN/USDC</span>
              <span className="pair-button__leverage">100x</span>
              <span className="pair-button__chevron">▾</span>
            </button>

            <ConnectWallet />
          </div>
        </header>

        <main className="app-main">
          <PriceChart />
        </main>
      </div>
    </div>
  )
}

export default App
