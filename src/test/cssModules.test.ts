import { expect, it } from 'vitest'
import styles from './fixtures/sample.module.css'

it('las clases en kebab-case se leen en camelCase (decisión 19)', () => {
  expect(Object.keys(styles)).toEqual(['productGrid'])
})
