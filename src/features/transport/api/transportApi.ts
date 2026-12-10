import { z } from 'zod';
import { apiRequest } from '@/lib/httpClient';
import type { TransportActionPayload } from '@/mocks/operationsStore';
import {
  transportMissionDtoSchema,
  transportVehicleDtoSchema,
  type TransportMissionDto,
  type TransportVehicleDto,
} from '@/types/operations';

const missionsListSchema = z.object({
  items: z.array(transportMissionDtoSchema),
  total: z.number().int().nonnegative(),
});

const vehiclesListSchema = z.object({
  items: z.array(transportVehicleDtoSchema),
  total: z.number().int().nonnegative(),
});

export async function fetchTransportMissions(signal?: AbortSignal) {
  return apiRequest({
    method: 'GET',
    path: '/transport/missions',
    schema: missionsListSchema,
    signal,
  });
}

export async function createTransportMissionApi(payload: {
  orderReference?: string;
  cargoSummary: string;
  requesterName?: string;
  pickupCommune: string;
  pickupAddressText: string;
  dropoffCommune: string;
  dropoffAddressText: string;
  requestedDateLabel: string;
}): Promise<TransportMissionDto> {
  return apiRequest({
    method: 'POST',
    path: '/transport/missions',
    body: payload,
    schema: transportMissionDtoSchema,
  });
}

export async function submitTransportActionApi(
  missionId: string,
  payload: TransportActionPayload,
): Promise<TransportMissionDto> {
  return apiRequest({
    method: 'POST',
    path: `/transport/missions/${encodeURIComponent(missionId)}/action`,
    body: payload,
    schema: transportMissionDtoSchema,
  });
}

export async function fetchTransportVehicles(signal?: AbortSignal) {
  return apiRequest({
    method: 'GET',
    path: '/transport/vehicles',
    schema: vehiclesListSchema,
    signal,
  });
}

export async function addTransportVehicleApi(payload: {
  label: string;
  vehicleType: TransportVehicleDto['vehicleType'];
  capacityLabel: string;
  plateHint: string;
  coveredCommunes: string[];
}): Promise<TransportVehicleDto> {
  return apiRequest({
    method: 'POST',
    path: '/transport/vehicles',
    body: payload,
    schema: transportVehicleDtoSchema,
  });
}
