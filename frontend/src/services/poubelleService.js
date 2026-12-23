

import { apiRequest } from "./api";

// Récupérer toutes les poubelles
export async function getPoubelles() {
  return await apiRequest("/poubelles");
}

// Ajouter une poubelle
export async function createPoubelle(poubelle) {
  return await apiRequest("/poubelles", {
    method: "POST",
    body: JSON.stringify(poubelle),
  });
}

// Modifier une poubelle
export async function updatePoubelle(id, poubelle) {
  return await apiRequest(`/poubelles/${id}`, {
    method: "PUT",
    body: JSON.stringify(poubelle),
  });
}

// Supprimer une poubelle
export async function deletePoubelle(id) {
  return await apiRequest(`/poubelles/${id}`, {
    method: "DELETE",
  });
}
// Vider une poubelle
export async function emptyPoubelle(id) {
  return await apiRequest(`/poubelles/${id}/empty`, {
    method: "PATCH",
  });
}