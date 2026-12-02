import { describe, expect, it } from "vitest";
import { vagas } from "@/data/vagas";
import { avaliarVaga } from "./avaliacao";
import { campoCsv, rankingParaCsv } from "./csv";

describe("exportação CSV", () => {
  it("escapa aspas, ponto e vírgula e quebras de linha", () => {
    expect(campoCsv("simples")).toBe("simples");
    expect(campoCsv('diz "oi"')).toBe('"diz ""oi"""');
    expect(campoCsv("a;b")).toBe('"a;b"');
    expect(campoCsv("a\nb")).toBe('"a\nb"');
  });

  it("gera cabeçalho e uma linha por candidato, na ordem do ranking", () => {
    const v1 = vagas.find((v) => v.id === "V1")!;
    const ranking = avaliarVaga(v1);
    const linhas = rankingParaCsv(v1, ranking).replace("﻿", "").split("\r\n");
    expect(linhas).toHaveLength(ranking.length + 1);
    expect(linhas[0].startsWith("Posição;Candidato;")).toBe(true);
    expect(linhas[1].startsWith(`1;${ranking[0].candidato.nome};`)).toBe(true);
    expect(linhas[1].endsWith(`;${ranking[0].score};${ranking[0].scorePotencial}`)).toBe(true);
  });
});
