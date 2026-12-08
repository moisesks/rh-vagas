import { describe, expect, it } from "vitest";
import { espelhoParaCsv } from "@/lib/csv";
import { AGENTE_RODOU_EM, colaboradores, DIA_DO_ESPELHO, EMAIL_RH, leitores, passagens } from "@/data/ponto";
import {
  AUTOMACOES_PADRAO,
  espelhoDoDia,
  lerAutomacoes,
  resumoPorSetor,
  rodarAutomacoes,
  type Automacao,
  type Colaborador,
  type Passagem,
} from "@/lib/ponto";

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
const agente = (ps: Passagem[], agora = `${DIA}T23:00`, automacoes: Automacao[] = AUTOMACOES_PADRAO) =>
  rodarAutomacoes(automacoes, [espelhoDoDia(op, DIA, ps, leitores)], agora, "rh@example.com");
const so = (gatilho: Automacao["gatilho"], mudar: Partial<Automacao> = {}): Automacao[] =>
  AUTOMACOES_PADRAO.filter((a) => a.gatilho === gatilho).map((a) => ({ ...a, ...mudar }));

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
    expect(e.gatilho).toBe("CAFE_DEPOIS_DO_PONTO");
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
    expect(e.gatilho).toBe("SAIDA_NAO_BATIDA");
    expect(e.corpo).toContain("Catraca da Portaria 1 às 14:08");
  });

  it("catraca sem nenhum ponto avisa o colaborador com cópia para o RH", () => {
    const [e] = agente([p("CAT-P2", "05:30"), p("CAT-P2", "14:10")]);
    expect(e.gatilho).toBe("SEM_PONTO");
    expect(e.cc).toEqual(["rh@example.com"]);
  });

  it("hora extra e atraso vão para o gestor", () => {
    expect(agente([p("PONTO-PR1", "05:40"), p("PONTO-PR1", "15:00")]).map((e) => [e.gatilho, e.para])).toEqual([
      ["HORA_EXTRA", "gestor@example.com"],
    ]);
    expect(agente([p("PONTO-PR1", "06:04"), p("PONTO-PR1", "14:01")]).map((e) => e.gatilho)).toEqual(["ATRASO"]);
  });

  it("automação desligada, de outro setor ou sem destinatário não dispara", () => {
    const ps = [p("PONTO-PR1", "05:40"), p("PONTO-PR1", "15:00")];
    expect(agente(ps, undefined, so("HORA_EXTRA", { ativa: false }))).toEqual([]);
    expect(agente(ps, undefined, so("HORA_EXTRA", { setor: "Qualidade" }))).toEqual([]);
    expect(agente(ps, undefined, so("HORA_EXTRA", { setor: "Estamparia" }))).toHaveLength(1);
    expect(agente(ps, undefined, so("HORA_EXTRA", { destinatarios: [] }))).toEqual([]);
  });

  it("o parâmetro em minutos muda quando o gatilho dispara", () => {
    const ps = [p("PONTO-PR1", "05:40"), p("PONTO-PR1", "15:00")]; // 60 min além do turno
    expect(agente(ps, undefined, so("HORA_EXTRA", { minutos: 60 }))).toEqual([]);
    expect(agente(ps, undefined, so("HORA_EXTRA", { minutos: 59 }))).toHaveLength(1);
    const cafe = [p("PONTO-PR1", "05:36"), p("REFEITORIO", "09:30"), p("PONTO-PR1", "14:00")];
    expect(agente(cafe, undefined, so("CAFE_DEPOIS_DO_PONTO", { minutos: 240 })).map((e) => e.gatilho)).toEqual([
      "CAFE_DEPOIS_DO_PONTO",
    ]);
  });

  it("o primeiro destinatário vai no Para e o texto muda se não for o colaborador", () => {
    const ps = [p("PONTO-PR1", "05:33"), p("REFEITORIO", "05:41"), p("PONTO-PR1", "14:00")];
    const [e] = agente(ps, undefined, so("CAFE_DEPOIS_DO_PONTO", { destinatarios: ["rh", "gestor", "colaborador"] }));
    expect(e.para).toBe("rh@example.com");
    expect(e.cc).toEqual(["gestor@example.com", "teste@example.com"]);
    expect(e.corpo.startsWith("Teste Silva bateu o ponto")).toBe(true);
  });

  it("automações salvas inválidas voltam para as padrão", () => {
    expect(lerAutomacoes(null)).toBe(AUTOMACOES_PADRAO);
    expect(lerAutomacoes("{quebrado")).toBe(AUTOMACOES_PADRAO);
    expect(lerAutomacoes(JSON.stringify([{ id: "X", nome: "x", gatilho: "INVENTADO", minutos: 1, destinatarios: [] }]))).toBe(
      AUTOMACOES_PADRAO,
    );
    const uma = [{ ...AUTOMACOES_PADRAO[0], nome: "Minha" }];
    expect(lerAutomacoes(JSON.stringify(uma))).toEqual(uma);
  });

  it("nos dados de exemplo, cada caso dispara a regra esperada", () => {
    const espelhos = colaboradores.map((c) => espelhoDoDia(c, DIA_DO_ESPELHO, passagens, leitores));
    const regras = rodarAutomacoes(AUTOMACOES_PADRAO, espelhos, AGENTE_RODOU_EM, EMAIL_RH).map((e) => `${e.matricula} ${e.gatilho}`);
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

describe("resumos do dia", () => {
  const espelhos = colaboradores.map((c) => espelhoDoDia(c, DIA_DO_ESPELHO, passagens, leitores));

  it("soma hora extra, atraso e pontos incompletos por setor", () => {
    expect(resumoPorSetor(espelhos)).toEqual([
      { setor: "Estamparia", colaboradores: 3, horaExtraMin: 58, atrasoMin: 0, incompletos: 0 },
      { setor: "Expedição", colaboradores: 1, horaExtraMin: 0, atrasoMin: 0, incompletos: 1 },
      { setor: "Qualidade", colaboradores: 2, horaExtraMin: 84, atrasoMin: 0, incompletos: 0 },
      { setor: "Solda", colaboradores: 2, horaExtraMin: 0, atrasoMin: 24, incompletos: 1 },
    ]);
  });

  it("exporta o espelho em CSV com a situação da hora extra", () => {
    const csv = espelhoParaCsv(DIA_DO_ESPELHO, espelhos, (m) => (m === "1004" ? "Aprovada" : "Pendente"));
    const linhas = csv.replace("\uFEFF", "").split("\r\n");
    expect(linhas).toHaveLength(9);
    expect(linhas[0]).toContain("Hora extra (min);Hora extra");
    expect(linhas.find((l) => l.includes("Diego"))).toContain(";13:52;23:10;558;58;Aprovada;0;");
    expect(linhas.find((l) => l.includes("Carla"))).toContain(";05:35;;;0;;0;");
  });
});
