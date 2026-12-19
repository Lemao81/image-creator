export function modelListFetchHint(added: string[]): string {
  if (added.length === 0) {
    return 'No new models found'
  }

  return `Added ${added.length} ${added.length === 1 ? 'model' : 'models'}: ${added.join(', ')}`
}
