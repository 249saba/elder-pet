"use client";

import { useAppSelector } from "../../../../redux/store";

type ApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export function useApiRequest() {
  const token = useAppSelector((state) => state?.auth?.accessToken);

  const apiRequest = async <T = any>(
    url: string,
    method: ApiMethod,
    body?: any,
    headers?: any
  ): Promise<{ ok: boolean; status: number; data: T }> => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${url}`, {
        method,
        headers: {
          ...headers,
          Authorization: `Bearer ${token || ""}`,
        },
        body,
      });

      const data = await res.json().catch(() => ({})); 

      return { ok: res.ok, status: res.status, data };
    } catch (error) {
      console.error("API request failed:", error);
      throw error;
    }
  };

  return { apiRequest };
}
