import { api } from '@/lib/axios';
import {
  GarageDetail,
  GarageNearbyItem,
  GarageRating,
  GarageRequest,
  GarageResponse,
  NearbyGaragesParams,
  PageResponse,
} from '../types/garage.types';

export interface LocalImageAsset {
  uri: string;
  mimeType?: string;
}

function normalizeImageFile(asset: LocalImageAsset, prefix: string) {
  const normalizedUri =
    !asset.uri.startsWith('file://') && !asset.uri.startsWith('content://')
      ? `file://${asset.uri}`
      : asset.uri;

  const filename =
    normalizedUri.split('/').pop() || `${prefix}-${Date.now()}.jpg`;

  return {
    uri: normalizedUri,
    name: filename,
    type: asset.mimeType || 'image/jpeg',
  } as unknown as Blob;
}

export const garageService = {
  async getNearbyGarages({
    lat,
    lng,
    radius = 2,
    page = 0,
    size = 50,
  }: NearbyGaragesParams): Promise<GarageNearbyItem[]> {
    const { data } = await api.get<PageResponse<GarageNearbyItem>>(
      '/garages/nearby',
      {
        params: { lat, lng, radius, page, size },
      }
    );

    return data.content ?? [];
  },

  async getGarageById(id: string): Promise<GarageDetail> {
    const { data } = await api.get<GarageDetail>(`/garages/${id}`);
    return data;
  },

  async getGarageRating(garageId: string): Promise<GarageRating> {
    const { data } = await api.get<GarageRating>(`/garages/${garageId}/rating`);
    return data;
  },

  async getOwnerGarages(): Promise<GarageResponse[]> {
    const { data } = await api.get<GarageResponse[]>('/garages/owner');
    return Array.isArray(data) ? data : [];
  },

  async createGarage(payload: GarageRequest): Promise<GarageResponse> {
    const { data } = await api.post<GarageResponse>('/garages', payload);
    return data;
  },

  async updateGarage(
    garageId: string,
    payload: GarageRequest
  ): Promise<GarageResponse> {
    const { data } = await api.put<GarageResponse>(
      `/garages/${garageId}`,
      payload
    );
    return data;
  },

  async deleteGarage(garageId: string): Promise<void> {
    await api.delete(`/garages/${garageId}`);
  },

  async uploadGarageCoverImage(
    garageId: string,
    asset: LocalImageAsset
  ): Promise<GarageResponse> {
    const formData = new FormData();
    formData.append('file', normalizeImageFile(asset, 'cover'));

    const { data } = await api.patch<GarageResponse>(
      `/garages/${garageId}/cover-image/upload`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        transformRequest: (body) => body,
      }
    );

    return data;
  },

  async uploadGarageGalleryImages(
    garageId: string,
    assets: LocalImageAsset[]
  ): Promise<GarageResponse> {
    const formData = new FormData();
    assets.forEach((asset, index) => {
      formData.append('files', normalizeImageFile(asset, `gallery-${index}`));
    });

    const { data } = await api.post<GarageResponse>(
      `/garages/${garageId}/images/upload`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        transformRequest: (body) => body,
      }
    );

    return data;
  },

  async removeGarageGalleryImage(
    garageId: string,
    imageUrl: string
  ): Promise<GarageResponse> {
    const { data } = await api.delete<GarageResponse>(
      `/garages/${garageId}/images`,
      {
        params: { imageUrl },
      }
    );

    return data;
  },
};