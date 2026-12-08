import { describe, expect, it } from "vitest";
import { AGENTE_RODOU_EM, colaboradores, DIA_DO_ESPELHO, EMAIL_RH, leitores, passagens } from "@/data/ponto";
import { espelhoDoDia, rodarAgente, type Colaborador, type Passagem } from "@/lib/ponto";

const DIA = "2026-12-07";
const op: Colaborador = {
  matricula: "9",
  nome: "Teste Silva",
  setor: "Estamparia",
  turno: "1º turno", // 05:40 a 14:00
  email: "teste@example.com",
  emailGestor: "gestor@example.com",
};
const p = (leitor: string, hhmm: string): Passagem => ({ matricula: "9", leitor, horario: `${DIA}T${hhmm}` });
const agente = (ps: Passagem[], agora = `${DIA}T23:00`) =>
  rodarAgente([espelhoDoDia(op, DIA, ps, leitores)], agora, "rh@example.com");

describe("espelho do dia", () => {
  it("primeiro ponto é a entrada, o segundo a saída, e calcula a jornada", () => {
    const e = espelhoDoDia(op, DIA, [p("PONTO-PR1", "14:01"), p("CAT-P1", "05:20"), p("PONTO-PR1", "05:35")], leitores);
    expect(e.entrada?.horario).toBe(`${DIA}T05:35`);
    expect(e.saida?.horario).toBe(`${DIA}T14:01`);
    expect(e.jornadaMin).toBe(8 * 60 + 26);
    expect(e.linhaDoTempo.map((x) => x.leitor)).toEqual(["CAT-P1", "PONTO-PR1", "PONTO-PR1"]);
  });

  it("até 10 min além do turno não é hora extra; acima disso conta tudo", () => {
    expect(espelhoDoDia(op, DIA, [p("PONTO-PR1", "05:35"), p("PONTO-PR1", "14:05")], leitores).horaExtraMin).toBe(0);
    expect(espelhoDoDia(op, DIA, [p("PONTO-PR1", "05:40"), p("PONTO-PR1", "15:00")], leitores).horaExtraMin).toBe(60);
  });
});

describe("agente de ponto", () => {
  it("dia certinho, com café antes do ponto, não gera e-mail", () => {
    expect(agente([p("CAT-P1", "05:20"), p("REFEITORIO", "05:22"), p("PONTO-PR1", "05:36"), p("PONTO-PR1", "14:02")])).toEqual([]);
  });

  it("café depois do ponto avisa o colaborador com cópia para o gestor", () => {
    const [e] = agente([p("PONTO-PR1", "05:33"), p("REFEITORIO", "05:41"), p("PONTO-PR1", "14:00")]);
    expect(e.regra).toBe("CAFE_DEPOIS_DO_PONTO");
    expect(e.para).toBe("teste@example.com");
    expect(e.cc).toEqual(["gestor@example.com"]);
    expect(e.corpo).toContain("05:41");
  });

  it("almoço no refeitório não é café depois do ponto", () => {
    expect(agente([p("PONTO-PR1", "05:36"), p("REFEITORIO", "09:30"), p("PONTO-PR1", "14:00")])).toEqual([]);
  });

  it("cobra a saída só depois do prazo após o fim do turno", () => {
    const ps = [p("PONTO-PR1", "05:35"), p("CAT-P1", "14:08")];
    expect(agente(ps, `${DIA}T14:20`)).toEqual([]);
    const [e] = agente(ps, `${DIA}T14:31`);
    expect(e.regra).toBe("SAIDA_NAO_BATIDA");
    expect(e.corpo).toContain("Catraca da Portaria 1 às 14:08");
  });

  it("catraca sem nenhum ponto avisa o colaborador com cópia para o RH", () => {
    const [e] = agente([p("CAT-P2", "05:30"), p("CAT-P2", "14:10")]);
    expect(e.regra).toBe("SEM_PONTO");
    expect(e.cc).toEqual(["rh@example.com"]);
  });

  it("hora extra e atraso vão para o gestor", () => {
    expect(agente([p("PONTO-PR1", "05:40"), p("PONTO-PR1", "15:00")]).map((e) => [e.regra, e.para])).toEqual([
      ["HORA_EXTRA", "gestor@example.com"],
    ]);
    expect(agente([p("PONTO-PR1", "06:04"), p("PONTO-PR1", "14:01")]).map((e) => e.regra)).toEqual(["ATRASO"]);
  });

  it("nos dados de exemplo, cada caso dispara a regra esperada", () => {
    const espelhos = colaboradores.map((c) => espelhoDoDia(c, DIA_DO_ESPELHO, passagens, leitores));
    const regras = rodarAgente(espelhos, AGENTE_RODOU_EM, EMAIL_RH).map((e) => `${e.matricula} ${e.regra}`);
    expect(regras).toEqual([
      "1002 CAFE_DEPOIS_DO_PONTO",
      "1003 SAIDA_NAO_BATIDA",
      "1004 HORA_EXTRA",
      "1006 ATRASO",
      "1007 SEM_PONTO",
      "1008 CAFE_DEPOIS_DO_PONTO",
      "1008 HORA_EXTRA",
    ]);
  });
});
