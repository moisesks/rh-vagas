import { describe, expect, it } from "vitest";
import { candidatos } from "@/data/candidatos";
import { linhas } from "@/data/linhas";
import { turnos } from "@/data/empresa";
import { importarGtfs, lerCsv, linhasParaGtfs } from "./gtfs";
import { avaliarTransporte } from "./transporte";

describe("GTFS", () => {
  const feed = linhasParaGtfs(linhas);

  it("lê CSV com aspas, vírgulas, BOM e CRLF", () => {
    expect(lerCsv('﻿a,b\r\n"x, y","diz ""oi"""\r\n')).toEqual([{ a: "x, y", b: 'diz "oi"' }]);
  });

  it("exporta e importa de volta as mesmas linhas (ida de ida e volta)", () => {
    const volta = importarGtfs(feed);
    expect(volta).toHaveLength(linhas.length);
    for (const original of linhas) {
      const l = volta.find((x) => x.id === original.id)!;
      expect(l.nome).toBe(original.nome);
      expect(l.cor.toLowerCase()).toBe(original.cor.toLowerCase());
      expect(l.paradas).toEqual(original.paradas);
      expect(l.partidasIda).toEqual(original.partidasIda);
      expect(l.partidasVolta).toEqual(original.partidasVolta);
      expect(l.horariosFimDeSemana).toEqual(original.horariosFimDeSemana);
    }
  });

  it("o transporte calculado com as linhas importadas é igual ao dos dados originais", () => {
    const importadas = importarGtfs(feed);
    for (const c of candidatos) {
      for (const turno of Object.values(turnos)) {
        const a = avaliarTransporte(c, turno, linhas);
        const b = avaliarTransporte(c, turno, importadas);
        expect([b.situacao, b.ida?.chegada, b.volta?.partida]).toEqual([a.situacao, a.ida?.chegada, a.volta?.partida]);
      }
    }
  });

  it("aceita horários depois da meia-noite (24:30) sem quebrar", () => {
    const f = { ...feed };
    f["stop_times.txt"] = f["stop_times.txt"].replace("05:10:00", "25:10:00");
    expect(() => importarGtfs(f)).not.toThrow();
  });
});
