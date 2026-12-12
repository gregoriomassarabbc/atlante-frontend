export type UtcTimestamp = string

type Timestamped = {
  createdAt: UtcTimestamp
  updatedAt: UtcTimestamp
}

export type User = {
  id: string
  email: string
}

export type Board = Timestamped & {
  id: string
  ownerId: string
  name: string
  key: string
}

export type Column = Timestamped & {
  id: string
  boardId: string
  name: string
  position: number
}

export type LabelColor =
  | 'Amber'
  | 'Blue'
  | 'Brown'
  | 'Cyan'
  | 'Emerald'
  | 'Fuchsia'
  | 'Green'
  | 'Indigo'
  | 'Lime'
  | 'Olive'
  | 'Orange'
  | 'Pink'
  | 'Purple'
  | 'Red'
  | 'Rose'
  | 'Sky'
  | 'Slate'
  | 'Teal'
  | 'Violet'
  | 'Yellow'

export type Label = Timestamped & {
  id: string
  ownerId: string
  name: string
  color: LabelColor
}

export type Card = Timestamped & {
  id: string
  boardId: string
  columnId: string
  title: string
  description: string
  number: number
  displayId: string
  position: number
  labels: readonly Label[]
}
