import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createLivestockGroupApi,
  createLivestockReminderApi,
  fetchCareRequests,
  fetchLivestockGroups,
  fetchVeterinarianDetail,
  fetchVeterinariansDirectory,
  patchVeterinarianAgenda,
  submitCareRequest,
  submitVetDecision,
  toggleLivestockReminderApi,
  type VetDirectoryFilters,
} from '@/features/veterinary/api/veterinaryApi';
import type { CreateCareRequestPayload, VetDecisionPayload } from '@/mocks/veterinaryStore';
import type {
  LivestockSpecies,
  SanitaryReminder,
  VetAvailabilityStatus,
  VetSlotDto,
} from '@/types/veterinary';

export function useVeterinariansDirectory(filters: VetDirectoryFilters) {
  return useQuery({
    queryKey: ['veterinarians', 'directory', filters],
    queryFn: ({ signal }) => fetchVeterinariansDirectory(filters, signal),
  });
}

export function useVeterinarianDetail(vetId: string | undefined) {
  return useQuery({
    queryKey: ['veterinarians', 'detail', vetId],
    queryFn: ({ signal }) => fetchVeterinarianDetail(vetId ?? '', signal),
    enabled: Boolean(vetId),
  });
}

export function useUpdateVetAgenda(vetId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patch: {
      availabilityStatus?: VetAvailabilityStatus;
      addSlot?: Omit<VetSlotDto, 'id'>;
      removeSlotId?: string;
    }) => patchVeterinarianAgenda(vetId, patch),
    onSuccess: (updated) => {
      queryClient.setQueryData(['veterinarians', 'detail', vetId], updated);
      void queryClient.invalidateQueries({ queryKey: ['veterinarians'] });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
    },
  });
}

export function useLivestockGroups(enabled = true) {
  return useQuery({
    queryKey: ['livestock', 'list'],
    queryFn: ({ signal }) => fetchLivestockGroups(signal),
    enabled,
  });
}

export function useCreateLivestockGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      species: LivestockSpecies;
      headCount: number;
      commune: string;
      notes?: string;
    }) => createLivestockGroupApi(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['livestock'] });
    },
  });
}

export function useAddLivestockReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (args: {
      groupId: string;
      payload: { title: string; dueDate: string; category: SanitaryReminder['category'] };
    }) => createLivestockReminderApi(args.groupId, args.payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['livestock'] });
    },
  });
}

export function useToggleLivestockReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (args: { groupId: string; reminderId: string }) =>
      toggleLivestockReminderApi(args.groupId, args.reminderId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['livestock'] });
    },
  });
}

export function useCareRequests(vetId?: string) {
  return useQuery({
    queryKey: ['appointments', 'list', vetId ?? 'owner'],
    queryFn: ({ signal }) => fetchCareRequests(vetId, signal),
  });
}

export function useCreateCareRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCareRequestPayload) => submitCareRequest(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

export function useVetDecision() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (args: { requestId: string; payload: VetDecisionPayload }) =>
      submitVetDecision(args.requestId, args.payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}
