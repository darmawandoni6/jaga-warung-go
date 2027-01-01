import {
  getProfileMock,
  updateProfileMock as updateProfileStore,
  updateStoreSettingsMock as updateStoreSettingsStore,
} from '@/lib/user-store'
import type {
  UpdateProfileInput,
  UpdateStoreSettingsInput,
  UserMutationResult,
  UserRecord,
} from '@/types/user.types'

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

// Future integration point: replace these mock functions with API data sources.
export async function getProfileMockData(): Promise<UserRecord | null> {
  await delay(220)
  return getProfileMock()
}

export async function updateProfileMockData(
  input: UpdateProfileInput,
): Promise<UserMutationResult> {
  await delay(420)
  return updateProfileStore(input)
}

export async function updateStoreSettingsMockData(
  input: UpdateStoreSettingsInput,
): Promise<UserMutationResult> {
  await delay(480)
  return updateStoreSettingsStore(input)
}
