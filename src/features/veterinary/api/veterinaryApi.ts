import { z } from 'zod';
import { apiRequest } from '@/lib/httpClient';
import type { CreateCareRequestPayload, VetDecisionPayload } from '@/mocks/veterinaryStore';
import {
  careRequestDtoSchema,
  livestockGroupDtoSchema,
  veterinarianDetailDtoSchema,
  type CareRequestDto,
  type LivestockGroupDto,
  type LivestockSpecies,
  type SanitaryReminder,
  type VetAvailabilityStatus,
  type VeterinarianDetailDto,
  type VetSlotDto,
} from '@/types/veterinary';

const veterinariansListSchema = z.object({
  items: z.array(veterinarianDetailDtoSchema),
  total: z.number().int().nonnegative(),
});

const livestockListSchema = z.object({
  items: z.array(livestockGroupDtoSchema),
  total: z.number().int().nonnegative(),
});

const appointmentsListSchema = z.object({
  items: z.array(careRequestDtoSchema),
  total: z.number().int().nonnegative(),
});

export interface VetDirectoryFilters {
  q?: string;
  commune?: string;
  department?: string;
  specialite?: string;
  availability?: string;
  verifiedOnly?: boolean;
}

export async function fetchVeterinariansDirectory(
  filters: VetDirectoryFilters,
  signal?: AbortSignal,
): Promise<{ items: VeterinarianDetailDto[]; total: number }> {
  return apiRequest({
    path: '/veterinarians',
    query: {
      q: filters.q || undefined,
      commune: filters.commune || undefined,
      department: filters.department || undefined,
      specialite: filters.specialite || undefined,
      availability: filters.availability || undefined,
      verifiedOnly: filters.verifiedOnly ? true : undefined,
    },
    schema: veterinariansListSchema,
    signal,
  });
}

export async function fetchVeterinarianDetail(
  vetId: string,
  signal?: AbortSignal,
): Promise<VeterinarianDetailDto> {
  return apiRequest({
    path: `/veterinarians/${encodeURIComponent(vetId)}`,
    schema: veterinarianDetailDtoSchema,
    signal,
  });
}

export async function patchVeterinarianAgenda(
  vetId: string,
  patch: {
    availabilityStatus?: VetAvailabilityStatus;
    addSlot?: Omit<VetSlotDto, 'id'>;
    removeSlotId?: string;
  },
): Promise<VeterinarianDetailDto> {
  return apiRequest({
    path: `/veterinarians/${encodeURIComponent(vetId)}/agenda`,
    method: 'PATCH',
    body: patch,
    schema: veterinarianDetailDtoSchema,
  });
}

export async function fetchLivestockGroups(
  signal?: AbortSignal,
): Promise<{ items: LivestockGroupDto[]; total: number }> {
  return apiRequest({
    path: '/livestock',
    schema: livestockListSchema,
    signal,
  });
}

export async function createLivestockGroupApi(payload: {
  name: string;
  species: LivestockSpecies;
  headCount: number;
  commune: string;
  notes?: string;
}): Promise<LivestockGroupDto> {
  return apiRequest({
    path: '/livestock',
    method: 'POST',
    body: payload,
    schema: livestockGroupDtoSchema,
  });
}

export async function createLivestockReminderApi(
  groupId: string,
  payload: { title: string; dueDate: string; category: SanitaryReminder['category'] },
): Promise<LivestockGroupDto> {
  return apiRequest({
    path: `/livestock/${encodeURIComponent(groupId)}/reminders`,
    method: 'POST',
    body: payload,
    schema: livestockGroupDtoSchema,
  });
}

export async function toggleLivestockReminderApi(
  groupId: string,
  reminderId: string,
): Promise<LivestockGroupDto> {
  return apiRequest({
    path: `/livestock/${encodeURIComponent(groupId)}/reminders/${encodeURIComponent(reminderId)}/toggle`,
    method: 'POST',
    schema: livestockGroupDtoSchema,
  });
}

export async function fetchCareRequests(
  vetId?: string,
  signal?: AbortSignal,
): Promise<{ items: CareRequestDto[]; total: number }> {
  return apiRequest({
    path: '/appointments',
    query: { vetId },
    schema: appointmentsListSchema,
    signal,
  });
}

export async function submitCareRequest(
  payload: CreateCareRequestPayload,
): Promise<CareRequestDto> {
  return apiRequest({
    path: '/appointments',
    method: 'POST',
    body: payload,
    schema: careRequestDtoSchema,
  });
}

export async function submitVetDecision(
  requestId: string,
  payload: VetDecisionPayload,
): Promise<CareRequestDto> {
  return apiRequest({
    path: `/appointments/${encodeURIComponent(requestId)}/decision`,
    method: 'POST',
    body: payload,
    schema: careRequestDtoSchema,
  });
}
