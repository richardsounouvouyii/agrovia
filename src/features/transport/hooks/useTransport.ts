import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addTransportVehicleApi,
  createTransportMissionApi,
  fetchTransportMissions,
  fetchTransportVehicles,
  submitTransportActionApi,
} from '@/features/transport/api/transportApi';
import type { TransportActionPayload } from '@/mocks/operationsStore';
import type { TransportVehicleDto } from '@/types/operations';

export function useTransportMissions() {
  return useQuery({
    queryKey: ['transport', 'missions'],
    queryFn: ({ signal }) => fetchTransportMissions(signal),
  });
}

export function useTransportVehicles() {
  return useQuery({
    queryKey: ['transport', 'vehicles'],
    queryFn: ({ signal }) => fetchTransportVehicles(signal),
  });
}

export function useCreateTransportMission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createTransportMissionApi,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['transport', 'missions'] });
    },
  });
}

export function useTransportAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      missionId,
      payload,
    }: {
      missionId: string;
      payload: TransportActionPayload;
    }) => submitTransportActionApi(missionId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['transport', 'missions'] });
    },
  });
}

export function useAddTransportVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      label: string;
      vehicleType: TransportVehicleDto['vehicleType'];
      capacityLabel: string;
      plateHint: string;
      coveredCommunes: string[];
    }) => addTransportVehicleApi(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['transport', 'vehicles'] });
    },
  });
}
