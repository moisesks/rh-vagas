import { describe, expect, it } from "vitest";
import { alternarCandidatura, candidaturasEfetivas, lerSubstituicoes } from "./candidaturas";
import { lerPerfil, permissoes, rotaInicial, rotaPermitida } from "./perfil";

describe("candidaturas registradas", () => {
  it("sem substituição, vale a lista dos dados de exemplo", () => {
    expect(candidaturasEfetivas(["V1"], {}, "C1")).toEqual(["V1"]);
  });

  it("liga e desliga sem mexer no objeto original", () => {
    const original = {};
    const ligada = alternarCandidatura(["V1"], original, "C1", "V2");
    expect(ligada).toEqual({ C1: ["V1", "V2"] });
    expect(original).toEqual({});
    expect(candidaturasEfetivas(["V1"], ligada, "C1")).toEqual(["V1", "V2"]);
    // Voltar ao que era nos dados de exemplo apaga a substituição.
    expect(alternarCandidatura(["V1"], ligada, "C1", "V2")).toEqual({});
  });

  it("permite remover uma candidatura dos dados de exemplo", () => {
    expect(alternarCandidatura(["V1"], {}, "C1", "V1")).toEqual({ C1: [] });
  });

  it("ignora lixo salvo no navegador", () => {
    expect(lerSubstituicoes(null)).toEqual({});
    expect(lerSubstituicoes("{{")).toEqual({});
    expect(lerSubstituicoes("[1]")).toEqual({});
    expect(lerSubstituicoes('{"C1":["V1"],"C2":"x"}')).toEqual({ C1: ["V1"] });
  });
});

describe("perfil simulado", () => {
  it("recrutador faz tudo; gestor só lê; candidato só vê o próprio painel", () => {
    expect(permissoes({ tipo: "recrutador" }).registrarCandidatura).toBe(true);
    expect(permissoes({ tipo: "gestor" })).toMatchObject({ registrarCandidatura: false, verTodosOsCandidatos: true });
    expect(permissoes({ tipo: "candidato", candidatoId: "C1" }).verTodosOsCandidatos).toBe(false);
  });

  it("lê o perfil salvo e cai em recrutador se inválido", () => {
    expect(lerPerfil('{"tipo":"gestor"}', ["C1"])).toEqual({ tipo: "gestor" });
    expect(lerPerfil('{"tipo":"candidato","candidatoId":"C1"}', ["C1"])).toEqual({ tipo: "candidato", candidatoId: "C1" });
    expect(lerPerfil('{"tipo":"candidato","candidatoId":"X"}', ["C1"])).toEqual({ tipo: "recrutador" });
    expect(lerPerfil("lixo", [])).toEqual({ tipo: "recrutador" });
  });

  it("candidato é mandado para o próprio painel; os demais circulam livremente", () => {
    const c = { tipo: "candidato", candidatoId: "C2" } as const;
    expect(rotaPermitida(c, "/vaga/V1")).toBe("/candidato/C2");
    expect(rotaPermitida(c, "/candidato/C2")).toBeNull();
    expect(rotaPermitida({ tipo: "gestor" }, "/vaga/V1")).toBeNull();
    // A tela de login fica aberta para todos.
    expect(rotaPermitida(c, "/login")).toBeNull();
  });
});

describe("login simulado", () => {
  it("manda cada perfil para a sua página inicial", () => {
    expect(rotaInicial({ tipo: "recrutador" })).toBe("/painel");
    expect(rotaInicial({ tipo: "gestor" })).toBe("/painel");
    expect(rotaInicial({ tipo: "candidato", candidatoId: "C3" })).toBe("/candidato/C3");
  });
});
