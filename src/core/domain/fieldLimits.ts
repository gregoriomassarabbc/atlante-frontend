export const fieldLimits = {
  boardName: { min: 1, max: 100 },
  boardKey: { min: 2, max: 5 },
  columnName: { min: 1, max: 30 },
  cardTitle: { min: 1, max: 200 },
  cardDescription: { min: 0, max: 10_000 },
  labelName: { min: 1, max: 30 },
  email: { min: 1, max: 254 },
  password: { min: 12, max: 128 },
} as const
