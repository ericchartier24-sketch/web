'use client'
import { createContext, useContext, useState, ReactNode } from 'react'

export type Client = {
  id: string
  name: string
  advisor: string
  status: string
  risk: number
  riskLabel: string
  netWorth: string
  portfolio: string
  ytd: string
  ytdUp: boolean
  goalScore: number
  lastReview: string
  tags: string[]
  hasData: boolean
}

const defaultClients: Client[] = [
  {
    id: 'CLT-4821',
    name: 'Robert & Sarah Chen',
    advisor: 'T. Morgan',
    status: 'Active',
    risk: 65,
    riskLabel: 'Moderate-Agg',
    netWorth: '$4.28M',
    portfolio: '$2.94M',
    ytd: '+11.4%',
    ytdUp: true,
    goalScore: 87,
    lastReview: 'Feb 12, 2026',
    tags: ['Retirement', 'Estate', 'College'],
    hasData: true,
  },
  {
    id: 'CLT-3142',
    name: 'James & Patricia Holt',
    advisor: 'T. Morgan',
    status: 'Active',
    risk: 45,
    riskLabel: 'Conservative',
    netWorth: '$2.14M',
    portfolio: '$1.62M',
    ytd: '+6.2%',
    ytdUp: true,
    goalScore: 72,
    lastReview: 'Jan 28, 2026',
    tags: ['Retirement', 'Income'],
    hasData: true,
  },
  {
    id: 'CLT-5093',
    name: 'David Kim',
    advisor: 'T. Morgan',
    status: 'Active',
    risk: 82,
    riskLabel: 'Aggressive',
    netWorth: '$980K',
    portfolio: '$840K',
    ytd: '+18.2%',
    ytdUp: true,
    goalScore: 61,
    lastReview: 'Feb 18, 2026',
    tags: ['Growth', 'Tax'],
    hasData: true,
  },
  {
    id: 'CLT-2817',
    name: 'Margaret & Thomas Wells',
    advisor: 'T. Morgan',
    status: 'Review',
    risk: 30,
    riskLabel: 'Conservative',
    netWorth: '$6.82M',
    portfolio: '$5.14M',
    ytd: '+4.1%',
    ytdUp: true,
    goalScore: 44,
    lastReview: 'Dec 14, 2025',
    tags: ['Estate', 'Charitable', 'Trust'],
    hasData: true,
  },
  {
    id: 'CLT-6204',
    name: 'Angela Rodriguez',
    advisor: 'T. Morgan',
    status: 'Active',
    risk: 58,
    riskLabel: 'Moderate',
    netWorth: '$1.44M',
    portfolio: '$1.12M',
    ytd: '+8.8%',
    ytdUp: true,
    goalScore: 78,
    lastReview: 'Feb 22, 2026',
    tags: ['Retirement', 'Insurance'],
    hasData: true,
  },
  {
    id: 'CLT-7731',
    name: 'Frank & Linda Zhao',
    advisor: 'T. Morgan',
    status: 'Inactive',
    risk: 50,
    riskLabel: 'Moderate',
    netWorth: '$3.21M',
    portfolio: '$2.48M',
    ytd: '-1.2%',
    ytdUp: false,
    goalScore: 38,
    lastReview: 'Sep 04, 2025',
    tags: ['Business', 'Estate'],
    hasData: true,
  },
]

type ClientContextType = {
  clients: Client[]
  addClient: (client: Client) => void
  getClient: (id: string) => Client | undefined
}

const ClientContext = createContext<ClientContextType>({
  clients: defaultClients,
  addClient: () => {},
  getClient: (id: string) => defaultClients.find(c => c.id === id),
})

export function ClientProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState<Client[]>(defaultClients)

  function addClient(client: Client) {
    setClients(prev => [client, ...prev])
  }

  function getClient(id: string) {
    return clients.find(c => c.id === id)
  }

  return (
    <ClientContext.Provider value={{ clients, addClient, getClient }}>
      {children}
    </ClientContext.Provider>
  )
}

export function useClients() {
  return useContext(ClientContext)
}
