import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { starterBudget } from './lib/presets'
import { STORAGE_KEY, useBudgetStore } from './store/budgetStore'

const summary = () => within(screen.getByRole('region', { name: 'Summary' }))

beforeEach(() => {
  localStorage.clear()
  useBudgetStore.setState({ ...starterBudget(), theme: 'system' })
})

describe('Budget Calculator', () => {
  it('starts with a Salary row and starter categories at ₹0', () => {
    render(<App />)
    expect(screen.getByRole('textbox', { name: 'Income source 1 name' })).toHaveValue('Salary')
    expect(screen.getByRole('textbox', { name: 'Monthly amount for Groceries' })).toHaveValue('')
    expect(summary().getByText('Total income').nextSibling).toHaveTextContent('₹0')
  })

  it('updates totals live as income and spending are typed', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByRole('textbox', { name: 'Monthly amount for Salary' }), '100000')
    await user.type(screen.getByRole('textbox', { name: 'Monthly amount for Groceries' }), '12000')
    await user.tab()

    expect(screen.getByRole('textbox', { name: 'Monthly amount for Salary' })).toHaveValue('1,00,000')
    expect(summary().getByText('Total income').nextSibling).toHaveTextContent('₹1,00,000')
    expect(summary().getByText('Total planned').nextSibling).toHaveTextContent('₹12,000')
    expect(summary().getByText('Surplus').nextSibling).toHaveTextContent('₹88,000')
  })

  it('ignores minus signs and letters in amounts', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByRole('textbox', { name: 'Monthly amount for Salary' }), '-5a00')
    expect(useBudgetStore.getState().incomes[0].amount).toBe(500)
  })

  it('loads the example and shows the 50/30/20 check', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /load example/i }))

    expect(summary().getByText('Surplus').nextSibling).toHaveTextContent('₹11,900')
    expect(summary().getByText('Savings rate').nextSibling).toHaveTextContent('34.5%')
    expect(summary().getByText(/Needs is ₹4,600 over the 50% guide/)).toBeInTheDocument()
  })

  it('switches mode without changing the data', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /load example/i }))
    const before = useBudgetStore.getState().categories

    await user.click(screen.getByRole('radio', { name: 'Zero-based' }))
    expect(summary().getAllByText('Left to assign').length).toBeGreaterThan(0)
    expect(summary().getByText(/₹11,900 still needs a job/)).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Custom' }))
    expect(summary().getByText(/₹11,900 left over/)).toBeInTheDocument()
    expect(useBudgetStore.getState().categories).toBe(before)
  })

  it('shows a deficit when planned spending exceeds income', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByRole('textbox', { name: 'Monthly amount for Salary' }), '10000')
    await user.type(screen.getByRole('textbox', { name: 'Monthly amount for Groceries' }), '15000')
    expect(summary().getByText('Deficit').nextSibling).toHaveTextContent('-₹5,000')
  })

  it('saves to localStorage', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByRole('textbox', { name: 'Monthly amount for Salary' }), '42000')
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(saved.state.incomes[0]).toMatchObject({ name: 'Salary', amount: 42000 })
    expect(saved.version).toBe(1)
  })

  it('can add and remove income sources', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: '+ Spouse salary' }))
    expect(screen.getByRole('textbox', { name: 'Monthly amount for Spouse salary' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Remove Spouse salary' }))
    expect(screen.queryByRole('textbox', { name: 'Monthly amount for Spouse salary' })).not.toBeInTheDocument()
  })
})
