// @vitest-environment node
import { expect, it } from 'vitest'
import type { Board, Card, Column, Label, User } from './models'
import { fieldLimits } from './fieldLimits'

it('preserves supplied entity relationships, positions, and timestamps', () => {
  const createdAt = '2026-01-01T00:00:00Z'
  const updatedAt = '2026-02-01T00:00:00Z'
  const user: User = { id: 'u', email: 'a@example.test' }
  const board: Board = {
    id: 'b',
    ownerId: user.id,
    name: 'Board',
    key: 'BD',
    createdAt,
    updatedAt,
  }
  const column: Column = {
    id: 'c',
    boardId: board.id,
    name: 'Column',
    position: 2,
    createdAt,
    updatedAt,
  }
  const label: Label = {
    id: 'l',
    ownerId: user.id,
    name: 'Label',
    color: 'Blue',
    createdAt,
    updatedAt,
  }
  const card: Card = {
    id: 'a',
    boardId: board.id,
    columnId: column.id,
    title: 'Card',
    description: '',
    number: 7,
    displayId: 'BD-7',
    position: 3,
    labels: [label],
    createdAt,
    updatedAt,
  }
  expect([
    card.boardId,
    card.columnId,
    card.position,
    card.createdAt,
    label.ownerId,
  ]).toEqual(['b', 'c', 3, createdAt, 'u'])
})

it('exposes limits from the shared specifications', () => {
  expect(fieldLimits).toEqual({
    boardName: { min: 1, max: 100 },
    boardKey: { min: 2, max: 5 },
    columnName: { min: 1, max: 30 },
    cardTitle: { min: 1, max: 200 },
    cardDescription: { min: 0, max: 10_000 },
    labelName: { min: 1, max: 30 },
    email: { min: 1, max: 254 },
    password: { min: 12, max: 128 },
  })
})
