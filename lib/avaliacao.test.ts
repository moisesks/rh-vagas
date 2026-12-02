import { describe, expect, it } from "vitest";
import { vagas } from "@/data/vagas";
import { PESOS_PADRAO as pesosPadrao, normalizarPesos } from "@/config/pesos";
import { aplicarPesos, avaliarVaga, type Avaliacao } from "./avaliacao";
import { textoExperiencia, textoQualificacao } from "./texto";

const vaga = (id: string) => vagas.find((v) => v.id === id)!;
const de = (ranking: Avaliacao[], id: string) => ranking.find((a) => a.candidato.id === id)!;

describe("avaliação de uma vaga", () => {
  const v1 = avaliarVaga(vaga("V1"));

  it("avalia todos os candidatos do banco", () => {
    expect(v1).toHaveLength(10);
  });

  it("C1 atende todos os requisitos da V1 e tem experiência completa", () => {
    const c1 = de(v1, "C1");
    expect(c1.qualificacao.valor).toBe(100);
    expect(c1.qualificacao.precisaDeCurso).toBe(false);
    expect(c1.experiencia.valor).toBe(100);
    expect(textoQualificacao(c1)).toBe("3/3 requisitos — completo");
    expect(textoExperiencia(c1)).toBe("3a em prensa (desejado: 1 ano)");
  });

  it("C3 não tem NR-12: precisa de curso, mas não é eliminado", () => {
    const c3 = de(v1, "C3");
    expect(c3.qualificacao.faltantesObrigatorios).toEqual(["NR-12"]);
    expect(c3.qualificacao.precisaDeCurso).toBe(true);
    // Tem Ensino Médio (2 de 5 pontos).
    expect(c3.qualificacao.valor).toBe(40);
    expect(textoQualificacao(c3)).toBe("1/3 requisitos — falta NR-12, Leitura de desenho técnico");
    expect(textoExperiencia(c3)).toBe("4m em metalúrgica (desejado: 1 ano)");
  });

  it("escolaridade é hierárquica: Fundamental não atende Ensino Médio", () => {
    expect(de(v1, "C9").qualificacao.faltantesObrigatorios).toEqual(["ENSINO-MEDIO"]);
  });

  it("Técnico e Superior atendem Ensino Médio", () => {
    expect(de(v1, "C5").qualificacao.faltantesObrigatorios).not.toContain("ENSINO-MEDIO");
    expect(de(v1, "C8").qualificacao.faltantesObrigatorios).not.toContain("ENSINO-MEDIO");
  });

  it("só conta experiência nas áreas da vaga", () => {
    const c8 = de(avaliarVaga(vaga("V2")), "C8");
    expect(c8.experiencia.mesesRelevantes).toBe(8); // ignora os 12 meses em vendas
  });

  it("experiência acima do desejado fica em 100", () => {
    expect(de(v1, "C2").experiencia.valor).toBe(100);
  });

  it("ranking em ordem decrescente de Score dentro de cada grupo (chega / não chega)", () => {
    for (const inviavel of [false, true]) {
      const scores = v1.filter((a) => (a.transporte.situacao === "Inviável") === inviavel).map((a) => a.score);
      expect(scores).toEqual([...scores].sort((a, b) => b - a));
    }
  });
});

describe("score com transporte e proximidade", () => {
  const v1 = avaliarVaga(vaga("V1"));

  it("C1 é o primeiro da V1", () => {
    expect(v1[0].candidato.id).toBe("C1");
    expect(v1[0].transporte.situacao).toBe("Viável");
    expect(v1[0].score).toBe(100);
  });

  it("C2 é o mais experiente, mas não chega às 05:40: score 58", () => {
    const c2 = de(v1, "C2");
    expect(c2.transporte.situacao).toBe("Inviável");
    expect(c2.proximidade).toBe(20);
    expect(c2.score).toBe(58);
  });

  it("sem disponibilidade no turno principal, transporte e proximidade valem 0 (C6)", () => {
    const c6 = de(v1, "C6");
    expect(c6.disponivelNoTurnoPrincipal).toBe(false);
    expect(c6.contribuicoes.transporte).toBe(0);
    expect(c6.contribuicoes.proximidade).toBe(0);
  });

  it("inviáveis de transporte vão para o fim, mesmo com score maior", () => {
    const primeiroInviavel = v1.findIndex((a) => a.transporte.situacao === "Inviável");
    expect(v1.slice(primeiroInviavel).every((a) => a.transporte.situacao === "Inviável")).toBe(true);
    expect(primeiroInviavel).toBeGreaterThan(0);
  });

  it("C4 apertado na V2 recebe 60 pontos de transporte", () => {
    const c4 = de(avaliarVaga(vaga("V2")), "C4");
    expect(c4.transporte.situacao).toBe("Apertado");
    expect(c4.contribuicoes.transporte).toBeCloseTo(18);
  });
});

