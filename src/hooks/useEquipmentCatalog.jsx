import { useEffect, useState } from "react";
import {
  loadCatalog,
  subscribe,
  catalogTypes,
  catalogModelsFor,
  catalogComponentsFor,
  catalogDefaultSpecsFor,
  catalogReady,
} from "@/lib/equipmentCatalog";

/** Hook reativo ao catálogo de Fichas Técnicas (re-renderiza quando o catálogo carrega). */
export default function useEquipmentCatalog() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const unsub = subscribe(() => setTick((t) => t + 1));
    loadCatalog();
    return unsub;
  }, []);
  return {
    types: catalogTypes(),
    modelsFor: catalogModelsFor,
    componentsFor: catalogComponentsFor,
    defaultSpecsFor: catalogDefaultSpecsFor,
    ready: catalogReady(),
  };
}