import { createElement } from 'react'
import { getIcon } from '../lib/icons'

/** Renders a category's icon by its saved key (decorative, hidden from screen readers). */
export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  return createElement(getIcon(name), { className, 'aria-hidden': true, strokeWidth: 2 })
}
