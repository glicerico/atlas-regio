// SPDX-License-Identifier: GPL-3.0-or-later
export function nodo<K extends keyof HTMLElementTagNameMap>(
  tipo: K, props: Partial<HTMLElementTagNameMap[K]> = {}, texto?: string,
): HTMLElementTagNameMap[K] {
  const e = Object.assign(document.createElement(tipo), props)
  if (texto !== undefined) e.textContent = texto
  return e
}
export const buscarId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
