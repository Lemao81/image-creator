import type { ListedModel } from '#/types'
import type { ModelListEntry } from '~/types'

const versionedImageModel = /^gpt-image-(\d+(?:\.\d+)*)/

const datedSnapshot = /-\d{4}-\d{2}-\d{2}$/

function versionParts(id: string): number[] {
  return (versionedImageModel.exec(id)?.[1] ?? '').split('.').map(Number)
}

function compareVersions(left: number[], right: number[]): number {
  const length = Math.max(left.length, right.length)
  const differences = Array.from({ length }, (_, index) => (left[index] ?? 0) - (right[index] ?? 0))

  return differences.find((difference) => difference !== 0) ?? 0
}

export function latestModels(models: ListedModel[]): ListedModel[] {
  const eligible = models
    .filter((model) => versionedImageModel.test(model.id))
    .filter((model) => !datedSnapshot.test(model.id))
    .filter((model) => !model.shutdownDate)

  const [highestVersion] = eligible
    .map((model) => versionParts(model.id))
    .sort((left, right) => compareVersions(right, left))

  return eligible.filter((model) => compareVersions(versionParts(model.id), highestVersion) === 0)
}

export function missingModelNames(models: ListedModel[], modelList: ModelListEntry[]): string[] {
  const listedNames = new Set(modelList.map((entry) => entry.name))
  const uniqueIds = [...new Set(models.map((model) => model.id))]

  return uniqueIds.filter((id) => !listedNames.has(id))
}
