import type { ListedModel } from '#/types'
import type { ModelListEntry } from '~/types'

const versionedImageModel = /^gpt-image-(\d+(?:\.\d+)*)/

const datedSnapshot = /-\d{4}-\d{2}-\d{2}$/

function versionParts(id: string): number[] {
  return (versionedImageModel.exec(id)?.[1] ?? '').split('.').map(Number)
}

function compareVersions(left: number[], right: number[]): number {
  const length = Math.max(left.length, right.length)
  const differences = Array.from({ length }, (_, i) => (left[i] ?? 0) - (right[i] ?? 0))

  return differences.find((d) => d !== 0) ?? 0
}

export function latestModels(models: ListedModel[]): ListedModel[] {
  const eligible = models
    .filter((m) => versionedImageModel.test(m.id))
    .filter((m) => !datedSnapshot.test(m.id))
    .filter((m) => !m.shutdownDate)

  const [highestVersion] = eligible
    .map((m) => versionParts(m.id))
    .sort((l, r) => compareVersions(r, l))

  return eligible.filter((m) => compareVersions(versionParts(m.id), highestVersion) === 0)
}

export function missingModelNames(models: ListedModel[], modelList: ModelListEntry[]): string[] {
  const listedNames = new Set(modelList.map((e) => e.name))
  const uniqueIds = [...new Set(models.map((m) => m.id))]

  return uniqueIds.filter((i) => !listedNames.has(i))
}