describe("compatibilidade de turno", () => {
  const v1 = avaliarVaga(vaga("V1"));

  it("C1 é Compatível na V1", () => {
    expect(de(v1, "C1").compatibilidade).toBe("Compatível");
    expect(de(v1, "C1").scorePotencial).toBe(de(v1, "C1").score);
  });

  it("C2 é Realocável para o 2º turno, chegando 13:35 pela Linha 40", () => {
    const c2 = de(v1, "C2");
    expect(c2.compatibilidade).toBe("Realocável");
    expect(c2.turnoSugerido?.turno).toBe("2º turno");
    expect(c2.turnoSugerido?.transporte.ida?.linha.id).toBe("L40");
    expect(c2.turnoSugerido?.transporte.ida?.chegada).toBe("13:35");
    expect(c2.score).toBe(58);
    expect(c2.scorePotencial).toBe(88);
  });

  it("C6 chega, mas só marcou o comercial: Sem disponibilidade", () => {
    expect(de(v1, "C6").compatibilidade).toBe("Sem disponibilidade");
  });

  it("C7 não chega em nenhum turno: Incompatível", () => {
    expect(de(v1, "C7").compatibilidade).toBe("Incompatível");
  });

  it("Apertado conta como chegar: C4 é Compatível na V2", () => {
    expect(de(avaliarVaga(vaga("V2")), "C4").compatibilidade).toBe("Compatível");
  });
});

describe("treinamento interno e curso externo", () => {
  const v1 = avaliarVaga(vaga("V1"));

  it("C3 sem NR-12: treinamento interno T1 (turma 08/12, antes da admissão)", () => {
    const c3 = de(v1, "C3");
    const nr12 = c3.sugestoesCurso.find((s) => s.requisito === "NR-12")!;
    expect(nr12.obrigatorio).toBe(true);
    expect(nr12.interno?.id).toBe("T1");
    expect(nr12.externo).toBeNull();
  });

  it("treinamento interno também cobre desejável: T3 para Leitura de desenho técnico", () => {
    const c3 = de(v1, "C3");
    expect(c3.sugestoesCurso.find((s) => s.requisito === "LEITURA-DESENHO")?.interno?.id).toBe("T3");
  });

  it("score potencial de C3 conta os requisitos cobertos por treinamento interno", () => {
    const c3 = de(v1, "C3");
    expect(c3.qualificacaoPotencial.valor).toBe(100);
    expect(c3.qualificacaoPotencial.precisaDeCurso).toBe(false);
    expect(c3.score).toBe(66);
    expect(c3.scorePotencial).toBe(87);
  });

  it("V3: NR-10 sugere o curso externo porque o T4 só tem turma depois da admissão", () => {
    const c1 = de(avaliarVaga(vaga("V3")), "C1");
    const nr10 = c1.sugestoesCurso.find((s) => s.requisito === "NR-10")!;
    expect(nr10.interno).toBeNull();
    expect(nr10.internoTarde?.id).toBe("T4");
    expect(nr10.externo?.instituicao).toBe("Escola Técnica Sinos");
  });

  it("Ensino Médio faltante fica sem curso sugerido", () => {
    const enm = de(v1, "C9").sugestoesCurso.find((s) => s.requisito === "ENSINO-MEDIO")!;
    expect(enm.interno).toBeNull();
    expect(enm.externo).toBeNull();
  });

  it("C2 continua com potencial 88 (só o turno alternativo)", () => {
    expect(de(v1, "C2").scorePotencial).toBe(88);
  });
});

describe("pesos editáveis", () => {
  const v1 = avaliarVaga(vaga("V1"));

  it("com os pesos padrão, aplicarPesos não muda nada", () => {
    for (const a of v1) {
      const r = aplicarPesos(a, pesosPadrao);
      expect(r.score).toBe(a.score);
      expect(r.scorePotencial).toBe(a.scorePotencial);
    }
  });

  it("peso só em experiência: C2 (o mais experiente) passa a empatar com o topo", () => {
    const so = normalizarPesos({ experiencia: 1 });
    const c2 = aplicarPesos(de(v1, "C2"), so);
    expect(c2.score).toBe(100);
  });

  it("peso só em transporte: C6 (sem disponibilidade) fica com 0", () => {
    const r = aplicarPesos(de(v1, "C6"), normalizarPesos({ transporte: 1 }));
    expect(r.score).toBe(0);
  });

  it("normaliza pesos para somar 1 e volta ao padrão se tudo for 0", () => {
    const n = normalizarPesos({ qualificacao: 2, experiencia: 2, transporte: 0, proximidade: 0 });
    expect(n.qualificacao + n.experiencia).toBeCloseTo(1);
    expect(normalizarPesos({})).toEqual(pesosPadrao);
  });
});
