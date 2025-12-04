import { useEffect, useState } from "react";
import type { Asociado } from "../types";

const RAW_JSON_URL = "https://raw.githubusercontent.com/managerrojo/COAVANCOL-Prueba-T-cnica-/main/IndexAsociados"; 

export function useAsociados() {
  const [data, setData] = useState<Asociado[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    fetch(RAW_JSON_URL)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const arr = Array.isArray(json) ? json : json.asociados ?? [];
        const normalized = arr.map((item: any) => ({
          id: item.id ?? item.asociadoId ?? `${item.identificacion ?? Math.random().toString(36).slice(2)}`,
          nombre: item.nombre ?? item.name ?? item.NOMBRE ?? "",
          identificacion: item.identificacion ?? item.document ?? "",
          estado_pipeline: item.estado_pipeline ?? item.estado ?? item.status ?? "",
          aporte_49900_pagado: item.aporte_49900_pagado ?? item.aporte49900Pagado ?? false,
          ...item,
        }));
        normalized.sort((a: any, b: any) =>
          (a.nombre || "").toLowerCase().localeCompare((b.nombre || "").toLowerCase())
        );
        if (mounted) {
          setData(normalized);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err.message || "Error fetching asociados");
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  return { data, loading, error, setData };
}
