import { describe, expect, it } from "vitest";
import { vagas } from "@/data/vagas";
import { avaliarVaga } from "./avaliacao";
import { FILTROS_VAZIOS, passaNoFiltro } from "./filtros";
import { apto, dependeDeSugestao, ordenar } from "./ordenacao";

const v1 = avaliarVaga(vagas.find((v) => v.id === "V1")!);
const ids = (lista: typeof v1) => lista.map((a) => a.candidato.id);
const de = (id: string) => v1.find((a) => a.candidato.id === id)!;

describe("ordenações do ranking", () => {
  it("score mantém o ranking com C1 no topo", () => {
    expect(ids(ordenar(v1, "score"))[0]).toBe("C1");
  });

  it("rota mais próxima coloca C3 no topo da V1", () => {
    expect(ids(ordenar(v1, "parada"))[0]).toBe("C3");
  });

  it("menor deslocamento deixa quem não tem ida no fim", () => {
    const lista = ordenar(v1, "tempo");
    const semIda = lista.findIndex((a) => !a.transporte.ida);
    expect(lista.slice(semIda).every((a) => !a.transporte.ida)).toBe(true);
  });

  it("experiência coloca C2 (5 anos) no topo", () => {
    expect(ids(ordenar(v1, "experiencia"))[0]).toBe("C2");
  });
});

describe("filtros dentro da vaga", () => {
  const item = (id: string) => {
    const a = de(id);
    return {
      escolaridade: a.candidato.escolaridade,
      distanciaParadaM: a.transporte.paradaReferencia?.distanciaM ?? null,
      turnosDisponiveis: a.candidato.turnosDisponiveis,
      candidaturas: a.candidato.candidaturas,
      compatibilidadePorVaga: { V1: a.compatibilidade },
      chegaNoTurnoPrincipal: a.transporte.situacao !== "Inviável",
      apto: apto(a),
      dependeDeSugestao: dependeDeSugestao(a),
    };
  };

  it("só viáveis de transporte tira C2 e C7", () => {
    const f = { ...FILTROS_VAZIOS, soViaveis: true };
    expect(passaNoFiltro(item("C1"), f)).toBe(true);
    expect(passaNoFiltro(item("C2"), f)).toBe(false);
    expect(passaNoFiltro(item("C7"), f)).toBe(false);
  });

  it("só 100% aptos tira C3 (sem NR-12)", () => {
    const f = { ...FILTROS_VAZIOS, soAptos: true };
    expect(passaNoFiltro(item("C1"), f)).toBe(true);
    expect(passaNoFiltro(item("C3"), f)).toBe(false);
  });

  it("sem incluir sugestões, saem C2 (realocável) e C3 (treinamento interno)", () => {
    const f = { ...FILTROS_VAZIOS, incluirComSugestao: false };
    expect(passaNoFiltro(item("C1"), f)).toBe(true);
    expect(passaNoFiltro(item("C2"), f)).toBe(false);
    expect(passaNoFiltro(item("C3"), f)).toBe(false);
  });
});
