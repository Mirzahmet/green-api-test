export const createLocalId = () => `local-${crypto.randomUUID()}`

export const isLocalId = (id: string) => id.startsWith('local-')
