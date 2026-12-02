import { describe, expect, it } from "vitest";
import { FILTROS_VAZIOS, passaNoFiltro, type ItemFiltravel } from "./filtros";

const item: ItemFiltravel = {
  escolaridade: "Médio",
  distanciaParadaM: 350,
  turnosDisponiveis: ["1º turno", "2º turno"],
  candidaturas: ["V1"],
  compatibilidadePorVaga: { V1: "Compatível", V2: "Realocável", V3: "Incompatível" },
};

describe("filtros de candidatos", () => {
  it("sem filtro, passa", () => {
    expect(passaNoFiltro(item, FILTROS_VAZIOS)).toBe(true);
  });

  it("escolaridade", () => {
    expect(passaNoFiltro(item, { ...FILTROS_VAZIOS, escolaridades: ["Médio", "Técnico"] })).toBe(true);
    expect(passaNoFiltro(item, { ...FILTROS_VAZIOS, escolaridades: ["Superior"] })).toBe(false);
  });

  it("distância até a parada", () => {
    expect(passaNoFiltro(item, { ...FILTROS_VAZIOS, distanciaMaxM: 400 })).toBe(true);
    expect(passaNoFiltro(item, { ...FILTROS_VAZIOS, distanciaMaxM: 200 })).toBe(false);
    expect(passaNoFiltro({ ...item, distanciaParadaM: null }, { ...FILTROS_VAZIOS, distanciaMaxM: 800 })).toBe(false);
  });

  it("turnos: disponível em pelo menos um dos escolhidos", () => {
    expect(passaNoFiltro(item, { ...FILTROS_VAZIOS, turnos: ["2º turno", "Comercial"] })).toBe(true);
    expect(passaNoFiltro(item, { ...FILTROS_VAZIOS, turnos: ["Comercial"] })).toBe(false);
  });

  it("vaga: só Compatível ou Realocável", () => {
    expect(passaNoFiltro(item, { ...FILTROS_VAZIOS, vagaId: "V2" })).toBe(true);
    expect(passaNoFiltro(item, { ...FILTROS_VAZIOS, vagaId: "V3" })).toBe(false);
  });

  it("candidatura: na vaga escolhida ou em qualquer uma", () => {
    expect(passaNoFiltro(item, { ...FILTROS_VAZIOS, soComCandidatura: true })).toBe(true);
    expect(passaNoFiltro(item, { ...FILTROS_VAZIOS, soComCandidatura: true, vagaId: "V1" })).toBe(true);
    expect(passaNoFiltro(item, { ...FILTROS_VAZIOS, soComCandidatura: true, vagaId: "V2" })).toBe(false);
    expect(passaNoFiltro({ ...item, candidaturas: [] }, { ...FILTROS_VAZIOS, soComCandidatura: true })).toBe(false);
  });
});
