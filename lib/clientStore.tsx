'use client'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

export type Account = {
  id: number
  type: string
  institution: string
  accountName: string
  accountNumber: string
  value: number
  owner: string
  notes: string
}

export type GoalItem = {
  id: number
  icon: string
  name: string
  targetYear: number
  targetAmount: number
  currentSaved: number
  monthlyContrib: number
  successProb: number
}

export type TaxIncomeItem = {
  id: number
  source: string
  amount: number
  taxable: number
  rate: string
  type: string
}

export type TaxDeductionItem = {
  id: number
  item: string
  amount: number
  status: string
}

export type TaxData = {
  income: TaxIncomeItem[]
  deductions: TaxDeductionItem[]
}

export type PolicyItem = {
  id: number
  type: string
  icon: string
  carrier: string
  policyNum: string
  coverageAmount: number
  annualPremium: number
  status: string
  expiry: string
  score: number
}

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
  accounts: Account[]
  goals?: GoalItem[]
  taxData?: TaxData
  policies?: PolicyItem[]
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
    accounts: [
      { id: 1, type: 'Brokerage', institution: 'Fidelity', accountName: 'Joint Brokerage', accountNumber: '4821', value: 1240000, owner: 'Joint', notes: '' },
      { id: 2, type: '401k', institution: 'Vanguard', accountName: 'Robert 401k', accountNumber: '3842', value: 480000, owner: 'Robert Chen', notes: '' },
      { id: 3, type: 'IRA', institution: 'Fidelity', accountName: 'Sarah IRA', accountNumber: '2910', value: 200000, owner: 'Sarah Chen', notes: '' },
      { id: 4, type: 'Roth IRA', institution: 'Schwab', accountName: 'Robert Roth IRA', accountNumber: '7741', value: 180000, owner: 'Robert Chen', notes: '' },
      { id: 5, type: 'Savings', institution: 'Chase', accountName: 'HYSA', accountNumber: '5512', value: 240000, owner: 'Joint', notes: '' },
      { id: 6, type: 'Real Estate', institution: 'Primary Residence', accountName: '14 Maple Dr', accountNumber: '', value: 1850000, owner: 'Joint', notes: '' },
    ],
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
    goalScore: 0,
    lastReview: 'Jan 28, 2026',
    tags: ['Retirement', 'Income'],
    hasData: false,
    accounts: [],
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
    goalScore: 0,
    lastReview: 'Feb 18, 2026',
    tags: ['Growth', 'Tax'],
    hasData: false,
    accounts: [],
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
    goalScore: 0,
    lastReview: 'Dec 14, 2025',
    tags: ['Estate', 'Charitable', 'Trust'],
    hasData: false,
    accounts: [],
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
    goalScore: 0,
    lastReview: 'Feb 22, 2026',
    tags: ['Retirement', 'Insurance'],
    hasData: false,
    accounts: [],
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
    goalScore: 0,
    lastReview: 'Sep 04, 2025',
    tags: ['Business', 'Estate'],
    hasData: false,
    accounts: [],
  },
]

type ClientContextType = {
  clients: Client[]
  addClient: (client: Client) => void
  getClient: (id: string) => Client | undefined
  updateClient: (id: string, updates: Partial<Client>) => void
}

const ClientContext = createContext<ClientContextType>({
  clients: defaultClients,
  addClient: () => {},
  getClient: (id: string) => defaultClients.find(c => c.id === id),
  updateClient: () => {},
})

export function ClientProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState<Client[]>(() => {
    if (typeof window === 'undefined') return defaultClients
    try {
      const saved = localStorage.getItem('wealth-terminal-clients')
      return saved ? JSON.parse(saved) : defaultClients
    } catch {
      return defaultClients
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('wealth-terminal-clients', JSON.stringify(clients))
    } catch {}
  }, [clients])

  function addClient(client: Client) {
    setClients(prev => [client, ...prev])
  }

  function getClient(id: string) {
    return clients.find(c => c.id === id)
  }

  function updateClient(id: string, updates: Partial<Client>) {
    setClients(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c))
  }

  return (
    <ClientContext.Provider value={{ clients, addClient, getClient, updateClient }}>
      {children}
    </ClientContext.Provider>
  )
}

export function useClients() {
  return useContext(ClientContext)
}
