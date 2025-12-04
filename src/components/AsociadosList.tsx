import React, { useMemo, useState, useEffect } from "react";
import { useAsociados } from "../hooks/useAsociados";
import type { Asociado } from "../types";
import "bootstrap/dist/css/bootstrap.min.css";

const FILTERS = [
  "Todos",
  "Prospecto",
  "Expediente en Construcción",
  "Pendiente Jurídico",
  "Pendiente Cierre de Crédito",
] as const;

const ESTADOS_VALIDOS = [
  "Prospecto",
  "Expediente en Construcción",
  "Pendiente Jurídico",
  "Pendiente Cierre de Crédito",
  "Pendiente Firma y Litivo",
  "Pendiente Revisión Abogado",
  "Cartera Activa",
  "Desembolsado/Finalizado",
];

export const AsociadosList: React.FC = () => {
  const { data, loading, error } = useAsociados();
  const [asociadosLocales, setAsociadosLocales] = useState<Asociado[]>([]);
  const [filter, setFilter] = useState<typeof FILTERS[number]>("Todos");
  const [search, setSearch] = useState("");
  const [estadosLocales, setEstadosLocales] = useState<Record<string, string>>({});

  useEffect(() => {
    if (data) setAsociadosLocales(data);
  }, [data]);

  const filtered = useMemo(() => {
    if (!asociadosLocales) return [];
    let list = asociadosLocales;

    if (filter !== "Todos") list = list.filter(a => a.estado_pipeline === filter);

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        a =>
          (a.nombre || "").toLowerCase().includes(q) ||
          (a.identificacion || "").toLowerCase().includes(q) ||
          (a.estado_pipeline || "").toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""));
    return list;
  }, [asociadosLocales, filter, search]);

  function handleEstadoChange(asociadoId: string, nuevoEstado: string) {
    setEstadosLocales(prev => ({ ...prev, [asociadoId]: nuevoEstado }));
  }

  function handleActualizarEstado(asociadoId: string) {
    const nuevoEstado = estadosLocales[asociadoId];
    if (!nuevoEstado || nuevoEstado === "default") {
      alert("Seleccione un estado válido antes de confirmar");
      return;
    }

    setAsociadosLocales(prev =>
      prev.map(a =>
        a.id === asociadoId
          ? { ...a, estado_pipeline: nuevoEstado, ultima_actualizacion: new Date().toISOString() }
          : a
      )
    );

    alert(`Estado actualizado a "${nuevoEstado}"`);
    setEstadosLocales(prev => ({ ...prev, [asociadoId]: "" }));
  }

  if (loading) return <div className="p-3">Cargando asociados…</div>;
  if (error) return <div className="p-3 text-danger">Error: {error}</div>;
  if (!asociadosLocales || asociadosLocales.length === 0) return <div className="p-3">No hay asociados aún.</div>;

  return (
    <div className="p-3">
      <h2 className="mb-3">Asociados</h2>

      <div className="d-flex flex-wrap gap-2 mb-3 align-items-center">
        <label className="d-flex align-items-center gap-2">
          Filtrar:
          <select
            className="form-select form-select-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
          >
            {FILTERS.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
        </label>

        <label className="d-flex align-items-center gap-2">
          Buscar:
          <input
            className="form-control form-control-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar..."
          />
        </label>

        <div className="ms-auto text-muted" style={{ fontSize: 13 }}>
          Total: {filtered.length}
        </div>
      </div>

      <table className="table table-striped table-hover table-sm">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Identificación</th>
            <th>Estado Pipeline</th>
            <th>Actualizar Estado</th>
            <th>Última actualización</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map(a => (
            <tr key={a.id}>
              <td>{a.id}</td>
              <td>{a.nombre}</td>
              <td>{a.identificacion}</td>
              <td>{a.estado_pipeline}</td>
              <td>
                <div className="d-flex gap-2">
                  <select
                    className="form-select form-select-sm"
                    value={estadosLocales[a.id] || "default"}
                    onChange={(e) => handleEstadoChange(a.id, e.target.value)}
                  >
                    <option value="default" disabled>Seleccione...</option>
                    {ESTADOS_VALIDOS.filter(e => e !== a.estado_pipeline).map(e => (
                      <option key={e} value={e}>{e}</option>
                    ))}
                  </select>
                  <button className="btn btn-sm btn-primary" onClick={() => handleActualizarEstado(a.id)}>
                    Confirmar
                  </button>
                </div>
              </td>
              <td>{a.ultima_actualizacion ? new Date(a.ultima_actualizacion).toLocaleString() : "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
