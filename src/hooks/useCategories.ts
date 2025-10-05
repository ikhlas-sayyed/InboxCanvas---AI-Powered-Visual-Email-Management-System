import React from "react";
import { Category } from "../types";
import { http } from "../services/http";

export function useCategories(initial: Category[]) {
  const [categories, setCategories] = React.useState<Category[]>(initial);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const refresh = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await http.get<Category[]>("/categories");
      setCategories(res.data);
      setError(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const updatePosition = React.useCallback(async (id: string, x: number, y: number) => {
    setCategories(prev => prev.map(c => (c.id === id ? { ...c, position: { x, y } as any } : c)));
    try {
      await http.post(`/categories/${id}/position`, { x, y });
    } catch {
      // best-effort
    }
  }, []);

  return { categories, setCategories, refresh, updatePosition, loading, error };
}


