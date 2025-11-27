import { useState } from 'react'

type WalletStatus = 'disconnected' | 'connecting' | 'connected'

const MOCK_ADDRESS = '0xAbC09f3D21B45c8900d1'

const truncateAddress = (address: string) => {
  if (address.length <= 7) return address
  return `${address.slice(0, 5)}…${address.slice(-3)}`
}

export const ConnectWallet = () => {
  const [status, setStatus] = useState<WalletStatus>('disconnected')
  const [address, setAddress] = useState<string | null>(null)

  const handleClick = () => {
    if (status === 'connected') {
      setStatus('disconnected')
      setAddress(null)
      return
    }

    setStatus('connecting')

    // Имитация асинхронного подключения кошелька
    setTimeout(() => {
      setStatus('connected')
      setAddress(MOCK_ADDRESS)
    }, 600)
  }

  const isConnected = status === 'connected'
  const isLoading = status === 'connecting'

  return (
    <button
      className={`connect-wallet ${isConnected ? 'connect-wallet--connected' : ''}`}
      onClick={handleClick}
      disabled={isLoading}
    >
      <span className="connect-wallet__dot" />
      <span className="connect-wallet__label">
        {isLoading && 'Connecting…'}
        {!isLoading && !isConnected && 'Connect Wallet'}
        {!isLoading && isConnected && (address ? truncateAddress(address) : '0xAbC')}
      </span>
    </button>
  )
}

export default ConnectWallet


