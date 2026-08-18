import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { ApiResponse, ApiError } from '@/types/api';
import { apiClient } from './apiClient';

export interface ApiRequestOptions<TData = unknown> extends Omit<
  AxiosRequestConfig,
  'data' | 'params'
> {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  data?: TData;
  params?: Record<string, unknown>;
  pathParams?: Record<string, string | number>;
  isFormData?: boolean;
}

/**
 * Replaces :pathParam in the URL with corresponding values from pathParams map
 */
export const interpolateUrl = (
  url: string,
  pathParams?: Record<string, string | number>
): string => {
  if (!pathParams) return url;
  let interpolated = url;
  Object.entries(pathParams).forEach(([key, value]) => {
    interpolated = interpolated.replace(
      new RegExp(`:${key}\\b`, 'g'),
      encodeURIComponent(String(value))
    );
  });
  return interpolated;
};

/**
 * Serializes query parameters including arrays (e.g. tags=a&tags=b or comma-separated)
 */
export const serializeQueryParams = (
  params?: Record<string, unknown>
): URLSearchParams => {
  const searchParams = new URLSearchParams();
  if (!params) return searchParams;

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;

    if (Array.isArray(value)) {
      value.forEach((item) => {
        searchParams.append(key, String(item));
      });
    } else if (typeof value === 'object') {
      searchParams.append(key, JSON.stringify(value));
    } else {
      searchParams.append(key, String(value));
    }
  });

  return searchParams;
};

/**
 * Typed generic API wrapper
 */
export async function api<TResponse = unknown, TData = unknown>(
  options: ApiRequestOptions<TData>
): Promise<ApiResponse<TResponse>> {
  const {
    url,
    method = 'GET',
    data,
    params,
    pathParams,
    isFormData = false,
    headers = {},
    ...restConfig
  } = options;

  const targetUrl = interpolateUrl(url, pathParams);
  const serializedParams = serializeQueryParams(params);
  const queryString = serializedParams.toString();
  const finalUrl = queryString ? `${targetUrl}?${queryString}` : targetUrl;

  let requestData: unknown = data;
  const requestHeaders = { ...headers };

  if (data instanceof FormData) {
    // FormData: let Axios / browser set the correct multipart/form-data boundary.
    // Must explicitly unset Content-Type so the axios instance default
    // (application/json) does not override it.
    requestData = data;
    delete requestHeaders['Content-Type'];
  } else if (
    isFormData &&
    data &&
    typeof data === 'object'
  ) {
    const formData = new FormData();
    Object.entries(data as Record<string, unknown>).forEach(([key, val]) => {
      if (val instanceof File || val instanceof Blob) {
        formData.append(key, val);
      } else if (Array.isArray(val)) {
        val.forEach((item) => formData.append(`${key}[]`, String(item)));
      } else if (val !== undefined && val !== null) {
        formData.append(key, String(val));
      }
    });
    requestData = formData;
    delete requestHeaders['Content-Type'];
  }

  try {
    const response: AxiosResponse<ApiResponse<TResponse>> = await apiClient({
      url: finalUrl,
      method,
      data: requestData,
      headers: {
        ...requestHeaders,
        // If we cleared Content-Type above (FormData), pass undefined so
        // Axios removes the instance-level default for this single request.
        ...(requestData instanceof FormData
          ? { 'Content-Type': undefined }
          : {}),
      },
      ...restConfig,
    });

    return response.data;
  } catch (error: any) {
    const apiError: ApiError = {
      code: error.response?.data?.error?.code || 'UNKNOWN_ERROR',
      message:
        error.response?.data?.error?.message ||
        error.message ||
        'An unexpected error occurred',
      details: error.response?.data?.error?.details || error.response?.data,
      status: error.response?.status || 500,
    };
    throw apiError;
  }
}
