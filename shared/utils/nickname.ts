export const NICKNAME_MAX_LENGTH = 64

export function readNickName(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}
